import { ExternalLink, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import { getEnvVillageName } from '../../utils/site.js';
import { resolveMapUrls } from '../../utils/maps.js';

export default function LocationMap({ contact, dark = false, aspectClass = 'aspect-[16/9]' }) {
  const { t, lang, pickLocalized } = useLanguage();
  const { siteContent } = useSiteContent();

  const { embedUrl, openUrl } = resolveMapUrls(contact);
  const villageName = siteContent?.villageName
    ? pickLocalized(siteContent.villageName)
    : getEnvVillageName(lang, t('site.panchayatName'));
  const iframeTitle = `Map showing ${villageName} office`;

  if (!embedUrl && !openUrl) {
    return (
      <div
        className={`rounded-lg border border-dashed p-6 text-center text-xs ${
          dark
            ? 'border-white/30 bg-gov-indigoDark/60 text-white/75'
            : 'border-gov-border bg-gov-surface text-slate-600'
        }`}
      >
        {t('footer.mapPlaceholder')}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {embedUrl ? (
        <div
          className={`overflow-hidden rounded-lg border ${aspectClass} ${
            dark ? 'border-white/20 bg-gov-indigoDark' : 'border-gov-border bg-slate-100'
          }`}
        >
          <iframe
            src={embedUrl}
            title={iframeTitle}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
            allowFullScreen
          />
        </div>
      ) : (
        <div
          className={`flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-5 text-center text-xs ${
            dark
              ? 'border-white/30 bg-gov-indigoDark/60 text-white/80'
              : 'border-gov-border bg-gov-surface text-slate-600'
          }`}
        >
          <MapPin className="h-5 w-5 opacity-75" aria-hidden="true" />
          <span>{t('footer.mapEmbedPending')}</span>
        </div>
      )}

      {openUrl && (
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline ${
            dark ? 'text-gov-saffronLight' : 'text-gov-indigo'
          }`}
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('footer.openInMaps')}</span>
        </a>
      )}
    </div>
  );
}
