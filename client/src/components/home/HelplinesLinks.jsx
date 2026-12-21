import { PhoneCall, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function HelplinesLinks({ siteContent }) {
  const { t, pickLocalized } = useLanguage();

  const helplines = (siteContent?.helplines || [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const links = (siteContent?.importantLinks || [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <section className="bg-gov-surface border-y border-gov-border hc-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Helplines */}
        <div className="rounded-xl border border-gov-border bg-white p-5 shadow-sm hc-surface">
          <h2 className="flex items-center gap-2 text-lg font-bold text-gov-indigo border-b border-slate-200 pb-2.5 mb-4">
            <PhoneCall className="h-5 w-5 text-gov-greenDark" aria-hidden="true" />
            {t('home.helplines')}
          </h2>
          {helplines.length === 0 ? (
            <p className="text-sm text-slate-600">[हेल्पलाईन क्रमांक येथे जोडा]</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {helplines.map((item, idx) => (
                <li
                  key={`${item.number}-${idx}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span className="text-slate-800 font-medium">{pickLocalized(item.label)}</span>
                  <span className="font-bold text-gov-greenDark shrink-0">{item.number}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Important Links */}
        <div className="rounded-xl border border-gov-border bg-white p-5 shadow-sm hc-surface">
          <h2 className="flex items-center gap-2 text-lg font-bold text-gov-indigo border-b border-slate-200 pb-2.5 mb-4">
            <ExternalLink className="h-5 w-5 text-gov-saffron" aria-hidden="true" />
            {t('home.importantLinks')}
          </h2>
          {links.length === 0 ? (
            <p className="text-sm text-slate-600">[महत्त्वाच्या लिंक येथे जोडा]</p>
          ) : (
            <ul className="space-y-2.5">
              {links.map((link, idx) => (
                <li key={`${link.url}-${idx}`}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-lg border border-gov-border px-3.5 py-2.5 text-sm font-medium text-gov-indigo hover:bg-gov-surface hover:border-gov-indigo/40 transition"
                  >
                    <span>{pickLocalized(link.label)}</span>
                    <ExternalLink
                      className="h-4 w-4 shrink-0 text-gov-saffron"
                      aria-label={t('home.externalLinkNote')}
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
