import { Notice } from '../models/Notice.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyPdfBuffer } from '../middleware/upload.js';
import { noticeBodySchema } from '../validators/notice.schema.js';
import { escapeRegex, sanitizePlainText, sanitizeRichText } from '../utils/sanitize.js';
import { parsePagination } from '../utils/localize.js';
import { touchLastUpdated } from '../utils/siteMeta.js';

function parseNoticePayload(body = {}) {
  // Multipart form-data sends nested fields as a JSON string in `payload`
  if (typeof body.payload === 'string') {
    try {
      return JSON.parse(body.payload);
    } catch {
      const err = new Error('Invalid notice payload JSON.');
      err.statusCode = 400;
      throw err;
    }
  }
  return body;
}

function validateAndSanitizeNotice(rawPayload) {
  const result = noticeBodySchema.safeParse(rawPayload);
  if (!result.success) {
    const err = new Error('Validation failed. Please check the highlighted fields.');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    err.errors = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    throw err;
  }

  const data = result.data;
  const sanitizedBodyMr = sanitizeRichText(data.body.mr);
  const sanitizedBodyEn = sanitizeRichText(data.body.en || '');
  if (!sanitizePlainText(sanitizedBodyMr)) {
    const err = new Error('Notice content (Marathi) cannot be empty.');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  return {
    title: {
      mr: sanitizePlainText(data.title.mr),
      en: sanitizePlainText(data.title.en || ''),
    },
    body: {
      mr: sanitizedBodyMr,
      en: sanitizedBodyEn,
    },
    category: data.category,
    publishDate: data.publishDate,
    expiryDate: data.expiryDate,
    status: data.status,
    isPinned: Boolean(data.isPinned),
    removeAttachment: Boolean(data.removeAttachment),
  };
}

export async function listAdminNotices(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 12, maxLimit: 50 });
    const { category, status, state, q } = req.query;
    const now = new Date();

    const filter = {};
    if (category && ['general', 'tender', 'recruitment'].includes(category)) {
      filter.category = category;
    }

    if (state === 'active') {
      filter.status = 'published';
      filter.$or = [{ expiryDate: null }, { expiryDate: { $gte: now } }];
    } else if (state === 'archived') {
      filter.status = 'published';
      filter.expiryDate = { $lt: now };
    } else if (state === 'draft' || status === 'draft') {
      filter.status = 'draft';
    } else if (status === 'published') {
      filter.status = 'published';
    }

    if (q && String(q).trim()) {
      const safeQ = String(q).trim().slice(0, 100);
      const rx = new RegExp(escapeRegex(safeQ), 'i');
      const searchCond = [{ 'title.mr': rx }, { 'title.en': rx }];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchCond }];
        delete filter.$or;
      } else {
        filter.$or = searchCond;
      }
    }

    const [items, total] = await Promise.all([
      Notice.find(filter)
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

export async function getAdminNoticeById(req, res, next) {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found.', code: 'NOT_FOUND' });
    }
    res.json({ notice });
  } catch (err) {
    next(err);
  }
}

export async function createNotice(req, res, next) {
  let uploadedAsset = null;
  try {
    const rawPayload = parseNoticePayload(req.body);
    const data = validateAndSanitizeNotice(rawPayload);

    if (req.file) {
      await verifyPdfBuffer(req.file);
      uploadedAsset = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'notices',
        resourceType: 'raw',
        originalName: req.file.originalname,
      });
    }

    const notice = await Notice.create({
      title: data.title,
      body: data.body,
      category: data.category,
      publishDate: data.publishDate,
      expiryDate: data.expiryDate,
      status: data.status,
      isPinned: data.isPinned,
      attachment: uploadedAsset,
      createdBy: req.admin._id,
      updatedBy: req.admin._id,
    });

    if (notice.status === 'published') {
      await touchLastUpdated();
    }

    res.status(201).json({
      message: 'Notice created successfully.',
      notice,
    });
  } catch (err) {
    if (uploadedAsset) {
      await deleteFromCloudinary(uploadedAsset);
    }
    if (err.errors) {
      return res.status(err.statusCode || 400).json({
        message: err.message,
        code: err.code || 'VALIDATION_ERROR',
        errors: err.errors,
      });
    }
    next(err);
  }
}

export async function updateNotice(req, res, next) {
  let newlyUploadedAsset = null;
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found.', code: 'NOT_FOUND' });
    }

    const rawPayload = parseNoticePayload(req.body);
    const data = validateAndSanitizeNotice(rawPayload);
    const previousAttachment = notice.attachment;
    const wasPublished = notice.status === 'published';

    if (req.file) {
      await verifyPdfBuffer(req.file);
      newlyUploadedAsset = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'notices',
        resourceType: 'raw',
        originalName: req.file.originalname,
      });
      notice.attachment = newlyUploadedAsset;
    } else if (data.removeAttachment) {
      notice.attachment = null;
    }

    notice.title = data.title;
    notice.body = data.body;
    notice.category = data.category;
    notice.publishDate = data.publishDate;
    notice.expiryDate = data.expiryDate;
    notice.status = data.status;
    notice.isPinned = data.isPinned;
    notice.updatedBy = req.admin._id;

    await notice.save();

    if (previousAttachment && (newlyUploadedAsset || data.removeAttachment)) {
      await deleteFromCloudinary(previousAttachment);
    }

    if (wasPublished || notice.status === 'published') {
      await touchLastUpdated();
    }

    res.json({
      message: 'Notice updated successfully.',
      notice,
    });
  } catch (err) {
    if (newlyUploadedAsset) {
      await deleteFromCloudinary(newlyUploadedAsset);
    }
    if (err.errors) {
      return res.status(err.statusCode || 400).json({
        message: err.message,
        code: err.code || 'VALIDATION_ERROR',
        errors: err.errors,
      });
    }
    next(err);
  }
}

export async function deleteNotice(req, res, next) {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: 'Notice not found.', code: 'NOT_FOUND' });
    }

    if (notice.attachment) {
      await deleteFromCloudinary(notice.attachment);
    }

    if (notice.status === 'published') {
      await touchLastUpdated();
    }

    res.json({ message: 'Notice deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
