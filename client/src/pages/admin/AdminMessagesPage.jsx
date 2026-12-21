import { useCallback, useEffect, useState } from 'react';
import { MailOpen, Mail, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate } from '../../utils/date.js';
import StatusBanner from '../../components/common/StatusBanner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Pagination from '../../components/common/Pagination.jsx';

export default function AdminMessagesPage() {
  const { t, lang } = useLanguage();

  const [stateFilter, setStateFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listMessages({
        page,
        limit: 15,
        state: stateFilter === 'all' ? '' : stateFilter,
      });
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      setUnreadCount(res.unreadCount || 0);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setLoading(false);
    }
  }, [page, stateFilter, t]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleToggleRead = async (msg) => {
    try {
      const res = await adminApi.toggleMessageRead(msg._id, !msg.isRead);
      setBanner({ type: 'success', message: res.message });
      loadMessages();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteMessage(deleteTarget._id);
      setBanner({ type: 'success', message: res.message });
      setDeleteTarget(null);
      loadMessages();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gov-indigo">
          {t('admin.messages')}
          {unreadCount > 0 && (
            <span className="ml-2 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold text-white align-middle">
              {unreadCount}
            </span>
          )}
        </h2>
        <div className="flex gap-2">
          {['all', 'unread', 'read'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setStateFilter(key);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                stateFilter === key
                  ? 'bg-gov-indigo text-white'
                  : 'bg-white border border-gov-border text-slate-700 hover:bg-gov-surface'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

      {loading ? (
        <div className="rounded-xl border border-gov-border bg-white p-8 text-center text-sm text-slate-600">
          {t('common.loading')}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-gov-border bg-white p-10 text-center text-sm text-slate-600">
          No messages found.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((msg) => (
            <article
              key={msg._id}
              className={`rounded-xl border p-5 shadow-sm space-y-2 ${
                msg.isRead
                  ? 'border-gov-border bg-white'
                  : 'border-gov-saffron bg-amber-50/40'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-gov-indigo flex items-center gap-2">
                    {!msg.isRead && (
                      <span className="h-2.5 w-2.5 rounded-full bg-gov-saffron" aria-label="Unread" />
                    )}
                    {msg.subject}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    <strong>{msg.name}</strong>
                    {msg.phone ? ` • ${msg.phone}` : ''}
                    {msg.email ? ` • ${msg.email}` : ''} • {formatDate(msg.createdAt, lang)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(msg)}
                    className="inline-flex items-center gap-1 rounded border border-gov-border bg-white px-2.5 py-1 text-xs font-medium text-gov-indigo hover:bg-gov-surface"
                  >
                    {msg.isRead ? (
                      <>
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Mark unread
                      </>
                    ) : (
                      <>
                        <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Mark read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(msg)}
                    className="rounded border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                    aria-label={t('common.delete')}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-800 whitespace-pre-wrap pt-1">{msg.message}</p>
            </article>
          ))}
        </div>
      )}

      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete message?"
        message="This message will be permanently deleted."
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
