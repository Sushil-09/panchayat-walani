import { SiteContent } from '../models/SiteContent.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyImageBuffer } from '../middleware/upload.js';
import { sanitizePlainText, sanitizeRichText } from '../utils/sanitize.js';

function cleanLocalized(obj = {}) {
  return {
    mr: sanitizePlainText(obj.mr || ''),
    en: sanitizePlainText(obj.en || ''),
  };
}

export async function getAdminSiteContent(_req, res, next) {
  try {
    const siteContent = await SiteContent.findOne({ key: 'main' }).lean();
    res.json({ siteContent: siteContent || null });
  } catch (err) {
    next(err);
  }
}

export async function updateSiteContent(req, res, next) {
  try {
    const d = req.body;
    const sanitized = {
      villageName: cleanLocalized(d.villageName),
      tagline: cleanLocalized(d.tagline),
      about: {
        shortSummary: cleanLocalized(d.about.shortSummary),
        fullBody: {
          mr: sanitizeRichText(d.about.fullBody.mr),
          en: sanitizeRichText(d.about.fullBody.en || ''),
        },
      },
      figures: (d.figures || []).map((f, idx) => ({
        key: sanitizePlainText(f.key) || `fig-${idx}`,
        label: cleanLocalized(f.label),
        value: sanitizePlainText(f.value),
        unit: cleanLocalized(f.unit),
        order: f.order ?? idx,
      })),
      helplines: (d.helplines || []).map((h, idx) => ({
        label: cleanLocalized(h.label),
        number: sanitizePlainText(h.number),
        order: h.order ?? idx,
      })),
      importantLinks: (d.importantLinks || []).map((l, idx) => ({
        label: cleanLocalized(l.label),
        url: l.url.trim(),
        group: l.group || 'important',
        order: l.order ?? idx,
      })),
      contact: {
        address: cleanLocalized(d.contact.address),
        phone: sanitizePlainText(d.contact.phone || ''),
        email: sanitizePlainText(d.contact.email || ''),
        officeHours: cleanLocalized(d.contact.officeHours),
        mapEmbedUrl: (d.contact.mapEmbedUrl || '').trim(),
        mapUrl: (d.contact.mapUrl || '').trim(),
      },
      lastUpdatedAt: new Date(),
    };

    const siteContent = await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: sanitized },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'Site content saved successfully.', siteContent });
  } catch (err) {
    next(err);
  }
}

export async function uploadSiteLogo(req, res, next) {
  let uploaded = null;
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a logo image.', code: 'NO_FILE' });
    }
    await verifyImageBuffer(req.file);
    uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'branding',
      resourceType: 'image',
      originalName: req.file.originalname,
    });

    const existing = await SiteContent.findOne({ key: 'main' });
    const oldLogo = existing?.logo;
    const siteContent = await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: { logo: uploaded, lastUpdatedAt: new Date() } },
      { new: true }
    );

    if (oldLogo) await deleteFromCloudinary(oldLogo);
    res.json({ message: 'Logo updated successfully.', siteContent });
  } catch (err) {
    if (uploaded) await deleteFromCloudinary(uploaded);
    next(err);
  }
}

export async function removeSiteLogo(_req, res, next) {
  try {
    const existing = await SiteContent.findOne({ key: 'main' });
    if (existing?.logo) {
      await deleteFromCloudinary(existing.logo);
    }
    const siteContent = await SiteContent.findOneAndUpdate(
      { key: 'main' },
      { $set: { logo: null, lastUpdatedAt: new Date() } },
      { new: true }
    );
    res.json({ message: 'Logo removed.', siteContent });
  } catch (err) {
    next(err);
  }
}
