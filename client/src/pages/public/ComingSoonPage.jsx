import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function ComingSoonPage({ titleKey }) {
  const { t } = useLanguage();

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="rounded-xl border border-gov-border bg-gov-surface p-8 text-center space-y-4 hc-surface">
        <h2 className="text-2xl font-bold text-gov-indigo">{t(titleKey)}</h2>
        <p className="text-sm text-slate-600">{t('pages.comingSoon')}</p>
        <Link
          to="/"
          className="inline-flex items-center rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
        >
          {t('nav.home')}
        </Link>
      </div>
    </section>
  );
}
