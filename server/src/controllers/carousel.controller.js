import path from 'node:path';
import { CarouselSlide } from '../models/CarouselSlide.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyImageBuffer } from '../middleware/upload.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { touchLastUpdated } from '../utils/siteMeta.js';

function defaultAltFromFilename(filename = '') {
  const base = path.basename(filename, path.extname(filename)).replace(/[-_]+/g, ' ').trim();
  return base || 'स्लाईड छायाचित्र';
}

export async function listAdminSlides(_req, res, next) {
  try {
    const items = await CarouselSlide.find().sort({ order: 1, createdAt: 1 });
    res.json({ items });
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
        altText: { mr: fallbackAlt, en: fallbackAlt },
        caption: { mr: '', en: '' },
        linkUrl: '',
        order: nextOrder++,
        isVisible: true,
      });
      createdSlides.push(slide);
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

    const { altText, caption, linkUrl, isVisible } = req.body;
    slide.altText = {
      mr: sanitizePlainText(altText.mr),
      en: sanitizePlainText(altText.en || ''),
    };
    slide.caption = {
      mr: sanitizePlainText(caption?.mr || ''),
      en: sanitizePlainText(caption?.en || ''),
    };
    slide.linkUrl = (linkUrl || '').trim();
    if (typeof isVisible === 'boolean') {
      slide.isVisible = isVisible;
    }

    await slide.save();
    await touchLastUpdated();

    res.json({
      message: 'Slide updated successfully.',
      slide,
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

    const items = await CarouselSlide.find().sort({ order: 1, createdAt: 1 });
    res.json({
      message: 'Slide order updated.',
      items,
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
