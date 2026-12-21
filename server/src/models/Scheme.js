import mongoose from 'mongoose';
import { localizedOptionalSchema, localizedStringSchema } from './shared.js';

const schemeSchema = new mongoose.Schema(
  {
    title: { type: localizedStringSchema, required: true },
    summary: { type: localizedStringSchema, required: true },
    eligibility: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    benefits: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    howToApply: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    officialLink: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'schemes' }
);

schemeSchema.index({ isPublished: 1, order: 1 });

export const Scheme = mongoose.model('Scheme', schemeSchema);
