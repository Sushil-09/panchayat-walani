import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Landmark } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import { getEnvVillageName } from '../../utils/site.js';
import LazyImage from '../common/LazyImage.jsx';

export default function Header() {
  const { t, lang, pickLocalized } = useLanguage();
  const { siteContent } = useSiteContent();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate(`/notices?q=${encodeURIComponent(trimmed)}`);
  };

  const villageTitle = siteContent?.villageName
    ? pickLocalized(siteContent.villageName)
    : getEnvVillageName(lang, t('site.panchayatName'));
  const tagline = siteContent?.tagline ? pickLocalized(siteContent.tagline) : '';

  return (
    <header className="bg-white border-b-4 border-gov-saffron hc-surface">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Link to="/" className="flex items-center gap-3 sm:gap-4 group">
          {/* Replaceable Logo Slot (No State Emblem of India) */}
          {siteContent?.logo?.url ? (
            <LazyImage
              src={siteContent.logo.url}
              alt={villageTitle}
              width={160}
              eager
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-full object-contain border border-gov-border bg-white p-1 shrink-0"
            />
          ) : (
            <div
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-full border-2 border-dashed border-gov-indigo/50 bg-gov-surface flex flex-col items-center justify-center text-gov-indigo shrink-0"
              aria-hidden="true"
            >
              <Landmark className="h-6 w-6" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Logo</span>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-gov-greenDark uppercase tracking-wide">
              {t('site.govTitle')}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-gov-indigo leading-tight group-hover:text-gov-indigoLight">
              {villageTitle}
            </h1>
            {tagline && <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{tagline}</p>}
          </div>
        </Link>

        {/* Search box */}
        <form
          onSubmit={handleSearch}
          role="search"
          aria-label={t('site.searchButton')}
          className="flex w-full md:w-80 shrink-0"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('site.searchPlaceholder')}
            aria-label={t('site.searchPlaceholder')}
            className="flex-1 min-w-0 rounded-l-md border border-gov-border bg-white px-3 py-2 text-sm text-slate-900 focus:border-gov-indigo focus:outline-none"
          />
          <button
            type="submit"
            aria-label={t('site.searchButton')}
            className="inline-flex items-center gap-1.5 rounded-r-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight shrink-0"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">{t('site.searchButton')}</span>
          </button>
        </form>
      </div>
    </header>
  );
}
