import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LocalizedInput from './LocalizedInput.jsx';
import StatusBanner from '../common/StatusBanner.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

const emptyScheme = {
  title: { mr: '', en: '' },
  summary: { mr: '', en: '' },
  eligibility: { mr: '', en: '' },
  benefits: { mr: '', en: '' },
  howToApply: { mr: '', en: '' },
  officialLink: '',
  order: 0,
  isPublished: true,
};

export default function SchemesManager() {
  const { t, pickLocalized } = useLanguage();
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyScheme);
  const [banner, setBanner] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await adminApi.listSchemes();
      setItems(res.items || []);
    } catch (err) {
      setBanner({ type: 'error', message: err.message });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      const res = editingId
        ? await adminApi.updateScheme(editingId, form)
        : await adminApi.createScheme(form);
      setBanner({ type: 'success', message: res.message });
      setShowForm(false);
      setEditingId(null);
      setForm(emptyScheme);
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
      const res = await adminApi.deleteScheme(deleteTarget._id);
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
        <h3 className="text-lg font-bold text-gov-indigo">{t('nav.schemes')}</h3>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(emptyScheme);
            setShowForm((p) => !p);
          }}
          className="inline-flex items-center gap-1.5 rounded-md bg-gov-indigo px-3.5 py-2 text-xs font-semibold text-white hover:bg-gov-indigoLight"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Scheme
        </button>
      </div>

      <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

      {showForm && (
        <form onSubmit={handleSave} className="rounded-xl border border-gov-border bg-white p-5 space-y-4">
          <LocalizedInput label="Title" name="sch-title" value={form.title} onChange={(title) => setForm({ ...form, title })} required />
          <LocalizedInput label="Summary" name="sch-sum" value={form.summary} onChange={(summary) => setForm({ ...form, summary })} multiline required />
          <LocalizedInput label="Eligibility" name="sch-elig" value={form.eligibility} onChange={(eligibility) => setForm({ ...form, eligibility })} multiline rows={2} required={false} />
          <LocalizedInput label="Benefits" name="sch-ben" value={form.benefits} onChange={(benefits) => setForm({ ...form, benefits })} multiline rows={2} required={false} />
          <LocalizedInput label="How to Apply" name="sch-apply" value={form.howToApply} onChange={(howToApply) => setForm({ ...form, howToApply })} multiline rows={2} required={false} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Official Link (optional)</label>
              <input type="text" value={form.officialLink} onChange={(e) => setForm({ ...form, officialLink: e.target.value })} placeholder="https://..." className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 rounded border border-gov-border bg-gov-surface px-3 py-2 text-sm">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
              Published
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded border border-slate-300 px-4 py-2 text-sm">{t('common.cancel')}</button>
            <button type="submit" disabled={saving} className="rounded bg-gov-green px-4 py-2 text-sm font-semibold text-white">{saving ? t('common.saving') : t('common.save')}</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gov-border bg-white p-6 text-center text-sm text-slate-600">{t('pages.noSchemes')}</p>
        ) : (
          items.map((item) => (
            <div key={item._id} className="rounded-xl border border-gov-border bg-white p-4 flex items-start justify-between gap-4">
              <div>
                <h4 className="font-semibold text-gov-indigo">{pickLocalized(item.title)}</h4>
                <p className="text-sm text-slate-600 mt-0.5 line-clamp-2">{pickLocalized(item.summary)}</p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button type="button" onClick={() => { setEditingId(item._id); setForm({ ...emptyScheme, ...item }); setShowForm(true); }} className="rounded border border-gov-border p-1.5 text-gov-indigo hover:bg-gov-surface"><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setDeleteTarget(item)} className="rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete scheme?" message="This scheme will be permanently deleted." loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
    </div>
  );
}
