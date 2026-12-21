import { optimizeCloudinaryUrl } from '../../utils/image.js';

export default function LazyImage({
  src,
  alt = '',
  width = 800,
  className = '',
  eager = false,
}) {
  const optimizedSrc = optimizeCloudinaryUrl(src, { width });

  return (
    <img
      src={optimizedSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      className={className}
    />
  );
}
