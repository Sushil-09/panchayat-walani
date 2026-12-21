import mongoose from 'mongoose';
import { localizedOptionalSchema, localizedStringSchema, mediaAssetSchema } from './shared.js';

const ROLE_GROUPS = ['sarpanch', 'upa-sarpanch', 'gram-sevak', 'member', 'staff'];

const officeBearerSchema = new mongoose.Schema(
  {
    name: { type: localizedStringSchema, required: true },
    post: { type: localizedStringSchema, required: true },
    roleGroup: {
      type: String,
      enum: ROLE_GROUPS,
      required: true,
      default: 'member',
    },
    ward: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    phone: { type: String, trim: true, default: '' },
    showPhone: { type: Boolean, default: false },
    photo: { type: mediaAssetSchema, default: null },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'office_bearers' }
);

officeBearerSchema.index({ isActive: 1, order: 1 });

export { ROLE_GROUPS };
export const OfficeBearer = mongoose.model('OfficeBearer', officeBearerSchema);
