import mongoose from 'mongoose';
import { localizedOptionalSchema, mediaAssetSchema } from './shared.js';

const galleryPhotoSchema = new mongoose.Schema(
  {
    album: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GalleryAlbum',
      required: true,
    },
    image: { type: mediaAssetSchema, required: true },
    caption: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    altText: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'gallery_photos' }
);

galleryPhotoSchema.index({ album: 1, order: 1 });

export const GalleryPhoto = mongoose.model('GalleryPhoto', galleryPhotoSchema);
