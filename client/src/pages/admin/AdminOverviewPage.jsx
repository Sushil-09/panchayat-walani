import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Images, Mail, Plus, Archive, FileEdit } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate } from '../../utils/date.js';
import StatusBanner from '../../components/common/StatusBanner.jsx';

export default function AdminOverviewPage() {
  const { t, lang } = useLanguage();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminApi
      .getOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || t('common.errorGeneric'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [t]);

  const counts = data?.counts || {};

  const primaryCards = [
    {
      label: t('admin.activeNotices'),
      value: counts.activeNotices ?? '—',
      icon: FileText,
      color: 'bg-gov-indigo text-white',
      to: '/admin/notices',
    },
    {
      label: t('admin.carouselSlides'),
      value: counts.carouselSlides ?? '—',
      sub: `${t('admin.visibleSlides')}: ${counts.visibleSlides ?? 0}`,
      icon: Images,
      color: 'bg-gov-saffron text-white',
      to: '/admin/carousel',
    },
    {
      label: t('admin.unreadMessages'),
      value: counts.unreadMessages ?? '—',
      icon: Mail,
      color: 'bg-gov-green text-white',
      to: '/admin/messages',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.overview')}</h2>
          {data?.lastUpdatedAt && (
            <p className="text-xs text-slate-600 mt-1">
              {t('site.lastUpdated')}: {formatDate(data.lastUpdatedAt, lang)}
            </p>
          )}
        </div>
      </div>

      {error && <StatusBanner status={{ type: 'error', message: error }} />}

      {loading ? (
        <div className="rounded-lg border border-gov-border bg-white p-8 text-center text-sm text-slate-600">
          {t('common.loading')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {primaryCards.map((card) => {
              const Icon = card.icon;
              const content = (
                <div className="flex h-full items-center gap-4 rounded-xl border border-gov-border bg-white p-5 shadow-sm transition hover:border-gov-indigo/40">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.color}`}>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-600">{card.label}</p>
                    <p className="text-2xl font-bold text-slate-900">{card.value}</p>
                    {card.sub && <p className="text-xs text-slate-500 mt-0.5">{card.sub}</p>}
                  </div>
                </div>
              );
              return card.to ? (
                <Link key={card.label} to={card.to} className="block">
                  {content}
                </Link>
              ) : (
                <div key={card.label}>{content}</div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gov-border bg-white p-5 flex items-center gap-3">
              <FileEdit className="h-5 w-5 text-amber-600" aria-hidden="true" />
              <span className="text-sm text-slate-700">
                {t('admin.draftNotices')}: <strong>{counts.draftNotices ?? 0}</strong>
              </span>
            </div>
            <div className="rounded-xl border border-gov-border bg-white p-5 flex items-center gap-3">
              <Archive className="h-5 w-5 text-slate-500" aria-hidden="true" />
              <span className="text-sm text-slate-700">
                {t('admin.archivedNotices')}: <strong>{counts.archivedNotices ?? 0}</strong>
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-gov-border bg-white p-5">
            <h3 className="text-base font-semibold text-gov-indigo mb-3">{t('admin.quickActions')}</h3>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/admin/notices/new"
                className="inline-flex items-center gap-2 rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t('admin.addNotice')}
              </Link>
              <Link
                to="/admin/carousel"
                className="inline-flex items-center gap-2 rounded-md border border-gov-indigo px-4 py-2 text-sm font-semibold text-gov-indigo hover:bg-gov-surface"
              >
                <Images className="h-4 w-4" aria-hidden="true" />
                {t('admin.manageCarousel')}
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
