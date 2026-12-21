import mongoose from 'mongoose';
import { localizedOptionalSchema, localizedStringSchema, mediaAssetSchema } from './shared.js';

const carouselSlideSchema = new mongoose.Schema(
  {
    image: { type: mediaAssetSchema, required: true },
    altText: { type: localizedStringSchema, required: true },
    caption: { type: localizedOptionalSchema, default: () => ({ mr: '', en: '' }) },
    linkUrl: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'carousel_slides' }
);

carouselSlideSchema.index({ isVisible: 1, order: 1 });

export const CarouselSlide = mongoose.model('CarouselSlide', carouselSlideSchema);
