import crypto from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

if (env.cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function assertCloudinaryConfigured() {
  if (!env.cloudinaryConfigured) {
    const err = new Error('Cloudinary credentials are not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
}

export function uploadBufferToCloudinary(
  buffer,
  { folder = 'uploads', resourceType = 'image', originalName = '' } = {}
) {
  assertCloudinaryConfigured();

  const targetFolder = `${env.CLOUDINARY_FOLDER}/${folder}`;

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: targetFolder,
      resource_type: resourceType,
      use_filename: false,
      unique_filename: true,
    };

    if (resourceType === 'image') {
      uploadOptions.transformation = [{ quality: 'auto:good', fetch_format: 'auto' }];
    } else if (resourceType === 'raw') {
      // Preserve .pdf extension on raw assets so browsers handle PDF downloads cleanly.
      uploadOptions.public_id = `${crypto.randomUUID()}.pdf`;
      uploadOptions.unique_filename = false;
    }

    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) return reject(error);
      resolve({
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type === 'raw' ? 'raw' : 'image',
        format: result.format || (resourceType === 'raw' ? 'pdf' : ''),
        bytes: result.bytes || buffer.length,
        width: result.width,
        height: result.height,
        originalName,
      });
    });

    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(asset) {
  if (!asset?.publicId || !env.cloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(asset.publicId, {
      resource_type: asset.resourceType || 'image',
      invalidate: true,
    });
  } catch (err) {
    console.error(`Failed to delete Cloudinary asset ${asset.publicId}:`, err.message);
  }
}
