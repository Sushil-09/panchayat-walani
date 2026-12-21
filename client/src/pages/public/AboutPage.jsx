import { Users, Map, Home } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import SafeHtml from '../../components/common/SafeHtml.jsx';

const ICONS = {
  population: Users,
  wards: Map,
  households: Home,
};

export default function AboutPage() {
  const { t, pickLocalized } = useLanguage();
  const { siteContent, loading } = useSiteContent();

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-600">{t('common.loading')}</div>;
  }

  const figures = (siteContent?.figures || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b-2 border-gov-indigo pb-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-gov-indigo">{t('nav.about')}</h2>
        {siteContent?.tagline && (
          <p className="text-sm text-slate-600 mt-1">{pickLocalized(siteContent.tagline)}</p>
        )}
      </div>

      {figures.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {figures.map((fig) => {
            const Icon = ICONS[fig.key] || Users;
            return (
              <div
                key={fig.key}
                className="rounded-xl border border-gov-border bg-gov-surface p-5 text-center hc-surface"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-gov-indigo/10 text-gov-indigo mb-2">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="text-2xl font-bold text-gov-indigo break-words">{fig.value}</p>
                <p className="text-sm font-medium text-slate-600 mt-1">{pickLocalized(fig.label)}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-xl border border-gov-border bg-white p-6 sm:p-8 shadow-sm hc-surface">
        <SafeHtml
          html={
            siteContent?.about?.fullBody
              ? pickLocalized(siteContent.about.fullBody)
              : '<p>[गावाची सविस्तर माहिती प्रशासन पॅनेलमधून अद्ययावत करा.]</p>'
          }
          className="text-base text-slate-800"
        />
      </div>
    </div>
  );
}
