import multer from 'multer';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND',
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: 'Uploaded file is too large (max 5 MB for images, 10 MB for PDFs).',
      LIMIT_FILE_COUNT: 'Too many files uploaded at once.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected upload field name.',
    };
    return res.status(400).json({
      message: messages[err.code] || 'File upload failed.',
      code: err.code,
    });
  }

  if (err.message === 'CORS_ORIGIN_DENIED') {
    return res.status(403).json({
      message: 'Origin not allowed by CORS policy.',
      code: 'CORS_DENIED',
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid identifier provided.',
      code: 'INVALID_ID',
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Database validation failed.',
      code: 'MONGO_VALIDATION_ERROR',
      errors: Object.values(err.errors || {}).map((e) => ({
        field: e.path,
        message: e.message,
      })),
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: 'A record with that unique value already exists.',
      code: 'DUPLICATE_KEY',
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
  }

  res.status(statusCode).json({
    message: statusCode >= 500 && env.isProd ? 'Internal server error.' : err.message || 'Server error.',
    code: err.code || 'SERVER_ERROR',
    ...(env.isProd ? {} : { stack: err.stack }),
  });
}
