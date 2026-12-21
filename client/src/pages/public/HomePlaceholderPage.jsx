import { useLanguage } from '../../context/LanguageContext.jsx';

export default function HomePlaceholderPage() {
  const { t, toggleLanguage } = useLanguage();

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <div className="bg-gov-indigo text-white text-sm py-2 px-4 flex items-center justify-between">
        <span>{t('site.govTitle')}</span>
        <button
          type="button"
          onClick={toggleLanguage}
          className="px-3 py-1 rounded border border-white/40 hover:bg-gov-indigoLight text-xs font-medium"
        >
          {t('accessibility.languageToggle')}
        </button>
      </div>
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-gov-indigo flex items-center justify-center text-xs text-gov-indigo font-semibold mb-4">
          LOGO
        </div>
        <h1 className="text-3xl font-bold text-gov-indigo mb-3">{t('site.panchayatName')}</h1>
        <p className="text-slate-600">
          Phase 1 setup complete. Public website sections will be connected in Phase 3.
        </p>
      </main>
      <footer className="bg-gov-indigo text-white/90 text-xs text-center py-3 px-4">
        {t('site.panchayatName')}
      </footer>
    </div>
  );
}
