import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Plus, Pencil, Trash2, Pin, FileText, Search } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate } from '../../utils/date.js';
import StatusBanner from '../../components/common/StatusBanner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Pagination from '../../components/common/Pagination.jsx';

export default function AdminNoticesPage() {
  const { t, lang, pickLocalized } = useLanguage();
  const location = useLocation();

  const [stateFilter, setStateFilter] = useState('all');
  const [category, setCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(location.state?.banner || null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listNotices({
        page,
        limit: 12,
        category,
        state: stateFilter === 'all' ? '' : stateFilter,
        q: searchQuery,
      });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setLoading(false);
    }
  }, [page, category, stateFilter, searchQuery, t]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteNotice(deleteTarget._id);
      setBanner({ type: 'success', message: res.message || 'Notice deleted.' });
      setDeleteTarget(null);
      fetchNotices();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const stateTabs = [
    { key: 'all', label: t('admin.filterAll') },
    { key: 'active', label: t('admin.filterActive') },
    { key: 'draft', label: t('admin.filterDraft') },
    { key: 'archived', label: t('admin.filterArchived') },
  ];

  const categoryLabel = (cat) => t(`notices.${cat}`, cat);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.notices')}</h2>
        <Link
          to="/admin/notices/new"
          className="inline-flex items-center gap-2 rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('admin.addNotice')}
        </Link>
      </div>

      <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

      {/* Filter bar */}
      <div className="rounded-xl border border-gov-border bg-white p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {stateTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStateFilter(tab.key);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                stateFilter === tab.key
                  ? 'bg-gov-indigo text-white'
                  : 'bg-gov-surface text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label={t('admin.noticeCategory')}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm sm:w-48"
          >
            <option value="">{t('admin.filterAll')}</option>
            <option value="general">{t('notices.general')}</option>
            <option value="tender">{t('notices.tender')}</option>
            <option value="recruitment">{t('notices.recruitment')}</option>
          </select>

          <form onSubmit={handleSearch} className="flex flex-1 gap-2">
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
                className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-gov-indigo px-4 py-2 text-sm font-medium text-white hover:bg-gov-indigoLight"
            >
              {t('common.search')}
            </button>
          </form>
        </div>
      </div>

      {/* Notices list */}
      <div className="overflow-hidden rounded-xl border border-gov-border bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-600">{t('common.loading')}</div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">{t('admin.noNotices')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gov-border bg-gov-surface text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">{t('admin.noticeTitle')}</th>
                  <th className="px-4 py-3">{t('admin.noticeCategory')}</th>
                  <th className="px-4 py-3">{t('admin.publishDate')}</th>
                  <th className="px-4 py-3">{t('admin.noticeStatus')}</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((notice) => (
                  <tr key={notice._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-2">
                        {notice.isPinned && (
                          <Pin
                            className="h-4 w-4 shrink-0 text-gov-saffron mt-0.5"
                            aria-label={t('admin.pinned')}
                          />
                        )}
                        <div>
                          <div className="font-medium text-slate-900">
                            {pickLocalized(notice.title)}
                          </div>
                          {notice.attachment?.url && (
                            <a
                              href={notice.attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-xs text-gov-indigo hover:underline"
                            >
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              PDF
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {categoryLabel(notice.category)}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      <div>{formatDate(notice.publishDate, lang)}</div>
                      {notice.expiryDate && (
                        <div className="text-xs text-slate-400">
                          → {formatDate(notice.expiryDate, lang)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {notice.status === 'draft' ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          {t('admin.filterDraft')}
                        </span>
                      ) : notice.isArchived ? (
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {t('admin.filterArchived')}
                        </span>
                      ) : (
                        <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                          {t('admin.filterActive')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/notices/${notice._id}/edit`}
                          className="inline-flex items-center gap-1 rounded border border-gov-border px-2.5 py-1 text-xs font-medium text-gov-indigo hover:bg-gov-surface"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('common.edit')}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(notice)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('common.delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('admin.deleteNoticeTitle')}
        message={t('admin.deleteNoticeConfirm')}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
