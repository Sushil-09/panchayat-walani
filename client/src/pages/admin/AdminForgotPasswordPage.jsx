import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { apiRequest, ensureCsrfToken } from '../../api/client.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { getEnvVillageName } from '../../utils/site.js';

function formatCountdown(seconds) {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getPasswordStrength(password = '', email = '') {
  if (!password) return null;
  if (password.length < 10) return 'weak';
  if (email && password.trim().toLowerCase() === email.trim().toLowerCase()) return 'weak';
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((rx) => rx.test(password)).length;
  if (password.length >= 12 && classes >= 3) return 'strong';
  if (classes >= 2) return 'medium';
  return 'weak';
}

export default function AdminForgotPasswordPage() {
  const { t, lang, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  // Keep email, OTP, and resetToken strictly in component memory — never in URL.
  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [cooldown, setCooldown] = useState(0);
  const [expirySeconds, setExpirySeconds] = useState(0);

  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    ensureCsrfToken(true).catch(() => {});
  }, []);

  useEffect(() => {
    if (cooldown <= 0 && expirySeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
      setExpirySeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown, expirySeconds]);

  const requestOtp = async (isResend = false) => {
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim().toLowerCase() },
      });
      setInfo(data.message);
      setCooldown(data.cooldownSeconds || 60);
      setExpirySeconds(600);
      if (!isResend) {
        setOtp('');
        setStep(2);
      }
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        setCooldown(err.data.retryAfterSeconds);
      }
      setError(err.message || t('common.errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    requestOtp(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/auth/verify-otp', {
        method: 'POST',
        body: {
          email: email.trim().toLowerCase(),
          otp: otp.trim(),
        },
      });
      setResetToken(data.resetToken);
      setOtp('');
      setStep(3);
    } catch (err) {
      setError(err.message || t('common.errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError(t('admin.passwordsDoNotMatch'));
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { resetToken, newPassword },
      });
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      navigate('/admin/login', {
        replace: true,
        state: { success: t('admin.resetSuccess') },
      });
    } catch (err) {
      setError(err.message || t('common.errorGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const strength = getPasswordStrength(newPassword, email);

  return (
    <div className="min-h-screen bg-gov-surface flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-xl border border-gov-border shadow-sm p-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-gov-saffron">
              {getEnvVillageName(lang, t('site.panchayatName'))}
            </p>
            <h1 className="text-2xl font-bold text-gov-indigo mt-1">
              {step === 3 ? t('admin.resetTitle') : t('admin.forgotTitle')}
            </h1>
          </div>
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-2.5 py-1 rounded border border-gov-border text-xs text-gov-indigo hover:bg-gov-surface"
          >
            {t('accessibility.languageToggle')}
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-5" aria-label="Progress">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1.5 flex-1 rounded-full ${
                n <= step ? 'bg-gov-indigo' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {info && (
          <div
            role="status"
            className="mb-4 rounded-md bg-green-50 border border-green-200 px-3 py-2.5 text-sm text-green-900"
          >
            {info}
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

        {/* Step 1: Enter email */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-4">
            <p className="text-sm text-slate-600">{t('admin.forgotStep1Hint')}</p>
            <div>
              <label htmlFor="fp-email" className="block text-sm font-medium text-slate-800 mb-1">
                {t('admin.email')}
              </label>
              <input
                id="fp-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-md bg-gov-indigo text-white font-semibold text-sm hover:bg-gov-indigoLight disabled:opacity-60"
            >
              {submitting ? t('admin.sendingOtp') : t('admin.sendOtp')}
            </button>
          </form>
        )}

        {/* Step 2: Enter 6-digit OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-slate-600">{t('admin.otpHint')}</p>

            <div>
              <label htmlFor="fp-otp" className="block text-sm font-medium text-slate-800 mb-1">
                {t('admin.otpLabel')}
              </label>
              <input
                id="fp-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-center text-xl font-bold tracking-[0.4em] focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
              />
              <p className="mt-2 text-xs text-slate-600 text-center">
                {expirySeconds > 0
                  ? `${t('admin.otpExpiresIn')}: ${formatCountdown(expirySeconds)}`
                  : t('admin.otpExpired')}
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || otp.length !== 6 || expirySeconds <= 0}
              className="w-full py-2.5 px-4 rounded-md bg-gov-indigo text-white font-semibold text-sm hover:bg-gov-indigoLight disabled:opacity-60"
            >
              {submitting ? t('admin.verifyingOtp') : t('admin.verifyOtp')}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError('');
                  setInfo('');
                  setOtp('');
                }}
                className="text-slate-600 hover:text-gov-indigo hover:underline"
              >
                {t('admin.changeEmail')}
              </button>

              <button
                type="button"
                disabled={cooldown > 0 || submitting}
                onClick={() => requestOtp(true)}
                className="font-semibold text-gov-indigo hover:underline disabled:text-slate-400 disabled:no-underline"
              >
                {cooldown > 0
                  ? `${t('admin.resendIn')} ${cooldown}s`
                  : t('admin.resendOtp')}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Set new password */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-xs text-slate-600">{t('admin.passwordStrengthHint')}</p>

            <div>
              <label htmlFor="fp-new-pw" className="block text-sm font-medium text-slate-800 mb-1">
                {t('admin.newPassword')}
              </label>
              <div className="relative">
                <input
                  id="fp-new-pw"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-md border border-slate-300 pl-3 pr-10 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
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

              {strength && (
                <p
                  className={`mt-1 text-xs font-medium ${
                    strength === 'strong'
                      ? 'text-green-700'
                      : strength === 'medium'
                      ? 'text-amber-700'
                      : 'text-red-700'
                  }`}
                >
                  {strength === 'strong'
                    ? t('admin.strengthStrong')
                    : strength === 'medium'
                    ? t('admin.strengthMedium')
                    : t('admin.strengthWeak')}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="fp-confirm-pw" className="block text-sm font-medium text-slate-800 mb-1">
                {t('admin.confirmPassword')}
              </label>
              <input
                id="fp-confirm-pw"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={10}
                maxLength={128}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-md bg-gov-green text-white font-semibold text-sm hover:bg-gov-greenDark disabled:opacity-60"
            >
              {submitting ? t('admin.resettingPassword') : t('admin.resetPasswordBtn')}
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gov-indigo hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t('admin.backToLogin')}
          </Link>
        </div>
      </div>
    </div>
  );
}
