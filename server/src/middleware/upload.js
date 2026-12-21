import path from 'node:path';
import multer from 'multer';
import { fileTypeFromBuffer } from 'file-type';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_PDF_EXTS = new Set(['.pdf']);
const ALLOWED_PDF_MIMES = new Set(['application/pdf']);

const memoryStorage = multer.memoryStorage();

export const uploadImageSingle = multer({
  storage: memoryStorage,
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
}).single('image');

export const uploadImagesMultiple = (maxCount = 15) =>
  multer({
    storage: memoryStorage,
    limits: { fileSize: MAX_IMAGE_BYTES, files: maxCount },
  }).array('images', maxCount);

export const uploadPdfSingle = multer({
  storage: memoryStorage,
  limits: { fileSize: MAX_PDF_BYTES, files: 1 },
}).single('pdf');

function makeUploadError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = 'INVALID_FILE';
  return err;
}

export async function verifyImageBuffer(file) {
  if (!file) return null;
  if (file.size > MAX_IMAGE_BYTES) {
    throw makeUploadError('Image exceeds the 5 MB limit.');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_IMAGE_EXTS.has(ext)) {
    throw makeUploadError('Only JPG, PNG, and WebP images are allowed.');
  }
  if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
    throw makeUploadError('Invalid image MIME type.');
  }

  const detected = await fileTypeFromBuffer(file.buffer);
  if (!detected || !ALLOWED_IMAGE_MIMES.has(detected.mime)) {
    throw makeUploadError('File content does not match a valid JPG, PNG, or WebP image.');
  }

  return detected;
}

export async function verifyPdfBuffer(file) {
  if (!file) return null;
  if (file.size > MAX_PDF_BYTES) {
    throw makeUploadError('PDF exceeds the 10 MB limit.');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_PDF_EXTS.has(ext)) {
    throw makeUploadError('Only PDF files are allowed.');
  }
  if (!ALLOWED_PDF_MIMES.has(file.mimetype)) {
    throw makeUploadError('Invalid PDF MIME type.');
  }

  const detected = await fileTypeFromBuffer(file.buffer);
  if (!detected || detected.mime !== 'application/pdf') {
    throw makeUploadError('File content does not match a valid PDF document.');
  }

  return detected;
}
