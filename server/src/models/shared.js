import mongoose from 'mongoose';

export const localizedStringSchema = new mongoose.Schema(
  {
    mr: { type: String, required: true, trim: true },
    en: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

export const localizedOptionalSchema = new mongoose.Schema(
  {
    mr: { type: String, trim: true, default: '' },
    en: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

export const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    resourceType: { type: String, enum: ['image', 'raw'], default: 'image' },
    format: { type: String, trim: true, default: '' },
    bytes: { type: Number, default: 0 },
    width: { type: Number },
    height: { type: Number },
    originalName: { type: String, trim: true, default: '' },
  },
  { _id: false }
);
