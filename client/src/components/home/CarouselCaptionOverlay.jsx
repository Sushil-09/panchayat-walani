/**
 * Shared floating caption panel used by both the public HeroCarousel
 * and the Admin live preview so both render identically over photos or white borders.
 * Renders nothing at all when captionText is empty.
 */
export default function CarouselCaptionOverlay({ captionText, animateKey }) {
  const trimmed = typeof captionText === 'string' ? captionText.trim() : '';
  if (!trimmed) return null;

  return (
    <div key={animateKey} className="carousel-caption-wrap carousel-caption-animate">
      <div className="carousel-caption-panel">
        <p className="carousel-caption-text">{trimmed}</p>
      </div>
    </div>
  );
}
