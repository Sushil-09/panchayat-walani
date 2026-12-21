import { Contrast } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useAccessibility } from '../../context/AccessibilityContext.jsx';

export default function TopBar() {
  const { t, toggleLanguage } = useLanguage();
  const { decreaseFont, resetFont, increaseFont, highContrast, toggleHighContrast } =
    useAccessibility();

  return (
    <div className="bg-gov-indigoDark text-white text-xs border-b border-white/10">
      <a href="#main-content" className="skip-link">
        {t('site.skipToContent')}
      </a>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-medium tracking-wide">{t('site.govTitle')}</span>
          <a
            href="#main-content"
            className="hidden sm:inline text-white/85 underline-offset-2 hover:underline"
          >
            {t('site.skipToContent')}
          </a>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Font size controls */}
          <div
            className="flex items-center rounded border border-white/25 overflow-hidden"
            role="group"
            aria-label="Font size controls"
          >
            <button
              type="button"
              onClick={decreaseFont}
              title={t('accessibility.decreaseFont')}
              aria-label={t('accessibility.decreaseFont')}
              className="px-2 py-1 hover:bg-white/15 font-semibold"
            >
              A-
            </button>
            <button
              type="button"
              onClick={resetFont}
              title={t('accessibility.resetFont')}
              aria-label={t('accessibility.resetFont')}
              className="px-2 py-1 border-x border-white/25 hover:bg-white/15 font-semibold"
            >
              A
            </button>
            <button
              type="button"
              onClick={increaseFont}
              title={t('accessibility.increaseFont')}
              aria-label={t('accessibility.increaseFont')}
              className="px-2 py-1 hover:bg-white/15 font-semibold"
            >
              A+
            </button>
          </div>

          {/* Contrast toggle */}
          <button
            type="button"
            onClick={toggleHighContrast}
            aria-pressed={highContrast}
            title={t('accessibility.highContrast')}
            aria-label={t('accessibility.highContrast')}
            className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-medium transition ${
              highContrast
                ? 'border-yellow-300 bg-yellow-300 text-black'
                : 'border-white/25 hover:bg-white/15'
            }`}
          >
            <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">{t('accessibility.highContrast')}</span>
          </button>

          {/* Language toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="rounded border border-gov-saffronLight bg-gov-saffron px-2.5 py-1 font-semibold text-white hover:opacity-90"
          >
            {t('accessibility.languageToggle')}
          </button>
        </div>
      </div>
    </div>
  );
}
