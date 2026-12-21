import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, FileText, Pin, Archive } from 'lucide-react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate, isWithinSevenDays } from '../../utils/date.js';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';

const CATEGORIES = [
  { key: '', labelKey: 'notices.allCategories' },
  { key: 'general', labelKey: 'notices.general' },
  { key: 'tender', labelKey: 'notices.tender' },
  { key: 'recruitment', labelKey: 'notices.recruitment' },
];

export default function NoticesPage() {
  const { t, lang, pickLocalized } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || '';
  const query = searchParams.get('q') || '';
  const archived = searchParams.get('archived') === 'true';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [searchInput, setSearchInput] = useState(query);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const updateParams = (patch) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(patch)) {
      if (v === '' || v === null || v === undefined || v === false) {
        next.delete(k);
      } else {
        next.set(k, String(v));
      }
    }
    setSearchParams(next);
  };

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.listNotices({
        category,
        q: query,
        archived: archived ? 'true' : 'false',
        page,
        limit: 10,
      });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message || t('common.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }, [category, query, archived, page, t]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ q: searchInput.trim(), page: 1 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b-2 border-gov-indigo pb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gov-indigo">{t('nav.notices')}</h2>
        <button
          type="button"
          onClick={() => updateParams({ archived: archived ? false : 'true', page: 1 })}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            archived
              ? 'border-gov-saffron bg-gov-saffron text-white'
              : 'border-gov-border bg-white text-gov-indigo hover:bg-gov-surface'
          }`}
        >
          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
          {archived ? t('notices.showActive') : t('notices.showArchived')}
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gov-border bg-gov-surface p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between hc-surface">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key || 'all'}
              type="button"
              onClick={() => updateParams({ category: cat.key, page: 1 })}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                category === cat.key
                  ? 'bg-gov-indigo text-white'
                  : 'bg-white text-slate-700 border border-gov-border hover:bg-slate-100'
              }`}
            >
              {t(cat.labelKey)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex w-full md:w-80 gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('site.searchPlaceholder')}
              className="w-full rounded-md border border-gov-border bg-white pl-9 pr-3 py-2 text-sm text-slate-900"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
          >
            {t('common.search')}
          </button>
        </form>
      </div>

      {error && <StatusBanner status={{ type: 'error', message: error }} />}

      {/* List */}
      <div className="rounded-xl border border-gov-border bg-white shadow-sm overflow-hidden hc-surface">
        {loading ? (
          <p className="p-10 text-center text-sm text-slate-600">{t('common.loading')}</p>
        ) : items.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-600">{t('notices.empty')}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((notice) => {
              const isNew =
                !notice.isArchived &&
                (Boolean(notice.isNewNotice) || isWithinSevenDays(notice.publishDate));
              return (
                <li
                  key={notice._id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <div className="flex items-start gap-2">
                      {notice.isPinned && (
                        <Pin className="h-4 w-4 shrink-0 text-gov-saffron mt-1" aria-hidden="true" />
                      )}
                      <Link
                        to={`/notices/${notice._id}`}
                        className="text-base font-semibold text-gov-indigo hover:underline"
                      >
                        {pickLocalized(notice.title)}
                      </Link>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="rounded bg-gov-surface border border-gov-border px-2 py-0.5 font-medium text-gov-indigo">
                        {t(`notices.${notice.category}`)}
                      </span>
                      <span>
                        {t('notices.publishDate')}: {formatDate(notice.publishDate, lang)}
                      </span>
                      {notice.expiryDate && (
                        <span>
                          • {t('notices.expiryDate')}: {formatDate(notice.expiryDate, lang)}
                        </span>
                      )}
                      {isNew && (
                        <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {t('common.newBadge')}
                        </span>
                      )}
                      {notice.isArchived && (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {t('notices.archived')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {notice.attachment?.url && (
                      <a
                        href={notice.attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-gov-indigo px-3 py-1.5 text-xs font-semibold text-gov-indigo hover:bg-gov-surface"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        PDF
                      </a>
                    )}
                    <Link
                      to={`/notices/${notice._id}`}
                      className="rounded-md bg-gov-indigo px-3 py-1.5 text-xs font-semibold text-white hover:bg-gov-indigoLight"
                    >
                      {t('notices.viewDetails')}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => updateParams({ page: nextPage })}
      />
    </div>
  );
}
