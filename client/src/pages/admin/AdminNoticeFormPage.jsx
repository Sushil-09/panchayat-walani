import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { toInputDate } from '../../utils/date.js';
import LocalizedInput from '../../components/admin/LocalizedInput.jsx';
import RichTextField from '../../components/admin/RichTextField.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';

const MAX_PDF_BYTES = 10 * 1024 * 1024;

export default function AdminNoticeFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [form, setForm] = useState({
    title: { mr: '', en: '' },
    body: { mr: '', en: '' },
    category: 'general',
    publishDate: toInputDate(new Date()),
    expiryDate: '',
    status: 'published',
    isPinned: false,
  });
  const [existingPdf, setExistingPdf] = useState(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    adminApi
      .getNotice(id)
      .then((res) => {
        if (!active) return;
        const n = res.notice;
        setForm({
          title: n.title || { mr: '', en: '' },
          body: n.body || { mr: '', en: '' },
          category: n.category || 'general',
          publishDate: toInputDate(n.publishDate),
          expiryDate: toInputDate(n.expiryDate),
          status: n.status || 'draft',
          isPinned: Boolean(n.isPinned),
        });
        setExistingPdf(n.attachment || null);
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
  }, [id, isEditing, t]);

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) {
      setPdfFile(null);
      return;
    }
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are allowed.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setError(t('admin.fileTooLargePdf'));
      e.target.value = '';
      return;
    }
    setPdfFile(file);
    setRemoveAttachment(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        expiryDate: form.expiryDate || null,
        removeAttachment,
      };
      const res = isEditing
        ? await adminApi.updateNotice(id, payload, pdfFile)
        : await adminApi.createNotice(payload, pdfFile);

      navigate('/admin/notices', {
        replace: true,
        state: { banner: { type: 'success', message: res.message || 'Saved successfully.' } },
      });
    } catch (err) {
      const detail = err.errors?.length ? ` (${err.errors.map((x) => x.message).join(' ')})` : '';
      setError(`${err.message || t('common.errorGeneric')}${detail}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-gov-border bg-white p-8 text-center text-sm text-slate-600">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/notices"
          className="inline-flex items-center gap-1 rounded-md border border-gov-border bg-white px-3 py-1.5 text-sm font-medium text-gov-indigo hover:bg-gov-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('common.back')}
        </Link>
        <h2 className="text-2xl font-bold text-gov-indigo">
          {isEditing ? t('admin.editNotice') : t('admin.addNotice')}
        </h2>
      </div>

      {error && <StatusBanner status={{ type: 'error', message: error }} onDismiss={() => setError('')} />}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-xl border border-gov-border bg-white p-6 shadow-sm">
        <LocalizedInput
          label={t('admin.noticeTitle')}
          name="notice-title"
          value={form.title}
          onChange={(title) => setForm({ ...form, title })}
          maxLength={250}
          required
        />

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-800">{t('admin.noticeBody')}</legend>
          <RichTextField
            id="notice-body-mr"
            label={t('common.marathiRequired')}
            value={form.body.mr}
            onChange={(mr) => setForm((prev) => ({ ...prev, body: { ...prev.body, mr } }))}
            required
          />
          <RichTextField
            id="notice-body-en"
            label={t('common.englishOptional')}
            value={form.body.en}
            onChange={(en) => setForm((prev) => ({ ...prev, body: { ...prev.body, en } }))}
          />
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="notice-category" className="block text-sm font-medium text-slate-800 mb-1">
              {t('admin.noticeCategory')}
            </label>
            <select
              id="notice-category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="general">{t('notices.general')}</option>
              <option value="tender">{t('notices.tender')}</option>
              <option value="recruitment">{t('notices.recruitment')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="notice-publish-date" className="block text-sm font-medium text-slate-800 mb-1">
              {t('admin.publishDate')}
            </label>
            <input
              id="notice-publish-date"
              type="date"
              required
              value={form.publishDate}
              onChange={(e) => setForm({ ...form, publishDate: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="notice-expiry-date" className="block text-sm font-medium text-slate-800 mb-1">
              {t('admin.expiryDate')}
            </label>
            <input
              id="notice-expiry-date"
              type="date"
              value={form.expiryDate}
              min={form.publishDate || undefined}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
          <div>
            <label htmlFor="notice-status" className="block text-sm font-medium text-slate-800 mb-1">
              {t('admin.noticeStatus')}
            </label>
            <select
              id="notice-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="published">{t('admin.statusPublished')}</option>
              <option value="draft">{t('admin.statusDraft')}</option>
            </select>
          </div>

          <label className="flex items-center gap-2.5 rounded-md border border-gov-border bg-gov-surface px-3 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPinned}
              onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-gov-indigo focus:ring-gov-indigo"
            />
            <span className="text-sm font-medium text-slate-800">{t('admin.pinToTop')}</span>
          </label>
        </div>

        {/* PDF Upload */}
        <div className="rounded-lg border border-dashed border-slate-300 bg-gov-surface p-4 space-y-3">
          <label htmlFor="notice-pdf" className="block text-sm font-semibold text-slate-800">
            {t('admin.pdfAttachment')}
          </label>

          {existingPdf && !removeAttachment && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-gov-border bg-white px-3 py-2 text-sm">
              <a
                href={existingPdf.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-gov-indigo hover:underline"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>{existingPdf.originalName || t('admin.currentPdf')}</span>
              </a>
              <button
                type="button"
                onClick={() => setRemoveAttachment(true)}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t('admin.removePdf')}
              </button>
            </div>
          )}

          <input
            id="notice-pdf"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-gov-indigo file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-gov-indigoLight"
          />
          {pdfFile && (
            <p className="text-xs text-green-800 font-medium">
              Selected: {pdfFile.name} ({(pdfFile.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <Link
            to="/admin/notices"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {t('common.cancel')}
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-gov-green px-5 py-2 text-sm font-semibold text-white hover:bg-gov-greenDark disabled:opacity-60"
          >
            {saving ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
