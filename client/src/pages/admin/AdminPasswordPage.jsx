import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';

export default function AdminPasswordPage({ forced = false }) {
  const { changePassword, logout } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ type: 'error', message: t('admin.passwordsDoNotMatch') });
      return;
    }
    setSubmitting(true);
    try {
      const res = await changePassword(form);
      setStatus({ type: 'success', message: res.message || 'Password updated.' });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      if (forced) {
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setSubmitting(false);
    }
  };

  const formContent = (
    <div className="space-y-5 max-w-lg w-full">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.changePassword')}</h2>
        {forced && (
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-2.5 py-1 rounded border border-gov-border text-xs text-gov-indigo bg-white hover:bg-gov-surface"
          >
            {t('accessibility.languageToggle')}
          </button>
        )}
      </div>

      {forced && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t('admin.mustChangeBanner')}
        </div>
      )}

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gov-border bg-white p-6 shadow-sm"
      >
        <p className="text-xs text-slate-600">{t('admin.passwordStrengthHint')}</p>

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
          <div className="relative">
            <input
              id="pw-new"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={10}
              maxLength={128}
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              className="w-full rounded-md border border-slate-300 pl-3 pr-10 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? t('admin.hidePassword') : t('admin.showPassword')}
              className="absolute right-2.5 top-2 text-slate-500 hover:text-gov-indigo"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="pw-confirm" className="block text-sm font-medium text-slate-800 mb-1">
            {t('admin.confirmPassword')}
          </label>
          <input
            id="pw-confirm"
            type={showPassword ? 'text' : 'password'}
            required
            minLength={10}
            maxLength={128}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-gov-green px-5 py-2 text-sm font-semibold text-white hover:bg-gov-greenDark disabled:opacity-60"
          >
            {submitting ? t('common.saving') : t('admin.updatePassword')}
          </button>

          {forced && (
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/admin/login', { replace: true });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-gov-indigo"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {t('admin.logout')}
            </button>
          )}
        </div>
      </form>
    </div>
  );

  if (forced) {
    return (
      <div className="min-h-screen bg-gov-surface flex items-center justify-center px-4 py-8">
        {formContent}
      </div>
    );
  }

  return formContent;
}
