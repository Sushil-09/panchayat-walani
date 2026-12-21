import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';

export default function AdminPasswordPage() {
  const { changePassword } = useAuth();
  const { t } = useLanguage();

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await changePassword(form);
      setStatus({ type: 'success', message: res.message || 'Password updated.' });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg space-y-5">
      <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.changePassword')}</h2>
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gov-border bg-white p-6 shadow-sm"
      >
        <div>
          <label htmlFor="pw-current" className="block text-sm font-medium text-slate-800 mb-1">
            {t('admin.currentPassword')}
          </label>
          <input
            id="pw-current"
            type="password"
            required
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="pw-new" className="block text-sm font-medium text-slate-800 mb-1">
            {t('admin.newPassword')}
          </label>
          <input
            id="pw-new"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="pw-confirm" className="block text-sm font-medium text-slate-800 mb-1">
            {t('admin.confirmPassword')}
          </label>
          <input
            id="pw-confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-gov-green px-5 py-2 text-sm font-semibold text-white hover:bg-gov-greenDark disabled:opacity-60"
        >
          {submitting ? t('common.saving') : t('admin.updatePassword')}
        </button>
      </form>
    </div>
  );
}
