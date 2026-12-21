import mongoose from 'mongoose';
import { localizedStringSchema, mediaAssetSchema } from './shared.js';

const NOTICE_CATEGORIES = ['general', 'tender', 'recruitment'];
const NOTICE_STATUSES = ['draft', 'published'];

const noticeSchema = new mongoose.Schema(
  {
    title: { type: localizedStringSchema, required: true },
    body: { type: localizedStringSchema, required: true },
    category: {
      type: String,
      enum: NOTICE_CATEGORIES,
      required: true,
      default: 'general',
    },
    publishDate: { type: Date, required: true, default: Date.now },
    expiryDate: { type: Date, default: null },
    attachment: { type: mediaAssetSchema, default: null },
    status: {
      type: String,
      enum: NOTICE_STATUSES,
      required: true,
      default: 'draft',
    },
    isPinned: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  {
    timestamps: true,
    collection: 'notices',
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

noticeSchema.index({ status: 1, category: 1, isPinned: -1, publishDate: -1 });
noticeSchema.index({ expiryDate: 1 });
noticeSchema.index({ status: 1, publishDate: -1 });

noticeSchema.virtual('isArchived').get(function isArchived() {
  return Boolean(this.status === 'published' && this.expiryDate && this.expiryDate < new Date());
});

noticeSchema.virtual('isNewNotice').get(function isNewNotice() {
  if (this.status !== 'published' || !this.publishDate) return false;
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return Date.now() - new Date(this.publishDate).getTime() <= sevenDaysMs && !this.isArchived;
});

export { NOTICE_CATEGORIES, NOTICE_STATUSES };
export const Notice = mongoose.model('Notice', noticeSchema);
