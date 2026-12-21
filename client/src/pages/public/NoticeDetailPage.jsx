import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Download, Printer, Archive } from 'lucide-react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate, isWithinSevenDays } from '../../utils/date.js';
import SafeHtml from '../../components/common/SafeHtml.jsx';

export default function NoticeDetailPage() {
  const { id } = useParams();
  const { t, lang, pickLocalized } = useLanguage();

  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    publicApi
      .getNotice(id)
      .then((res) => {
        if (active) setNotice(res.notice);
      })
      .catch(() => {
        if (active) setError(t('notices.notFound'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, t]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-slate-600">
        {t('common.loading')}
      </div>
    );
  }

  if (error || !notice) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-sm text-red-900">
          {error || t('notices.notFound')}
        </div>
        <div className="text-center">
          <Link
            to="/notices"
            className="inline-flex items-center gap-1.5 rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('common.back')}
          </Link>
        </div>
      </div>
    );
  }

  const isNew =
    !notice.isArchived && (Boolean(notice.isNewNotice) || isWithinSevenDays(notice.publishDate));

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/notices"
          className="inline-flex items-center gap-1.5 rounded-md border border-gov-border bg-white px-3 py-1.5 text-sm font-medium text-gov-indigo hover:bg-gov-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('nav.notices')}
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-md border border-gov-border bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-gov-surface print:hidden"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          {t('notices.print')}
        </button>
      </div>

      {notice.isArchived && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <Archive className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{t('notices.archivedBanner')}</span>
        </div>
      )}

      <div className="rounded-xl border border-gov-border bg-white p-6 sm:p-8 shadow-sm hc-surface space-y-5">
        <header className="space-y-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-gov-indigo/10 px-2.5 py-0.5 text-xs font-semibold text-gov-indigo">
              {t(`notices.${notice.category}`)}
            </span>
            {isNew && (
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white">
                {t('common.newBadge')}
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gov-indigo leading-snug">
            {pickLocalized(notice.title)}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-gov-saffron" aria-hidden="true" />
              {t('notices.publishDate')}: {formatDate(notice.publishDate, lang)}
            </span>
            {notice.expiryDate && (
              <span>
                {t('notices.expiryDate')}: {formatDate(notice.expiryDate, lang)}
              </span>
            )}
          </div>
        </header>

        <SafeHtml html={pickLocalized(notice.body)} className="text-base text-slate-800" />

        {notice.attachment?.url && (
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-700 font-medium">
              {notice.attachment.originalName || 'PDF Document'}
            </div>
            <a
              href={notice.attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-gov-green px-5 py-2.5 text-sm font-semibold text-white hover:bg-gov-greenDark"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {t('notices.downloadPdf')}
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
