import mongoose from 'mongoose';
import { localizedOptionalSchema, localizedStringSchema, mediaAssetSchema } from './shared.js';

const galleryAlbumSchema = new mongoose.Schema(
  {
    title: { type: localizedStringSchema, required: true },
    description: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    eventDate: { type: Date, default: null },
    coverImage: { type: mediaAssetSchema, default: null },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'gallery_albums' }
);

galleryAlbumSchema.index({ isPublished: 1, order: 1, eventDate: -1 });

export const GalleryAlbum = mongoose.model('GalleryAlbum', galleryAlbumSchema);
