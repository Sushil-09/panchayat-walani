import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ensureCsrfToken } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { getEnvVillageName } from '../../utils/site.js';

export default function AdminLoginPage() {
  const { isAuthenticated, admin, loading, login } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.success || '');
  const [submitting, setSubmitting] = useState(false);

  // Prime the CSRF cookie and header token as soon as the login page loads.
  useEffect(() => {
    ensureCsrfToken(true).catch(() => {
      // Request interceptor will retry automatically on submit if needed.
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gov-surface text-gov-indigo font-medium">
        {t('common.loading')}
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={admin?.mustChangePassword ? '/admin/force-password-change' : '/admin'}
        replace
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      if (res?.admin?.mustChangePassword) {
        navigate('/admin/force-password-change', { replace: true });
      } else {
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err.message || t('common.errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gov-surface flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-gov-border shadow-sm p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gov-saffron">
              {getEnvVillageName(lang, t('site.panchayatName'))}
            </p>
            <h1 className="text-2xl font-bold text-gov-indigo mt-1">{t('admin.loginTitle')}</h1>
          </div>
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-2.5 py-1 rounded border border-gov-border text-xs text-gov-indigo hover:bg-gov-surface"
          >
            {t('accessibility.languageToggle')}
          </button>
        </div>

        {successMsg && (
          <div
            role="status"
            className="mb-4 rounded-md bg-green-50 border border-green-200 px-3 py-2.5 text-sm text-green-900"
          >
            {successMsg}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium text-slate-800 mb-1">
              {t('admin.email')}
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-medium text-slate-800 mb-1">
              {t('admin.password')}
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
            />
          </div>

          <div className="flex justify-end">
            <Link
              to="/admin/forgot-password"
              className="text-xs font-medium text-gov-indigo hover:text-gov-saffron hover:underline"
            >
              {t('admin.forgotPassword')}
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-md bg-gov-indigo text-white font-semibold text-sm hover:bg-gov-indigoLight disabled:opacity-60 transition"
          >
            {submitting ? t('admin.loggingIn') : t('admin.loginButton')}
          </button>
        </form>
      </div>
    </div>
  );
}
