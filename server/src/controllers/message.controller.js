import { ContactMessage } from '../models/ContactMessage.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { parsePagination } from '../utils/localize.js';
import { getVillageIdentity } from '../utils/siteMeta.js';

// Public contact form submission
export async function submitContactMessage(req, res, next) {
  try {
    const { name, phone, email, subject, message } = req.body;
    await ContactMessage.create({
      name: sanitizePlainText(name),
      phone: sanitizePlainText(phone || ''),
      email: sanitizePlainText(email || ''),
      subject: sanitizePlainText(subject),
      message: sanitizePlainText(message),
    });
    const village = await getVillageIdentity();
    res.status(201).json({
      message: `Your message has been submitted. Thank you for contacting ${village.en}.`,
    });
  } catch (err) {
    next(err);
  }
}

// Admin
export async function listAdminMessages(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 15, maxLimit: 50 });
    const { state } = req.query;
    const filter = {};
    if (state === 'unread') filter.isRead = false;
    else if (state === 'read') filter.isRead = true;

    const [items, total, unreadCount] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ContactMessage.countDocuments(filter),
      ContactMessage.countDocuments({ isRead: false }),
    ]);

    res.json({
      items,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleMessageRead(req, res, next) {
  try {
    const msg = await ContactMessage.findById(req.params.id);
    if (!msg) {
      return res.status(404).json({ message: 'Message not found.', code: 'NOT_FOUND' });
    }
    const nextRead =
      typeof req.body?.isRead === 'boolean' ? req.body.isRead : !msg.isRead;
    msg.isRead = nextRead;
    msg.readAt = nextRead ? new Date() : null;
    msg.readBy = nextRead ? req.admin._id : null;
    await msg.save();
    res.json({ message: nextRead ? 'Marked as read.' : 'Marked as unread.', item: msg });
  } catch (err) {
    next(err);
  }
}

export async function deleteMessage(req, res, next) {
  try {
    const msg = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ message: 'Message not found.', code: 'NOT_FOUND' });
    }
    res.json({ message: 'Message deleted.' });
  } catch (err) {
    next(err);
  }
}
