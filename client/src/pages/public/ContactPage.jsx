import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';

const emptyForm = { name: '', phone: '', email: '', subject: '', message: '' };

export default function ContactPage() {
  const { t, pickLocalized } = useLanguage();
  const { siteContent } = useSiteContent();

  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const contact = siteContent?.contact;
  const safeMapUrl =
    contact?.mapEmbedUrl && /^https:\/\//i.test(contact.mapEmbedUrl)
      ? contact.mapEmbedUrl
      : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await publicApi.submitMessage(form);
      setStatus({ type: 'success', message: res.message });
      setForm(emptyForm);
    } catch (err) {
      const detail = err.errors?.length ? ` (${err.errors.map((x) => x.message).join(' ')})` : '';
      setStatus({ type: 'error', message: `${err.message || t('common.errorGeneric')}${detail}` });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="border-b-2 border-gov-indigo pb-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-gov-indigo">{t('nav.contact')}</h2>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Office Info & Map */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-gov-border bg-gov-surface p-6 space-y-4 hc-surface">
            <h3 className="text-lg font-bold text-gov-indigo">{t('footer.contactInfo')}</h3>
            <ul className="space-y-3 text-sm text-slate-800">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-5 w-5 shrink-0 text-gov-saffron mt-0.5" aria-hidden="true" />
                <span>
                  {contact?.address
                    ? pickLocalized(contact.address)
                    : '[ग्रामपंचायत कार्यालय पत्ता]'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-5 w-5 shrink-0 text-gov-greenDark" aria-hidden="true" />
                <span>{contact?.phone || '[फोन क्रमांक]'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-5 w-5 shrink-0 text-gov-indigo" aria-hidden="true" />
                <span>{contact?.email || '[ईमेल पत्ता]'}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-5 w-5 shrink-0 text-gov-indigo mt-0.5" aria-hidden="true" />
                <span>
                  {contact?.officeHours
                    ? pickLocalized(contact.officeHours)
                    : '[कार्यालयीन वेळ]'}
                </span>
              </li>
            </ul>
          </div>

          {safeMapUrl && (
            <div className="overflow-hidden rounded-xl border border-gov-border aspect-[16/10] bg-slate-100">
              <iframe
                src={safeMapUrl}
                title={t('footer.locationMap')}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
          )}
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-xl border border-gov-border bg-white p-6 sm:p-8 shadow-sm space-y-4 hc-surface"
        >
          <h3 className="text-lg font-bold text-gov-indigo">{t('pages.sendMessage')}</h3>
          <StatusBanner status={status} onDismiss={() => setStatus(null)} />

          <div>
            <label htmlFor="cf-name" className="block text-sm font-medium text-slate-800 mb-1">
              {t('pages.yourName')} <span className="text-red-600">*</span>
            </label>
            <input
              id="cf-name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-phone" className="block text-sm font-medium text-slate-800 mb-1">
                {t('pages.yourPhone')}
              </label>
              <input
                id="cf-phone"
                type="tel"
                maxLength={25}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="cf-email" className="block text-sm font-medium text-slate-800 mb-1">
                {t('pages.yourEmail')}
              </label>
              <input
                id="cf-email"
                type="email"
                maxLength={160}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cf-subject" className="block text-sm font-medium text-slate-800 mb-1">
              {t('pages.subject')} <span className="text-red-600">*</span>
            </label>
            <input
              id="cf-subject"
              type="text"
              required
              minLength={2}
              maxLength={200}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="cf-message" className="block text-sm font-medium text-slate-800 mb-1">
              {t('pages.message')} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="cf-message"
              required
              minLength={5}
              maxLength={3000}
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-gov-indigo px-6 py-2.5 text-sm font-semibold text-white hover:bg-gov-indigoLight disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting ? t('pages.sending') : t('pages.sendMessage')}
          </button>
        </form>
      </div>
    </div>
  );
}
