import mongoose from 'mongoose';
import { localizedOptionalSchema, localizedStringSchema, mediaAssetSchema } from './shared.js';

const figureItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: localizedStringSchema, required: true },
    value: { type: String, required: true, trim: true },
    unit: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const helplineItemSchema = new mongoose.Schema(
  {
    label: { type: localizedStringSchema, required: true },
    number: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const linkItemSchema = new mongoose.Schema(
  {
    label: { type: localizedStringSchema, required: true },
    url: { type: String, required: true, trim: true },
    group: { type: String, enum: ['important', 'footer'], default: 'important' },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const siteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    villageName: { type: localizedStringSchema, required: true },
    tagline: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    logo: { type: mediaAssetSchema, default: null },
    about: {
      shortSummary: { type: localizedStringSchema, required: true },
      fullBody: { type: localizedStringSchema, required: true },
    },
    figures: { type: [figureItemSchema], default: [] },
    helplines: { type: [helplineItemSchema], default: [] },
    importantLinks: { type: [linkItemSchema], default: [] },
    contact: {
      address: { type: localizedStringSchema, required: true },
      phone: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      officeHours: { type: localizedStringSchema, required: true },
      mapEmbedUrl: { type: String, trim: true, default: '' },
      mapUrl: { type: String, trim: true, default: '' },
    },
    lastUpdatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'site_content' }
);

export const SiteContent = mongoose.model('SiteContent', siteContentSchema);
