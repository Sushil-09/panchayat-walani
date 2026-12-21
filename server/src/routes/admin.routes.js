import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import { uploadImageSingle, uploadImagesMultiple, uploadPdfSingle } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { getAdminOverview } from '../controllers/dashboard.controller.js';
import {
  createNotice,
  deleteNotice,
  getAdminNoticeById,
  listAdminNotices,
  updateNotice,
} from '../controllers/notice.controller.js';
import {
  deleteSlide,
  listAdminSlides,
  reorderSlides,
  updateSlide,
  uploadSlides,
} from '../controllers/carousel.controller.js';
import {
  createAlbum,
  deleteAlbum,
  deletePhoto,
  listAdminAlbums,
  listAlbumPhotos,
  updateAlbum,
  updatePhoto,
  uploadAlbumPhotos,
} from '../controllers/gallery.controller.js';
import {
  createOfficeBearer,
  deleteOfficeBearer,
  listAdminOfficeBearers,
  reorderOfficeBearers,
  updateOfficeBearer,
} from '../controllers/officeBearer.controller.js';
import {
  createScheme,
  deleteScheme,
  listAdminSchemes,
  updateScheme,
} from '../controllers/scheme.controller.js';
import {
  createService,
  deleteService,
  listAdminServices,
  updateService,
} from '../controllers/service.controller.js';
import {
  getAdminSiteContent,
  removeSiteLogo,
  updateSiteContent,
  uploadSiteLogo,
} from '../controllers/siteContent.controller.js';
import {
  deleteMessage,
  listAdminMessages,
  toggleMessageRead,
} from '../controllers/message.controller.js';
import {
  carouselReorderSchema,
  carouselUpdateSchema,
} from '../validators/carousel.schema.js';
import { albumSchema, photoUpdateSchema } from '../validators/gallery.schema.js';
import { reorderIdsSchema } from '../validators/officeBearer.schema.js';
import { schemeSchema } from '../validators/scheme.schema.js';
import { siteContentSchema } from '../validators/siteContent.schema.js';

const router = Router();

// Every admin route requires an authenticated admin cookie + CSRF token for writes.
router.use(requireAdmin);
router.use(csrfProtection);

// Overview counts
router.get('/overview', getAdminOverview);

// Notices
router.get('/notices', listAdminNotices);
router.get('/notices/:id', getAdminNoticeById);
router.post('/notices', uploadPdfSingle, createNotice);
router.put('/notices/:id', uploadPdfSingle, updateNotice);
router.delete('/notices/:id', deleteNotice);

// Carousel (/reorder before /:id)
router.get('/carousel', listAdminSlides);
router.post('/carousel', uploadImagesMultiple(10), uploadSlides);
router.put('/carousel/reorder', validate(carouselReorderSchema), reorderSlides);
router.put('/carousel/:id', validate(carouselUpdateSchema), updateSlide);
router.delete('/carousel/:id', deleteSlide);

// Gallery albums & photos
router.get('/gallery/albums', listAdminAlbums);
router.post('/gallery/albums', validate(albumSchema), createAlbum);
router.put('/gallery/albums/:id', validate(albumSchema), updateAlbum);
router.delete('/gallery/albums/:id', deleteAlbum);
router.get('/gallery/albums/:id/photos', listAlbumPhotos);
router.post('/gallery/albums/:id/photos', uploadImagesMultiple(15), uploadAlbumPhotos);
router.put('/gallery/photos/:photoId', validate(photoUpdateSchema), updatePhoto);
router.delete('/gallery/photos/:photoId', deletePhoto);

// Office bearers (/reorder before /:id)
router.get('/office-bearers', listAdminOfficeBearers);
router.post('/office-bearers', uploadImageSingle, createOfficeBearer);
router.put('/office-bearers/reorder', validate(reorderIdsSchema), reorderOfficeBearers);
router.put('/office-bearers/:id', uploadImageSingle, updateOfficeBearer);
router.delete('/office-bearers/:id', deleteOfficeBearer);

// Schemes
router.get('/schemes', listAdminSchemes);
router.post('/schemes', validate(schemeSchema), createScheme);
router.put('/schemes/:id', validate(schemeSchema), updateScheme);
router.delete('/schemes/:id', deleteScheme);

// Services
router.get('/services', listAdminServices);
router.post('/services', uploadPdfSingle, createService);
router.put('/services/:id', uploadPdfSingle, updateService);
router.delete('/services/:id', deleteService);

// Site content & logo
router.get('/site-content', getAdminSiteContent);
router.put('/site-content', validate(siteContentSchema), updateSiteContent);
router.post('/site-content/logo', uploadImageSingle, uploadSiteLogo);
router.delete('/site-content/logo', removeSiteLogo);

// Contact messages
router.get('/messages', listAdminMessages);
router.patch('/messages/:id/read', toggleMessageRead);
router.delete('/messages/:id', deleteMessage);

export default router;
