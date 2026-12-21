import { OfficeBearer } from '../models/OfficeBearer.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyImageBuffer } from '../middleware/upload.js';
import { officeBearerSchema } from '../validators/officeBearer.schema.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { touchLastUpdated } from '../utils/siteMeta.js';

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

function validateMember(raw) {
  const result = officeBearerSchema.safeParse(raw);
  if (!result.success) {
    const err = new Error('Validation failed. Please check the form fields.');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    err.errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    throw err;
  }
  const d = result.data;
  return {
    name: { mr: sanitizePlainText(d.name.mr), en: sanitizePlainText(d.name.en || '') },
    post: { mr: sanitizePlainText(d.post.mr), en: sanitizePlainText(d.post.en || '') },
    roleGroup: d.roleGroup,
    ward: { mr: sanitizePlainText(d.ward?.mr || ''), en: sanitizePlainText(d.ward?.en || '') },
    phone: sanitizePlainText(d.phone || ''),
    showPhone: Boolean(d.showPhone),
    isActive: Boolean(d.isActive),
    removePhoto: Boolean(d.removePhoto),
  };
}

// Public
export async function listPublicOfficeBearers(_req, res, next) {
  try {
    const rows = await OfficeBearer.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean();
    const items = rows.map((row) => {
      if (!row.showPhone) {
        const copy = { ...row };
        delete copy.phone;
        return copy;
      }
      return row;
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

// Admin
export async function listAdminOfficeBearers(_req, res, next) {
  try {
    const items = await OfficeBearer.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function createOfficeBearer(req, res, next) {
  let uploaded = null;
  try {
    const data = validateMember(parsePayload(req.body));
    if (req.file) {
      await verifyImageBuffer(req.file);
      uploaded = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'members',
        resourceType: 'image',
        originalName: req.file.originalname,
      });
    }
    const last = await OfficeBearer.findOne().sort({ order: -1 }).select('order').lean();
    const member = await OfficeBearer.create({
      name: data.name,
      post: data.post,
      roleGroup: data.roleGroup,
      ward: data.ward,
      phone: data.phone,
      showPhone: data.showPhone,
      isActive: data.isActive,
      photo: uploaded,
      order: (last?.order ?? -1) + 1,
    });
    await touchLastUpdated();
    res.status(201).json({ message: 'Member added successfully.', member });
  } catch (err) {
    if (uploaded) await deleteFromCloudinary(uploaded);
    if (err.errors) {
      return res.status(err.statusCode || 400).json({ message: err.message, code: err.code, errors: err.errors });
    }
    next(err);
  }
}

export async function updateOfficeBearer(req, res, next) {
  let newlyUploaded = null;
  try {
    const member = await OfficeBearer.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found.', code: 'NOT_FOUND' });
    }
    const data = validateMember(parsePayload(req.body));
    const oldPhoto = member.photo;

    if (req.file) {
      await verifyImageBuffer(req.file);
      newlyUploaded = await uploadBufferToCloudinary(req.file.buffer, {
        folder: 'members',
        resourceType: 'image',
        originalName: req.file.originalname,
      });
      member.photo = newlyUploaded;
    } else if (data.removePhoto) {
      member.photo = null;
    }

    member.name = data.name;
    member.post = data.post;
    member.roleGroup = data.roleGroup;
    member.ward = data.ward;
    member.phone = data.phone;
    member.showPhone = data.showPhone;
    member.isActive = data.isActive;
    await member.save();

    if (oldPhoto && (newlyUploaded || data.removePhoto)) {
      await deleteFromCloudinary(oldPhoto);
    }

    await touchLastUpdated();
    res.json({ message: 'Member updated successfully.', member });
  } catch (err) {
    if (newlyUploaded) await deleteFromCloudinary(newlyUploaded);
    if (err.errors) {
      return res.status(err.statusCode || 400).json({ message: err.message, code: err.code, errors: err.errors });
    }
    next(err);
  }
}

export async function reorderOfficeBearers(req, res, next) {
  try {
    const { orderedIds } = req.body;
    await OfficeBearer.bulkWrite(
      orderedIds.map((id, index) => ({
        updateOne: { filter: { _id: id }, update: { $set: { order: index } } },
      }))
    );
    await touchLastUpdated();
    const items = await OfficeBearer.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ message: 'Order updated.', items });
  } catch (err) {
    next(err);
  }
}

export async function deleteOfficeBearer(req, res, next) {
  try {
    const member = await OfficeBearer.findByIdAndDelete(req.params.id);
    if (!member) {
      return res.status(404).json({ message: 'Member not found.', code: 'NOT_FOUND' });
    }
    if (member.photo) await deleteFromCloudinary(member.photo);
    await touchLastUpdated();
    res.json({ message: 'Member removed successfully.' });
  } catch (err) {
    next(err);
  }
}
