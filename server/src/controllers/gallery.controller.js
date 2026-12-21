import path from 'node:path';
import { GalleryAlbum } from '../models/GalleryAlbum.js';
import { GalleryPhoto } from '../models/GalleryPhoto.js';
import { deleteFromCloudinary, uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyImageBuffer } from '../middleware/upload.js';
import { sanitizePlainText } from '../utils/sanitize.js';
import { touchLastUpdated } from '../utils/siteMeta.js';

// Public
export async function listPublicAlbums(_req, res, next) {
  try {
    const albums = await GalleryAlbum.find({ isPublished: true })
      .sort({ order: 1, eventDate: -1, createdAt: -1 })
      .lean();

    const albumIds = albums.map((a) => a._id);
    const counts = await GalleryPhoto.aggregate([
      { $match: { album: { $in: albumIds } } },
      { $group: { _id: '$album', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const items = albums.map((album) => ({
      ...album,
      photoCount: countMap.get(String(album._id)) || 0,
    }));

    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function getPublicAlbumWithPhotos(req, res, next) {
  try {
    const album = await GalleryAlbum.findOne({ _id: req.params.id, isPublished: true }).lean();
    if (!album) {
      return res.status(404).json({ message: 'Album not found.', code: 'NOT_FOUND' });
    }
    const photos = await GalleryPhoto.find({ album: album._id })
      .sort({ order: 1, createdAt: 1 })
      .lean();
    res.json({ album, photos });
  } catch (err) {
    next(err);
  }
}

// Admin
export async function listAdminAlbums(_req, res, next) {
  try {
    const albums = await GalleryAlbum.find().sort({ order: 1, eventDate: -1, createdAt: -1 }).lean();
    const counts = await GalleryPhoto.aggregate([
      { $group: { _id: '$album', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    const items = albums.map((album) => ({
      ...album,
      photoCount: countMap.get(String(album._id)) || 0,
    }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function createAlbum(req, res, next) {
  try {
    const { title, description, eventDate, isPublished, order } = req.body;
    const album = await GalleryAlbum.create({
      title: { mr: sanitizePlainText(title.mr), en: sanitizePlainText(title.en || '') },
      description: {
        mr: sanitizePlainText(description?.mr || ''),
        en: sanitizePlainText(description?.en || ''),
      },
      eventDate: eventDate || null,
      isPublished: Boolean(isPublished),
      order: order || 0,
    });
    await touchLastUpdated();
    res.status(201).json({ message: 'Album created successfully.', album });
  } catch (err) {
    next(err);
  }
}

export async function updateAlbum(req, res, next) {
  try {
    const { title, description, eventDate, isPublished, order } = req.body;
    const album = await GalleryAlbum.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          title: { mr: sanitizePlainText(title.mr), en: sanitizePlainText(title.en || '') },
          description: {
            mr: sanitizePlainText(description?.mr || ''),
            en: sanitizePlainText(description?.en || ''),
          },
          eventDate: eventDate || null,
          isPublished: Boolean(isPublished),
          order: order ?? 0,
        },
      },
      { new: true }
    );
    if (!album) {
      return res.status(404).json({ message: 'Album not found.', code: 'NOT_FOUND' });
    }
    await touchLastUpdated();
    res.json({ message: 'Album updated successfully.', album });
  } catch (err) {
    next(err);
  }
}

export async function deleteAlbum(req, res, next) {
  try {
    const album = await GalleryAlbum.findByIdAndDelete(req.params.id);
    if (!album) {
      return res.status(404).json({ message: 'Album not found.', code: 'NOT_FOUND' });
    }
    const photos = await GalleryPhoto.find({ album: album._id }).lean();
    await GalleryPhoto.deleteMany({ album: album._id });
    await Promise.all(photos.map((p) => deleteFromCloudinary(p.image)));
    await touchLastUpdated();
    res.json({ message: 'Album and all its photos deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function listAlbumPhotos(req, res, next) {
  try {
    const album = await GalleryAlbum.findById(req.params.id).lean();
    if (!album) {
      return res.status(404).json({ message: 'Album not found.', code: 'NOT_FOUND' });
    }
    const photos = await GalleryPhoto.find({ album: album._id }).sort({ order: 1, createdAt: 1 }).lean();
    res.json({ album, photos });
  } catch (err) {
    next(err);
  }
}

export async function uploadAlbumPhotos(req, res, next) {
  const uploaded = [];
  try {
    const album = await GalleryAlbum.findById(req.params.id);
    if (!album) {
      return res.status(404).json({ message: 'Album not found.', code: 'NOT_FOUND' });
    }
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one image.', code: 'NO_FILES' });
    }
    for (const file of files) {
      await verifyImageBuffer(file);
    }

    const last = await GalleryPhoto.findOne({ album: album._id }).sort({ order: -1 }).select('order').lean();
    let nextOrder = (last?.order ?? -1) + 1;

    const created = [];
    for (const file of files) {
      const asset = await uploadBufferToCloudinary(file.buffer, {
        folder: 'gallery',
        resourceType: 'image',
        originalName: file.originalname,
      });
      uploaded.push(asset);
      const defaultAlt = sanitizePlainText(
        path.basename(file.originalname || '', path.extname(file.originalname || '')).replace(/[-_]+/g, ' ')
      );
      const photo = await GalleryPhoto.create({
        album: album._id,
        image: asset,
        altText: { mr: defaultAlt, en: defaultAlt },
        caption: { mr: '', en: '' },
        order: nextOrder++,
      });
      created.push(photo);
    }

    if (!album.coverImage && created[0]?.image) {
      album.coverImage = created[0].image;
      await album.save();
    }

    await touchLastUpdated();
    res.status(201).json({
      message: `${created.length} photo(s) uploaded successfully.`,
      photos: created,
    });
  } catch (err) {
    if (uploaded.length > 0 && err.code !== 'SERVER_ERROR') {
      await Promise.all(uploaded.map((a) => deleteFromCloudinary(a)));
    }
    next(err);
  }
}

export async function updatePhoto(req, res, next) {
  try {
    const { caption, altText } = req.body;
    const photo = await GalleryPhoto.findByIdAndUpdate(
      req.params.photoId,
      {
        $set: {
          caption: {
            mr: sanitizePlainText(caption?.mr || ''),
            en: sanitizePlainText(caption?.en || ''),
          },
          altText: {
            mr: sanitizePlainText(altText?.mr || ''),
            en: sanitizePlainText(altText?.en || ''),
          },
        },
      },
      { new: true }
    );
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found.', code: 'NOT_FOUND' });
    }
    res.json({ message: 'Photo updated.', photo });
  } catch (err) {
    next(err);
  }
}

export async function deletePhoto(req, res, next) {
  try {
    const photo = await GalleryPhoto.findByIdAndDelete(req.params.photoId);
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found.', code: 'NOT_FOUND' });
    }
    await deleteFromCloudinary(photo.image);

    // Update album coverImage if deleted photo was the cover
    const album = await GalleryAlbum.findById(photo.album);
    if (album && album.coverImage?.publicId === photo.image?.publicId) {
      const nextPhoto = await GalleryPhoto.findOne({ album: album._id }).sort({ order: 1, createdAt: 1 }).lean();
      album.coverImage = nextPhoto?.image || null;
      await album.save();
    }

    await touchLastUpdated();
    res.json({ message: 'Photo deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
