import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, UserRound } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LocalizedInput from '../../components/admin/LocalizedInput.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const emptyForm = {
  name: { mr: '', en: '' },
  post: { mr: '', en: '' },
  roleGroup: 'member',
  ward: { mr: '', en: '' },
  phone: '',
  showPhone: false,
  isActive: true,
  removePhoto: false,
};

export default function AdminMembersPage() {
  const { t, pickLocalized } = useLanguage();

  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [existingPhoto, setExistingPhoto] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listMembers();
      setMembers(res.items || []);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleEdit = (member) => {
    setEditingId(member._id);
    setExistingPhoto(member.photo || null);
    setPhotoFile(null);
    setForm({
      name: member.name || { mr: '', en: '' },
      post: member.post || { mr: '', en: '' },
      roleGroup: member.roleGroup || 'member',
      ward: member.ward || { mr: '', en: '' },
      phone: member.phone || '',
      showPhone: Boolean(member.showPhone),
      isActive: Boolean(member.isActive),
      removePhoto: false,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      const res = editingId
        ? await adminApi.updateMember(editingId, form, photoFile)
        : await adminApi.createMember(form, photoFile);
      setBanner({ type: 'success', message: res.message || 'Saved.' });
      setShowForm(false);
      setEditingId(null);
      setPhotoFile(null);
      setExistingPhoto(null);
      setForm(emptyForm);
      await loadMembers();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setSaving(false);
    }
  };

  const moveMember = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= members.length) return;
    const prev = members;
    const copy = [...members];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    setMembers(copy);
    try {
      const res = await adminApi.reorderMembers(copy.map((m) => m._id));
      setMembers(res.items || copy);
      setBanner({ type: 'success', message: res.message || 'Order saved.' });
    } catch (err) {
      setMembers(prev);
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteMember(deleteTarget._id);
      setBanner({ type: 'success', message: res.message || 'Removed.' });
      setDeleteTarget(null);
      await loadMembers();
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
        <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.members')}</h2>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setExistingPhoto(null);
            setPhotoFile(null);
            setForm(emptyForm);
            setShowForm((prev) => !prev);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Member / Staff
        </button>
      </div>

      <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-gov-border bg-white p-5 shadow-sm space-y-4"
        >
          <h3 className="text-base font-semibold text-gov-indigo">
            {editingId ? 'Edit Office Bearer / Staff' : 'Add Office Bearer / Staff'}
          </h3>
          <LocalizedInput
            label="Full Name"
            name="member-name"
            value={form.name}
            onChange={(name) => setForm({ ...form, name })}
            placeholderMr="[नाव]"
            required
          />
          <LocalizedInput
            label="Designation / Post"
            name="member-post"
            value={form.post}
            onChange={(post) => setForm({ ...form, post })}
            placeholderMr="उदा. सरपंच / ग्रामसेवक"
            required
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Role Group</label>
              <select
                value={form.roleGroup}
                onChange={(e) => setForm({ ...form, roleGroup: e.target.value })}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="sarpanch">Sarpanch</option>
                <option value="upa-sarpanch">Upa-Sarpanch</option>
                <option value="gram-sevak">Gram Sevak</option>
                <option value="member">Member</option>
                <option value="staff">Staff</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Phone (optional)
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <LocalizedInput
            label="Ward (optional)"
            name="member-ward"
            value={form.ward}
            onChange={(ward) => setForm({ ...form, ward })}
            required={false}
          />

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.showPhone}
                onChange={(e) => setForm({ ...form, showPhone: e.target.checked })}
              />
              Show phone number publicly on website
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Visible on website
            </label>
          </div>

          <div className="rounded-lg border border-dashed border-slate-300 bg-gov-surface p-4 space-y-2">
            <label className="block text-sm font-medium text-slate-800">
              Photo (JPG, PNG, WebP — max 5 MB)
            </label>
            {existingPhoto?.url && !form.removePhoto && (
              <div className="flex items-center gap-3">
                <img
                  src={existingPhoto.url}
                  alt="Preview"
                  className="h-14 w-14 rounded-full object-cover border"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, removePhoto: true })}
                  className="text-xs font-medium text-red-700 hover:underline"
                >
                  Remove photo
                </button>
              </div>
            )}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={(e) => {
                setPhotoFile(e.target.files?.[0] || null);
                setForm({ ...form, removePhoto: false });
              }}
              className="block w-full text-sm text-slate-600"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-gov-green px-4 py-2 text-sm font-semibold text-white hover:bg-gov-greenDark disabled:opacity-60"
            >
              {saving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-xl border border-gov-border bg-white p-8 text-center text-sm text-slate-600">
          {t('common.loading')}
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-xl border border-gov-border bg-white p-10 text-center text-sm text-slate-600">
          {t('home.noMembers')}
        </div>
      ) : (
        <div className="space-y-3">
          {members.map((m, idx) => (
            <div
              key={m._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gov-border bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-14 w-14 rounded-full overflow-hidden border border-slate-200 bg-gov-surface flex items-center justify-center shrink-0">
                  {m.photo?.url ? (
                    <img src={m.photo.url} alt={pickLocalized(m.name)} className="h-full w-full object-cover" />
                  ) : (
                    <UserRound className="h-7 w-7 text-gov-indigo/40" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gov-indigo truncate">{pickLocalized(m.name)}</p>
                  <p className="text-sm text-slate-600 truncate">
                    {pickLocalized(m.post)} • <span className="capitalize">{m.roleGroup}</span>
                  </p>
                  {m.phone && (
                    <p className="text-xs text-slate-500">
                      {m.phone} ({m.showPhone ? 'Public' : 'Hidden'})
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveMember(idx, idx - 1)}
                  aria-label={t('admin.moveUp')}
                  className="rounded border border-gov-border p-1.5 hover:bg-gov-surface disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === members.length - 1}
                  onClick={() => moveMember(idx, idx + 1)}
                  aria-label={t('admin.moveDown')}
                  className="rounded border border-gov-border p-1.5 hover:bg-gov-surface disabled:opacity-40"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleEdit(m)}
                  className="rounded border border-gov-border px-2.5 py-1.5 text-xs font-medium text-gov-indigo hover:bg-gov-surface"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(m)}
                  className="rounded border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove this person?"
        message="This profile and any uploaded photo will be permanently removed."
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
