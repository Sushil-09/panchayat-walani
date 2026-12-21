import mongoose from 'mongoose';
import { localizedOptionalSchema, localizedStringSchema, mediaAssetSchema } from './shared.js';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: localizedStringSchema, required: true },
    description: { type: localizedStringSchema, required: true },
    documentsRequired: { type: [localizedStringSchema], default: [] },
    howToApply: { type: localizedStringSchema, required: true },
    fees: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    processingTime: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    formPdf: { type: mediaAssetSchema, default: null },
    applyLink: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'services' }
);

serviceSchema.index({ isPublished: 1, order: 1 });

export const Service = mongoose.model('Service', serviceSchema);
