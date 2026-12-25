import { optimizeCloudinaryUrl } from '../../utils/image.js';

export default function LazyImage({
  src,
  alt = '',
  width = 800,
  className = '',
  eager = false,
  fetchpriority,
  imgWidth,
  imgHeight,
}) {
  const optimizedSrc = optimizeCloudinaryUrl(src, { width });

  return (
    <img
      src={optimizedSrc}
      alt={alt}
      width={imgWidth || undefined}
      height={imgHeight || undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      {...(fetchpriority ? { fetchpriority } : {})}
      className={className}
    />
  );
}
