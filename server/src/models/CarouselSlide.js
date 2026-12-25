import mongoose from 'mongoose';
import { mediaAssetSchema } from './shared.js';

const carouselSlideSchema = new mongoose.Schema(
  {
    image: { type: mediaAssetSchema, required: true },
    altTextMr: { type: String, trim: true, maxlength: 200, required: true },
    altTextEn: { type: String, trim: true, maxlength: 200, default: '' },
    captionMr: { type: String, trim: true, maxlength: 200, default: '' },
    captionEn: { type: String, trim: true, maxlength: 200, default: '' },
    linkUrl: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'carousel_slides' }
);

carouselSlideSchema.index({ isVisible: 1, order: 1 });

export const CarouselSlide = mongoose.model('CarouselSlide', carouselSlideSchema);
