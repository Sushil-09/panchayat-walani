import { Link } from 'react-router-dom';
import { Users, Map, Home } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';

const ICONS = {
  population: Users,
  wards: Map,
  households: Home,
};

export default function AboutFiguresSection({ siteContent }) {
  const { t, pickLocalized } = useLanguage();

  const summary = siteContent?.about?.shortSummary
    ? pickLocalized(siteContent.about.shortSummary)
    : '[ग्रामपंचायत वलनी विषयी संक्षिप्त माहिती प्रशासन पॅनेलमधून अद्ययावत करा.]';

  const figures = (siteContent?.figures || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section className="bg-gov-surface border-y border-gov-border hc-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gov-indigo border-l-4 border-gov-saffron pl-3">
            {t('home.aboutVillage')}
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{summary}</p>
          <Link
            to="/about"
            className="inline-flex items-center rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
          >
            {t('home.readMore')} →
          </Link>
        </div>

        <div className="lg:col-span-6">
          <h3 className="sr-only">{t('home.keyFigures')}</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {figures.map((fig) => {
              const Icon = ICONS[fig.key] || Users;
              return (
                <div
                  key={fig.key}
                  className="rounded-xl border border-gov-border bg-white p-5 text-center shadow-sm hc-surface"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gov-indigo/10 text-gov-indigo mb-3">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-xl font-bold text-gov-indigo break-words">{fig.value}</p>
                  <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600">
                    {pickLocalized(fig.label)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
