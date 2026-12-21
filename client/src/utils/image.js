// Adds Cloudinary on-the-fly compression/resizing for slow mobile networks.
export function optimizeCloudinaryUrl(url, { width = 900, quality = 'auto:good' } = {}) {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  const transform = `f_auto,q_${quality},w_${width},c_limit`;
  return url.replace('/image/upload/', `/image/upload/${transform}/`);
}
