/**
 * Shared floating gradient + caption overlay used by both the public HeroCarousel
 * and the Admin live preview so both render identically.
 * Renders nothing at all when captionText is empty.
 */
export default function CarouselCaptionOverlay({ captionText, animateKey }) {
  const trimmed = typeof captionText === 'string' ? captionText.trim() : '';
  if (!trimmed) return null;

  return (
    <>
      <div className="carousel-overlay" aria-hidden="true" />
      <div key={animateKey} className="carousel-caption-wrap carousel-caption-animate">
        <p className="carousel-caption-text">{trimmed}</p>
      </div>
    </>
  );
}
