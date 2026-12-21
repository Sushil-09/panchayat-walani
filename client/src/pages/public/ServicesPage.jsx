import { useEffect, useState } from 'react';
import { Download, ExternalLink, FileCheck2 } from 'lucide-react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function ServicesPage() {
  const { t, pickLocalized } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi
      .listServices()
      .then((res) => setItems(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b-2 border-gov-indigo pb-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-gov-indigo">{t('nav.services')}</h2>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-600">{t('common.loading')}</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gov-border bg-gov-surface p-8 text-center text-sm text-slate-600 hc-surface">
          {t('pages.noServices')}
        </div>
      ) : (
        <div className="space-y-5">
          {items.map((service) => (
            <article
              key={service._id}
              className="rounded-xl border border-gov-border bg-white p-6 shadow-sm space-y-4 hc-surface"
            >
              <div>
                <h3 className="text-xl font-bold text-gov-indigo">{pickLocalized(service.title)}</h3>
                <p className="mt-1.5 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {pickLocalized(service.description)}
                </p>
              </div>

              {service.documentsRequired?.length > 0 && (
                <div className="rounded-lg border border-gov-border bg-gov-surface p-4 hc-surface">
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-gov-indigo mb-2">
                    <FileCheck2 className="h-4 w-4 text-gov-greenDark" aria-hidden="true" />
                    {t('pages.documentsRequired')}
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-800">
                    {service.documentsRequired.map((doc, idx) => (
                      <li key={idx}>{pickLocalized(doc)}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-sm">
                <h4 className="font-bold text-gov-indigo mb-1">{t('pages.howToApply')}</h4>
                <p className="text-slate-700 whitespace-pre-wrap">{pickLocalized(service.howToApply)}</p>
              </div>

              <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-700">
                {pickLocalized(service.fees) && (
                  <span>
                    <strong className="text-gov-indigo">{t('pages.fees')}:</strong> {pickLocalized(service.fees)}
                  </span>
                )}
                {pickLocalized(service.processingTime) && (
                  <span>
                    <strong className="text-gov-indigo">{t('pages.processingTime')}:</strong> {pickLocalized(service.processingTime)}
                  </span>
                )}
              </div>

              {(service.formPdf?.url || service.applyLink) && (
                <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                  {service.formPdf?.url && (
                    <a
                      href={service.formPdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-gov-green px-4 py-2 text-xs font-semibold text-white hover:bg-gov-greenDark"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('pages.downloadForm')}
                    </a>
                  )}
                  {service.applyLink && (
                    <a
                      href={service.applyLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-gov-indigo px-4 py-2 text-xs font-semibold text-white hover:bg-gov-indigoLight"
                    >
                      {t('pages.applyOnline')}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
