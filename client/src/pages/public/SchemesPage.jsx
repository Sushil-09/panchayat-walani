import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function SchemesPage() {
  const { t, pickLocalized } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi
      .listSchemes()
      .then((res) => setItems(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b-2 border-gov-indigo pb-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-gov-indigo">{t('nav.schemes')}</h2>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-600">{t('common.loading')}</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gov-border bg-gov-surface p-8 text-center text-sm text-slate-600 hc-surface">
          {t('pages.noSchemes')}
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((scheme) => (
            <article
              key={scheme._id}
              className="rounded-xl border border-gov-border bg-white p-6 shadow-sm space-y-3 hc-surface"
            >
              <h3 className="text-xl font-bold text-gov-indigo">{pickLocalized(scheme.title)}</h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap">
                {pickLocalized(scheme.summary)}
              </p>

              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                {pickLocalized(scheme.eligibility) && (
                  <div className="rounded-lg bg-gov-surface p-3.5 text-sm hc-surface">
                    <h4 className="font-semibold text-gov-indigo mb-1">{t('pages.eligibility')}</h4>
                    <p className="text-slate-700 whitespace-pre-wrap">{pickLocalized(scheme.eligibility)}</p>
                  </div>
                )}
                {pickLocalized(scheme.benefits) && (
                  <div className="rounded-lg bg-gov-surface p-3.5 text-sm hc-surface">
                    <h4 className="font-semibold text-gov-greenDark mb-1">{t('pages.benefits')}</h4>
                    <p className="text-slate-700 whitespace-pre-wrap">{pickLocalized(scheme.benefits)}</p>
                  </div>
                )}
              </div>

              {pickLocalized(scheme.howToApply) && (
                <div className="text-sm pt-1">
                  <strong className="text-gov-indigo">{t('pages.howToApply')}: </strong>
                  <span className="text-slate-700 whitespace-pre-wrap">{pickLocalized(scheme.howToApply)}</span>
                </div>
              )}

              {scheme.officialLink && (
                <div className="pt-2">
                  <a
                    href={scheme.officialLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-gov-indigo px-4 py-2 text-xs font-semibold text-white hover:bg-gov-indigoLight"
                  >
                    {t('pages.officialWebsite')}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
