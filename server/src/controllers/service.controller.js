import { Service } from '../models/Service.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyPdfBuffer } from '../middleware/upload.js';
import { serviceSchema } from '../validators/service.schema.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { touchLastUpdated } from '../utils/siteMeta.js';

function cleanLocalized(obj = {}) {
  return {
    mr: sanitizePlainText(obj.mr || ''),
    en: sanitizePlainText(obj.en || ''),
  };
}

function parsePayload(body = {}) {
  if (typeof body.payload === 'string') {
    try {
      return JSON.parse(body.payload);
    } catch {
      const err = new Error('Invalid JSON payload.');
      err.statusCode = 400;
      throw err;
    }
  }
  return body;
}

function validateService(raw) {
  const result = serviceSchema.safeParse(raw);
  if (!result.success) {
    const err = new Error('Validation failed. Please check the form fields.');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    err.errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw err;
  }
  const d = result.data;
  return {
    title: cleanLocalized(d.title),
    description: cleanLocalized(d.description),
    documentsRequired: (d.documentsRequired || []).map(cleanLocalized),
    howToApply: cleanLocalized(d.howToApply),
    fees: cleanLocalized(d.fees),
    processingTime: cleanLocalized(d.processingTime),
    applyLink: (d.applyLink || '').trim(),
    order: d.order ?? 0,
    isPublished: Boolean(d.isPublished),
    removeFormPdf: Boolean(d.removeFormPdf),
  };
}

export async function listPublicServices(_req, res, next) {
  try {
    const items = await Service.find({ isPublished: true }).sort({ order: 1, createdAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function listAdminServices(_req, res, next) {
  try {
    const items = await Service.find().sort({ order: 1, createdAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function createService(req, res, next) {
  let uploaded = null;
  try {
    const data = validateService(parsePayload(req.body));
    if (req.file) {
      await verifyPdfBuffer(req.file);
      uploaded = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'services',
        resourceType: 'raw',
        originalName: req.file.originalname,
      });
    }
    const service = await Service.create({
      title: data.title,
      description: data.description,
      documentsRequired: data.documentsRequired,
      howToApply: data.howToApply,
      fees: data.fees,
      processingTime: data.processingTime,
      applyLink: data.applyLink,
      order: data.order,
      isPublished: data.isPublished,
      formPdf: uploaded,
    });
    await touchLastUpdated();
    res.status(201).json({ message: 'Service added successfully.', service });
  } catch (err) {
    if (uploaded) await deleteFromCloudinary(uploaded);
    if (err.errors) {
      return res.status(err.statusCode || 400).json({ message: err.message, code: err.code, errors: err.errors });
    }
    next(err);
  }
}

export async function updateService(req, res, next) {
  let newlyUploaded = null;
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found.', code: 'NOT_FOUND' });
    }
    const data = validateService(parsePayload(req.body));
    const oldPdf = service.formPdf;

    if (req.file) {
      await verifyPdfBuffer(req.file);
      newlyUploaded = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'services',
        resourceType: 'raw',
        originalName: req.file.originalname,
      });
      service.formPdf = newlyUploaded;
    } else if (data.removeFormPdf) {
      service.formPdf = null;
    }

    service.title = data.title;
    service.description = data.description;
    service.documentsRequired = data.documentsRequired;
    service.howToApply = data.howToApply;
    service.fees = data.fees;
    service.processingTime = data.processingTime;
    service.applyLink = data.applyLink;
    service.order = data.order;
    service.isPublished = data.isPublished;
    await service.save();

    if (oldPdf && (newlyUploaded || data.removeFormPdf)) {
      await deleteFromCloudinary(oldPdf);
    }

    await touchLastUpdated();
    res.json({ message: 'Service updated successfully.', service });
  } catch (err) {
    if (newlyUploaded) await deleteFromCloudinary(newlyUploaded);
    if (err.errors) {
      return res.status(err.statusCode || 400).json({ message: err.message, code: err.code, errors: err.errors });
    }
    next(err);
  }
}

export async function deleteService(req, res, next) {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found.', code: 'NOT_FOUND' });
    }
    if (service.formPdf) await deleteFromCloudinary(service.formPdf);
    await touchLastUpdated();
    res.json({ message: 'Service deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
