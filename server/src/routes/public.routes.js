import { Router } from 'express';
import {
  getPublicHome,
  getPublicNoticeById,
  getPublicSiteContent,
  listPublicCarousel,
  listPublicNotices,
} from '../controllers/public.controller.js';
import { listPublicOfficeBearers } from '../controllers/officeBearer.controller.js';
import { listPublicSchemes } from '../controllers/scheme.controller.js';
import { listPublicServices } from '../controllers/service.controller.js';
import { getPublicAlbumWithPhotos, listPublicAlbums } from '../controllers/gallery.controller.js';
import { submitContactMessage } from '../controllers/message.controller.js';
import { csrfProtection } from '../middleware/csrf.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { contactMessageSchema } from '../validators/message.schema.js';

const router = Router();

router.get('/site-content', getPublicSiteContent);
router.get('/home', getPublicHome);
router.get('/carousel', listPublicCarousel);
router.get('/notices', listPublicNotices);
router.get('/notices/:id', getPublicNoticeById);
router.get('/office-bearers', listPublicOfficeBearers);
router.get('/schemes', listPublicSchemes);
router.get('/services', listPublicServices);
router.get('/gallery/albums', listPublicAlbums);
router.get('/gallery/albums/:id', getPublicAlbumWithPhotos);

// Contact form submission (CSRF + rate limit + Zod validation)
router.post(
  '/messages',
  contactLimiter,
  csrfProtection,
  validate(contactMessageSchema),
  submitContactMessage
);

export default router;
