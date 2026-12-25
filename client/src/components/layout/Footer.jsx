import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import { formatDate } from '../../utils/date.js';
import { getEnvVillageName } from '../../utils/site.js';

export default function Footer() {
  const { t, lang, pickLocalized } = useLanguage();
  const { siteContent } = useSiteContent();

  const contact = siteContent?.contact;
  const usefulLinks = [
    { to: '/about', label: t('nav.about') },
    { to: '/members', label: t('nav.members') },
    { to: '/schemes', label: t('nav.schemes') },
    { to: '/notices', label: t('nav.notices') },
    { to: '/services', label: t('nav.services') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const externalLinks = (siteContent?.importantLinks || []).slice(0, 4);
  const safeMapUrl =
    contact?.mapEmbedUrl && /^https:\/\//i.test(contact.mapEmbedUrl)
      ? contact.mapEmbedUrl
      : '';

  return (
    <footer className="bg-gov-indigo text-white mt-12 border-t-4 border-gov-green">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {/* Useful Links */}
        <div>
          <h2 className="text-base font-bold text-gov-saffronLight mb-3">
            {t('footer.usefulLinks')}
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-white/90">
            {usefulLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="hover:text-gov-saffronLight hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {externalLinks.length > 0 && (
            <ul className="mt-4 pt-4 border-t border-white/15 space-y-1.5 text-xs text-white/85">
              {externalLinks.map((link, idx) => (
                <li key={`${link.url}-${idx}`}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-gov-saffronLight hover:underline"
                  >
                    {pickLocalized(link.label)}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Contact Info */}
        <div>
          <h2 className="text-base font-bold text-gov-saffronLight mb-3">
            {t('footer.contactInfo')}
          </h2>
          <ul className="space-y-2.5 text-sm text-white/90">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 mt-1 text-gov-saffronLight" aria-hidden="true" />
              <span>
                {contact?.address
                  ? pickLocalized(contact.address)
                  : '[ग्रामपंचायत कार्यालय पत्ता]'}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gov-saffronLight" aria-hidden="true" />
              <span>{contact?.phone || '[फोन क्रमांक]'}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gov-saffronLight" aria-hidden="true" />
              <span>{contact?.email || '[ईमेल पत्ता]'}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 shrink-0 mt-1 text-gov-saffronLight" aria-hidden="true" />
              <span>
                {contact?.officeHours
                  ? pickLocalized(contact.officeHours)
                  : '[कार्यालयीन वेळ]'}
              </span>
            </li>
          </ul>
        </div>

        {/* Location Map */}
        <div>
          <h2 className="text-base font-bold text-gov-saffronLight mb-3">
            {t('footer.locationMap')}
          </h2>
          {safeMapUrl ? (
            <div className="overflow-hidden rounded-lg border border-white/20 aspect-[16/9] bg-gov-indigoDark">
              <iframe
                src={safeMapUrl}
                title={t('footer.locationMap')}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-white/30 bg-gov-indigoDark/60 p-6 text-center text-xs text-white/75">
              [नकाशा लिंक प्रशासन पॅनेलमधून जोडा]
            </div>
          )}
        </div>
      </div>

      {/* Bottom strip with automatic last-updated date */}
      <div className="bg-gov-indigoDark border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-white/80">
          <span>
            © {new Date().getFullYear()}{' '}
            {siteContent?.villageName
              ? pickLocalized(siteContent.villageName)
              : getEnvVillageName(lang, t('site.panchayatName'))}
          </span>
          {siteContent?.lastUpdatedAt && (
            <span>
              {t('site.lastUpdated')}: <strong>{formatDate(siteContent.lastUpdatedAt, lang)}</strong>
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
