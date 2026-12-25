import { Notice } from '../models/Notice.js';
import { CarouselSlide } from '../models/CarouselSlide.js';
import { OfficeBearer } from '../models/OfficeBearer.js';
import { GalleryAlbum } from '../models/GalleryAlbum.js';
import { GalleryPhoto } from '../models/GalleryPhoto.js';
import { SiteContent } from '../models/SiteContent.js';
import { escapeRegex } from '../utils/sanitize.js';
import { parsePagination } from '../utils/localize.js';
import { serializeCarouselSlide } from './carousel.controller.js';

function sanitizeOfficeBearer(doc) {
  const obj = typeof doc.toJSON === 'function' ? doc.toJSON() : { ...doc };
  if (!obj.showPhone) {
    delete obj.phone;
  }
  return obj;
}

function activeNoticeFilter(now = new Date()) {
  return {
    status: 'published',
    $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
  };
}

export async function getPublicSiteContent(_req, res, next) {
  try {
    const content = await SiteContent.findOne({ key: 'main' }).lean();
    res.json({ siteContent: content || null });
  } catch (err) {
    next(err);
  }
}

export async function listPublicCarousel(_req, res, next) {
  try {
    const slides = await CarouselSlide.find({ isVisible: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json({ items: slides.map(serializeCarouselSlide) });
  } catch (err) {
    next(err);
  }
}

export async function getPublicHome(_req, res, next) {
  try {
    const now = new Date();
    const activeFilter = activeNoticeFilter(now);

    const [
      siteContent,
      carousel,
      latestNotices,
      generalNotices,
      tenderNotices,
      recruitmentNotices,
      officeBearersRaw,
      publishedAlbums,
    ] = await Promise.all([
      SiteContent.findOne({ key: 'main' }).lean(),
      CarouselSlide.find({ isVisible: true }).sort({ order: 1, createdAt: 1 }).lean(),
      Notice.find(activeFilter)
        .select('title category publishDate expiryDate isPinned attachment status')
        .sort({ isPinned: -1, publishDate: -1, createdAt: -1 })
        .limit(10),
      Notice.find({ ...activeFilter, category: 'general' })
        .select('title category publishDate expiryDate isPinned attachment status')
        .sort({ isPinned: -1, publishDate: -1, createdAt: -1 })
        .limit(5),
      Notice.find({ ...activeFilter, category: 'tender' })
        .select('title category publishDate expiryDate isPinned attachment status')
        .sort({ isPinned: -1, publishDate: -1, createdAt: -1 })
        .limit(5),
      Notice.find({ ...activeFilter, category: 'recruitment' })
        .select('title category publishDate expiryDate isPinned attachment status')
        .sort({ isPinned: -1, publishDate: -1, createdAt: -1 })
        .limit(5),
      OfficeBearer.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
      GalleryAlbum.find({ isPublished: true }).select('_id title').sort({ order: 1, eventDate: -1 }).limit(10).lean(),
    ]);

    let galleryPreview = [];
    if (publishedAlbums.length > 0) {
      const albumIds = publishedAlbums.map((a) => a._id);
      galleryPreview = await GalleryPhoto.find({ album: { $in: albumIds } })
        .sort({ createdAt: -1, order: 1 })
        .limit(6)
        .populate('album', 'title')
        .lean();
    }

    res.json({
      siteContent: siteContent || null,
      carousel: carousel.map(serializeCarouselSlide),
      latestNotices,
      noticesByCategory: {
        general: generalNotices,
        tender: tenderNotices,
        recruitment: recruitmentNotices,
      },
      officeBearers: officeBearersRaw.map(sanitizeOfficeBearer),
      galleryPreview,
    });
  } catch (err) {
    next(err);
  }
}

export async function listPublicNotices(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 10, maxLimit: 30 });
    const { category, q, archived } = req.query;
    const now = new Date();

    const filter = { status: 'published' };
    if (category && ['general', 'tender', 'recruitment'].includes(category)) {
      filter.category = category;
    }

    if (archived === 'true') {
      filter.expiryDate = { $lt: now };
    } else if (archived === 'all') {
      // Return both active and archived published notices
    } else {
      filter.$or = [{ expiryDate: null }, { expiryDate: { $gte: now } }];
    }

    if (q && String(q).trim()) {
      const safeQ = String(q).trim().slice(0, 100);
      const rx = new RegExp(escapeRegex(safeQ), 'i');
      const searchCond = [{ 'title.mr': rx }, { 'title.en': rx }, { 'body.mr': rx }, { 'body.en': rx }];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const [items, total] = await Promise.all([
      Notice.find(filter)
        .select('title category publishDate expiryDate isPinned attachment status')
        .sort({ isPinned: -1, publishDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notice.countDocuments(filter),
    ]);

    res.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicNoticeById(req, res, next) {
  try {
    const notice = await Notice.findOne({ _id: req.params.id, status: 'published' }).select(
      '-createdBy -updatedBy'
    );
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found.', code: 'NOT_FOUND' });
    }
    res.json({ notice });
  } catch (err) {
    next(err);
  }
}
