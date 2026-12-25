import path from 'node:path';
import { CarouselSlide } from '../models/CarouselSlide.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyImageBuffer } from '../middleware/upload.js';
import { isSafeUrl, sanitizePlainText } from '../utils/sanitize.js';
import { touchLastUpdated } from '../utils/siteMeta.js';

function defaultAltFromFilename(filename = '') {
  const base = path.basename(filename, path.extname(filename)).replace(/[-_]+/g, ' ').trim();
  return base.slice(0, 200) || 'स्लाईड छायाचित्र';
}

// Normalizes slide docs to always expose flat captionMr/captionEn/altTextMr/altTextEn,
// falling back safely to legacy nested { caption: { mr, en }, altText: { mr, en } }
// if the one-time migration script has not been run yet.
export function serializeCarouselSlide(doc) {
  const raw = typeof doc?.toObject === 'function' ? doc.toObject() : { ...doc };
  const legacyAlt = typeof raw.altText === 'object' && raw.altText ? raw.altText : null;
  const legacyCaption = typeof raw.caption === 'object' && raw.caption ? raw.caption : null;
  const legacySingleCaption = typeof raw.caption === 'string' ? raw.caption : '';

  const altTextMr = raw.altTextMr ?? legacyAlt?.mr ?? '';
  const altTextEn = raw.altTextEn ?? legacyAlt?.en ?? '';
  const captionMr = raw.captionMr ?? legacyCaption?.mr ?? legacySingleCaption ?? '';
  const captionEn = raw.captionEn ?? legacyCaption?.en ?? '';

  delete raw.altText;
  delete raw.caption;

  return {
    ...raw,
    altTextMr,
    altTextEn,
    captionMr,
    captionEn,
  };
}

export async function listAdminSlides(_req, res, next) {
  try {
    const docs = await CarouselSlide.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ items: docs.map(serializeCarouselSlide) });
  } catch (err) {
    next(err);
  }
}

export async function uploadSlides(req, res, next) {
  const uploadedAssets = [];
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({
        message: 'Please select at least one JPG, PNG, or WebP image.',
        code: 'NO_FILES',
      });
    }

    // Validate every file before uploading any of them to Cloudinary.
    for (const file of files) {
      await verifyImageBuffer(file);
    }

    // Optional caption/alt/link fields when creating a single slide with metadata
    const bodyCaptionMr = sanitizePlainText(req.body?.captionMr || '').slice(0, 200);
    const bodyCaptionEn = sanitizePlainText(req.body?.captionEn || '').slice(0, 200);
    const bodyAltMr = sanitizePlainText(req.body?.altTextMr || '').slice(0, 200);
    const bodyAltEn = sanitizePlainText(req.body?.altTextEn || '').slice(0, 200);
    const rawLink = typeof req.body?.linkUrl === 'string' ? req.body.linkUrl.trim() : '';
    const linkUrl = rawLink && isSafeUrl(rawLink) ? rawLink.slice(0, 500) : '';

    const lastSlide = await CarouselSlide.findOne().sort({ order: -1 }).select('order').lean();
    let nextOrder = (lastSlide?.order ?? -1) + 1;

    const createdSlides = [];
    for (const file of files) {
      const asset = await uploadBufferToCloudinary(file.buffer, {
        folder: 'carousel',
        resourceType: 'image',
        originalName: file.originalname,
      });
      uploadedAssets.push(asset);

      const fallbackAlt = sanitizePlainText(defaultAltFromFilename(file.originalname));
      const slide = await CarouselSlide.create({
        image: asset,
        altTextMr: bodyAltMr || fallbackAlt,
        altTextEn: bodyAltEn || fallbackAlt,
        captionMr: bodyCaptionMr,
        captionEn: bodyCaptionEn,
        linkUrl,
        order: nextOrder++,
        isVisible: true,
      });
      createdSlides.push(serializeCarouselSlide(slide));
    }

    await touchLastUpdated();

    res.status(201).json({
      message: `${createdSlides.length} slide(s) uploaded successfully.`,
      items: createdSlides,
    });
  } catch (err) {
    if (uploadedAssets.length > 0 && err.code !== 'SERVER_ERROR') {
      await Promise.all(uploadedAssets.map((a) => deleteFromCloudinary(a)));
    }
    next(err);
  }
}

export async function updateSlide(req, res, next) {
  try {
    const slide = await CarouselSlide.findById(req.params.id);
    if (!slide) {
      return res.status(404).json({ message: 'Carousel slide not found.', code: 'NOT_FOUND' });
    }

    const { altTextMr, altTextEn, captionMr, captionEn, linkUrl, isVisible } = req.body;
    slide.altTextMr = altTextMr;
    slide.altTextEn = altTextEn || '';
    slide.captionMr = captionMr || '';
    slide.captionEn = captionEn || '';
    slide.linkUrl = (linkUrl || '').trim();
    if (typeof isVisible === 'boolean') {
      slide.isVisible = isVisible;
    }

    await slide.save();

    // Clear legacy nested fields if this doc existed prior to migration
    await CarouselSlide.updateOne(
      { _id: slide._id },
      { $unset: { altText: '', caption: '' } }
    );

    await touchLastUpdated();

    res.json({
      message: 'Slide updated successfully.',
      slide: serializeCarouselSlide(slide),
    });
  } catch (err) {
    next(err);
  }
}

export async function reorderSlides(req, res, next) {
  try {
    const { orderedIds } = req.body;
    const ops = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));

    await CarouselSlide.bulkWrite(ops);
    await touchLastUpdated();

    const docs = await CarouselSlide.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({
      message: 'Slide order updated.',
      items: docs.map(serializeCarouselSlide),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteSlide(req, res, next) {
  try {
    const slide = await CarouselSlide.findByIdAndDelete(req.params.id);
    if (!slide) {
      return res.status(404).json({ message: 'Carousel slide not found.', code: 'NOT_FOUND' });
    }

    await deleteFromCloudinary(slide.image);
    await touchLastUpdated();

    res.json({ message: 'Slide deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
