import { Scheme } from '../models/Scheme.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { touchLastUpdated } from '../utils/siteMeta.js';

function cleanLocalized(obj = {}) {
  return {
    mr: sanitizePlainText(obj.mr || ''),
    en: sanitizePlainText(obj.en || ''),
  };
}

export async function listPublicSchemes(_req, res, next) {
  try {
    const items = await Scheme.find({ isPublished: true }).sort({ order: 1, createdAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function listAdminSchemes(_req, res, next) {
  try {
    const items = await Scheme.find().sort({ order: 1, createdAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function createScheme(req, res, next) {
  try {
    const d = req.body;
    const scheme = await Scheme.create({
      title: cleanLocalized(d.title),
      summary: cleanLocalized(d.summary),
      eligibility: cleanLocalized(d.eligibility),
      benefits: cleanLocalized(d.benefits),
      howToApply: cleanLocalized(d.howToApply),
      officialLink: (d.officialLink || '').trim(),
      order: d.order ?? 0,
      isPublished: Boolean(d.isPublished),
    });
    await touchLastUpdated();
    res.status(201).json({ message: 'Scheme added successfully.', scheme });
  } catch (err) {
    next(err);
  }
}

export async function updateScheme(req, res, next) {
  try {
    const d = req.body;
    const scheme = await Scheme.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          title: cleanLocalized(d.title),
          summary: cleanLocalized(d.summary),
          eligibility: cleanLocalized(d.eligibility),
          benefits: cleanLocalized(d.benefits),
          howToApply: cleanLocalized(d.howToApply),
          officialLink: (d.officialLink || '').trim(),
          order: d.order ?? 0,
          isPublished: Boolean(d.isPublished),
        },
      },
      { new: true }
    );
    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found.', code: 'NOT_FOUND' });
    }
    await touchLastUpdated();
    res.json({ message: 'Scheme updated successfully.', scheme });
  } catch (err) {
    next(err);
  }
}

export async function deleteScheme(req, res, next) {
  try {
    const scheme = await Scheme.findByIdAndDelete(req.params.id);
    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found.', code: 'NOT_FOUND' });
    }
    await touchLastUpdated();
    res.json({ message: 'Scheme deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
