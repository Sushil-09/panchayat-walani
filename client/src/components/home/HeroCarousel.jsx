import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pause, Play, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { getEnvVillageName } from '../../utils/site.js';
import LazyImage from '../common/LazyImage.jsx';
import CarouselCaptionOverlay from './CarouselCaptionOverlay.jsx';

function resolveSlideCaption(slide, lang) {
  if (!slide) return '';
  const mr = (slide.captionMr ?? slide.caption?.mr ?? '').trim();
  const en = (slide.captionEn ?? slide.caption?.en ?? '').trim();
  if (lang === 'en' && en) return en;
  return mr || en || '';
}

function resolveSlideAlt(slide, lang, fallback) {
  if (!slide) return fallback;
  const mr = (slide.altTextMr ?? slide.altText?.mr ?? '').trim();
  const en = (slide.altTextEn ?? slide.altText?.en ?? '').trim();
  if (lang === 'en' && en) return en;
  return mr || en || fallback;
}

export default function HeroCarousel({ slides = [] }) {
  const { t, lang } = useLanguage();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const touchStartX = useRef(null);

  const count = slides.length;

  const next = useCallback(() => {
    if (count > 1) setCurrent((i) => (i + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count > 1) setCurrent((i) => (i - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (current >= count && count > 0) setCurrent(0);
  }, [count, current]);

  useEffect(() => {
    if (paused || count <= 1) return undefined;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [paused, count, next]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) next();
    else prev();
  };

  if (count === 0) {
    return (
      <section aria-label="Banner" className="bg-gov-surface border-b border-gov-border">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:py-16 flex flex-col items-center justify-center text-center">
          <ImageIcon className="h-10 w-10 text-gov-indigo/40 mb-3" aria-hidden="true" />
          <p className="text-sm text-slate-600">{t('home.noSlides')}</p>
        </div>
      </section>
    );
  }

  const activeSlide = slides[current] || slides[0];
  const captionText = resolveSlideCaption(activeSlide, lang);
  const altText = resolveSlideAlt(
    activeSlide,
    lang,
    getEnvVillageName(lang, t('site.panchayatName'))
  );
  const hasLink = Boolean(activeSlide.linkUrl);
  const isInternalLink = hasLink && activeSlide.linkUrl.startsWith('/');

  const slideMedia = (
    <LazyImage
      src={activeSlide.image?.url}
      alt={altText}
      width={1400}
      eager={current === 0}
      className="block h-[260px] sm:h-[340px] lg:h-[420px] w-full object-cover"
    />
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={getEnvVillageName(lang, t('site.panchayatName'))}
      className="relative bg-slate-900 overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Fixed height container so captions never shift carousel height */}
      <div className="relative h-[260px] sm:h-[340px] lg:h-[420px] w-full overflow-hidden">
        {hasLink ? (
          isInternalLink ? (
            <Link to={activeSlide.linkUrl} className="block h-full w-full">
              {slideMedia}
            </Link>
          ) : (
            <a
              href={activeSlide.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block h-full w-full"
            >
              {slideMedia}
            </a>
          )
        ) : (
          slideMedia
        )}

        {/* Renders nothing if captionText is empty */}
        <CarouselCaptionOverlay
          captionText={captionText}
          animateKey={`${activeSlide._id}-${lang}`}
        />
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label={t('home.prevSlide')}
            className="absolute left-2 sm:left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white hover:bg-black/80 transition"
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={next}
            aria-label={t('home.nextSlide')}
            className="absolute right-2 sm:right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white hover:bg-black/80 transition"
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </button>

          {/* Controls sit bottom-center on mobile (caption clears above them)
              and bottom-right on desktop (completely clear of bottom-left caption). */}
          <div className="absolute bottom-2.5 inset-x-0 md:inset-x-auto md:right-6 md:bottom-4 z-20 flex items-center justify-center md:justify-end gap-2 px-4 md:px-0">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t('home.play') : t('home.pause')}
              aria-pressed={paused}
              className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white hover:bg-black/85"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="sr-only sm:not-sr-only">
                {paused ? t('home.play') : t('home.pause')}
              </span>
            </button>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide indicators">
              {slides.map((s, idx) => (
                <button
                  key={s._id}
                  type="button"
                  role="tab"
                  aria-selected={idx === current}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setCurrent(idx)}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === current ? 'w-6 bg-gov-saffronLight' : 'w-2.5 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
