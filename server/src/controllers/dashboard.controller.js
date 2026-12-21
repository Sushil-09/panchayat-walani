import { Notice } from '../models/Notice.js';
import { CarouselSlide } from '../models/CarouselSlide.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { SiteContent } from '../models/SiteContent.js';

export async function getAdminOverview(_req, res, next) {
  try {
    const now = new Date();
    const [activeNotices, draftNotices, archivedNotices, carouselSlides, visibleSlides, unreadMessages, siteMeta] =
      await Promise.all([
        Notice.countDocuments({
          status: 'published',
          $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
        }),
        Notice.countDocuments({ status: 'draft' }),
        Notice.countDocuments({
          status: 'published',
          expiryDate: { $lt: now },
        }),
        CarouselSlide.countDocuments(),
        CarouselSlide.countDocuments({ isVisible: true }),
        ContactMessage.countDocuments({ isRead: false }),
        SiteContent.findOne({ key: 'main' }).select('lastUpdatedAt').lean(),
      ]);

    res.json({
      counts: {
        activeNotices,
        draftNotices,
        archivedNotices,
        carouselSlides,
        visibleSlides,
        unreadMessages,
      },
      lastUpdatedAt: siteMeta?.lastUpdatedAt || null,
    });
  } catch (err) {
    next(err);
  }
}
