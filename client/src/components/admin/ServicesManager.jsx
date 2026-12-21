import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LocalizedInput from './LocalizedInput.jsx';
import StatusBanner from '../common/StatusBanner.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

const emptyService = {
  title: { mr: '', en: '' },
  description: { mr: '', en: '' },
  documentsRequired: [],
  howToApply: { mr: '', en: '' },
  fees: { mr: '', en: '' },
  processingTime: { mr: '', en: '' },
  applyLink: '',
  order: 0,
  isPublished: true,
  removeFormPdf: false,
};

export default function ServicesManager() {
  const { t, pickLocalized } = useLanguage();
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [existingPdf, setExistingPdf] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [form, setForm] = useState(emptyService);
  const [banner, setBanner] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await adminApi.listServices();
      setItems(res.items || []);
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addDocRow = () =>
    setForm((prev) => ({
      ...prev,
      documentsRequired: [...prev.documentsRequired, { mr: '', en: '' }],
    }));

  const updateDocRow = (idx, val) =>
    setForm((prev) => ({
      ...prev,
      documentsRequired: prev.documentsRequired.map((d, i) => (i === idx ? val : d)),
    }));

  const removeDocRow = (idx) =>
    setForm((prev) => ({
      ...prev,
      documentsRequired: prev.documentsRequired.filter((_, i) => i !== idx),
    }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      const cleanDocs = form.documentsRequired.filter((d) => d.mr?.trim());
      const payload = { ...form, documentsRequired: cleanDocs };
      const res = editingId
        ? await adminApi.updateService(editingId, payload, pdfFile)
        : await adminApi.createService(payload, pdfFile);
      setBanner({ type: 'success', message: res.message });
      setShowForm(false);
      setEditingId(null);
      setExistingPdf(null);
      setPdfFile(null);
      setForm(emptyService);
      load();
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteService(deleteTarget._id);
      setBanner({ type: 'success', message: res.message });
      setDeleteTarget(null);
      load();
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gov-indigo">{t('nav.services')}</h3>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setExistingPdf(null);
            setPdfFile(null);
            setForm(emptyService);
            setShowForm((p) => !p);
          }}
          className="inline-flex items-center gap-1.5 rounded-md bg-gov-indigo px-3.5 py-2 text-xs font-semibold text-white hover:bg-gov-indigoLight"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Service
        </button>
      </div>

      <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

      {showForm && (
        <form onSubmit={handleSave} className="rounded-xl border border-gov-border bg-white p-5 space-y-4">
          <LocalizedInput label="Service Title" name="srv-title" value={form.title} onChange={(title) => setForm({ ...form, title })} required />
          <LocalizedInput label="Description" name="srv-desc" value={form.description} onChange={(description) => setForm({ ...form, description })} multiline required />

          <div className="space-y-2 rounded-lg border border-gov-border bg-gov-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-800">{t('pages.documentsRequired')}</span>
              <button type="button" onClick={addDocRow} className="text-xs font-semibold text-gov-indigo hover:underline">+ Add document</button>
            </div>
            {form.documentsRequired.map((doc, idx) => (
              <div key={idx} className="flex gap-2 items-end">
                <div className="flex-1">
                  <LocalizedInput label={`Document #${idx + 1}`} name={`srv-doc-${idx}`} value={doc} onChange={(v) => updateDocRow(idx, v)} required />
                </div>
                <button type="button" onClick={() => removeDocRow(idx)} className="mb-1 rounded border border-red-200 p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>

          <LocalizedInput label={t('pages.howToApply')} name="srv-apply" value={form.howToApply} onChange={(howToApply) => setForm({ ...form, howToApply })} multiline required />
          <LocalizedInput label={t('pages.fees')} name="srv-fees" value={form.fees} onChange={(fees) => setForm({ ...form, fees })} required={false} />
          <LocalizedInput label={t('pages.processingTime')} name="srv-time" value={form.processingTime} onChange={(processingTime) => setForm({ ...form, processingTime })} required={false} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Online Apply Link (optional)</label>
              <input type="text" value={form.applyLink} onChange={(e) => setForm({ ...form, applyLink: e.target.value })} placeholder="https://..." className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 rounded border border-gov-border bg-gov-surface px-3 py-2 text-sm">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
              Published
            </label>
          </div>

          <div className="rounded-lg border border-dashed border-slate-300 bg-gov-surface p-3 space-y-2">
            <label className="block text-sm font-medium">Form PDF (optional, max 10 MB)</label>
            {existingPdf?.url && !form.removeFormPdf && (
              <div className="flex items-center gap-3 text-xs">
                <a href={existingPdf.url} target="_blank" rel="noopener noreferrer" className="text-gov-indigo underline">{existingPdf.originalName || 'Current PDF'}</a>
                <button type="button" onClick={() => setForm({ ...form, removeFormPdf: true })} className="text-red-700 hover:underline">Remove</button>
              </div>
            )}
            <input type="file" accept=".pdf,application/pdf" onChange={(e) => { setPdfFile(e.target.files?.[0] || null); setForm({ ...form, removeFormPdf: false }); }} className="block w-full text-xs" />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded border border-slate-300 px-4 py-2 text-sm">{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="rounded bg-gov-green px-4 py-2 text-sm font-semibold text-white">{saving ? t('common.saving') : t('common.save')}</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gov-border bg-white p-6 text-center text-sm text-slate-600">{t('pages.noServices')}</p>
        ) : (
          items.map((item) => (
            <div key={item._id} className="rounded-xl border border-gov-border bg-white p-4 flex items-start justify-between gap-4">
              <div>
                <h4 className="font-semibold text-gov-indigo">{pickLocalized(item.title)}</h4>
                <p className="text-sm text-slate-600 mt-0.5 line-clamp-2">{pickLocalized(item.description)}</p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button type="button" onClick={() => { setEditingId(item._id); setExistingPdf(item.formPdf || null); setPdfFile(null); setForm({ ...emptyService, ...item, removeFormPdf: false }); setShowForm(true); }} className="rounded border border-gov-border p-1.5 text-gov-indigo hover:bg-gov-surface"><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete service?" message="This service and any attached PDF will be permanently deleted." loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
