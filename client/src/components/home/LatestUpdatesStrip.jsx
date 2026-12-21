import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Pause, Play, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { isWithinSevenDays } from '../../utils/date.js';

export default function LatestUpdatesStrip({ notices = [] }) {
  const { t, pickLocalized } = useLanguage();
  const [paused, setPaused] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [hovered, setHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = notices.length;

  useEffect(() => {
    if (paused || hovered || count <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((i) => (i + 1) % count);
    }, 4000);
    return () => clearInterval(timer);
  }, [paused, hovered, count]);

  if (count === 0) return null;

  const active = notices[activeIndex] || notices[0];
  const isNew = Boolean(active.isNewNotice) || isWithinSevenDays(active.publishDate);

  return (
    <section
      aria-label={t('home.latestUpdates')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="bg-amber-50 border-b border-gov-saffron/30 hc-surface"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center gap-3">
        <div className="inline-flex items-center gap-1.5 rounded bg-gov-saffron px-2.5 py-1 text-xs font-bold text-white shrink-0">
          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('home.latestUpdates')}</span>
        </div>

        <div className="flex-1 min-w-0 flex items-center gap-2">
          <Link
            to={`/notices/${active._id}`}
            className="truncate text-sm font-medium text-gov-indigo hover:underline"
          >
            {pickLocalized(active.title)}
          </Link>
          {isNew && (
            <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              {t('common.newBadge')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                aria-label={paused ? t('home.play') : t('home.pause')}
                title={paused ? t('home.play') : t('home.pause')}
                className="inline-flex items-center gap-1 rounded border border-gov-border bg-white px-2 py-1 text-xs font-medium text-gov-indigo hover:bg-gov-surface"
              >
                {paused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {paused ? t('home.play') : t('home.pause')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((i) => (i + 1) % count)}
                aria-label={t('home.nextSlide')}
                className="rounded border border-gov-border bg-white p-1 text-gov-indigo hover:bg-gov-surface"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
