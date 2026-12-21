import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, GripVertical, ArrowUp, ArrowDown, Trash2, Eye, EyeOff, Save } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import LocalizedInput from '../../components/admin/LocalizedInput.jsx';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default function AdminCarouselPage() {
  const { t } = useLanguage();
  const fileInputRef = useRef(null);

  const [slides, setSlides] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [banner, setBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);

  const syncSlides = (list) => {
    setSlides(list);
    const nextDrafts = {};
    for (const s of list) {
      nextDrafts[s._id] = {
        altText: s.altText || { mr: '', en: '' },
        caption: s.caption || { mr: '', en: '' },
        linkUrl: s.linkUrl || '',
        isVisible: Boolean(s.isVisible),
      };
    }
    setDrafts(nextDrafts);
  };

  const fetchSlides = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listSlides();
      syncSlides(res.items || []);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchSlides();
  }, [fetchSlides]);

  const handleUpload = async (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;
    setBanner(null);

    for (const file of selected) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        setBanner({ type: 'error', message: 'Only JPG, PNG, and WebP images are allowed.' });
        e.target.value = '';
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setBanner({ type: 'error', message: `${file.name}: ${t('admin.fileTooLargeImage')}` });
        e.target.value = '';
        return;
      }
    }

    setUploading(true);
    try {
      const res = await adminApi.uploadSlides(selected);
      setBanner({ type: 'success', message: res.message || 'Images uploaded.' });
      await fetchSlides();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const updateDraft = (id, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const handleSaveSlide = async (id) => {
    const draft = drafts[id];
    if (!draft) return;
    setSavingId(id);
    setBanner(null);
    try {
      const res = await adminApi.updateSlide(id, draft);
      setSlides((prev) => prev.map((s) => (s._id === id ? res.slide : s)));
      setBanner({ type: 'success', message: res.message || 'Slide saved.' });
    } catch (err) {
      const detail = err.errors?.length ? ` (${err.errors.map((x) => x.message).join(' ')})` : '';
      setBanner({ type: 'error', message: `${err.message || t('common.errorGeneric')}${detail}` });
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleVisibility = async (slide) => {
    const draft = drafts[slide._id];
    if (!draft) return;
    const nextVisible = !draft.isVisible;
    updateDraft(slide._id, { isVisible: nextVisible });
    setSavingId(slide._id);
    try {
      const res = await adminApi.updateSlide(slide._id, { ...draft, isVisible: nextVisible });
      setSlides((prev) => prev.map((s) => (s._id === slide._id ? res.slide : s)));
      setBanner({ type: 'success', message: res.message || 'Updated.' });
    } catch (err) {
      updateDraft(slide._id, { isVisible: !nextVisible });
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setSavingId(null);
    }
  };

  const persistOrder = async (reordered) => {
    const previous = slides;
    setSlides(reordered);
    try {
      const res = await adminApi.reorderSlides(reordered.map((s) => s._id));
      setSlides(res.items || reordered);
      setBanner({ type: 'success', message: res.message || 'Order saved.' });
    } catch (err) {
      setSlides(previous);
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    }
  };

  const moveSlide = (fromIndex, toIndex) => {
    if (toIndex < 0 || toIndex >= slides.length || fromIndex === toIndex) return;
    const copy = [...slides];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    persistOrder(copy);
  };

  const handleDrop = (targetIndex) => {
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    const from = dragIndex;
    setDragIndex(null);
    moveSlide(from, targetIndex);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteSlide(deleteTarget._id);
      setBanner({ type: 'success', message: res.message || 'Slide deleted.' });
      setDeleteTarget(null);
      setSlides((prev) => prev.filter((s) => s._id !== deleteTarget._id));
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.carousel')}</h2>
        <p className="text-sm text-slate-600 mt-1">{t('admin.dragHint')}</p>
      </div>

      <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

      {/* Upload Box */}
      <div className="rounded-xl border-2 border-dashed border-gov-indigo/30 bg-white p-6 text-center">
        <Upload className="mx-auto h-8 w-8 text-gov-indigo" aria-hidden="true" />
        <p className="mt-2 text-sm text-slate-700">{t('admin.uploadHint')}</p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          multiple
          onChange={handleUpload}
          disabled={uploading}
          className="hidden"
          id="carousel-upload-input"
        />
        <label
          htmlFor="carousel-upload-input"
          className={`mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md bg-gov-indigo px-5 py-2.5 text-sm font-semibold text-white hover:bg-gov-indigoLight ${
            uploading ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          {uploading ? t('admin.uploading') : t('admin.uploadImages')}
        </label>
      </div>

      {/* Slide List */}
      {loading ? (
        <div className="rounded-xl border border-gov-border bg-white p-8 text-center text-sm text-slate-600">
          {t('common.loading')}
        </div>
      ) : slides.length === 0 ? (
        <div className="rounded-xl border border-gov-border bg-white p-10 text-center text-sm text-slate-600">
          {t('admin.noSlides')}
        </div>
      ) : (
        <div className="space-y-4">
          {slides.map((slide, index) => {
            const draft = drafts[slide._id] || {
              altText: { mr: '', en: '' },
              caption: { mr: '', en: '' },
              linkUrl: '',
              isVisible: true,
            };
            const isSaving = savingId === slide._id;

            return (
              <div
                key={slide._id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(index)}
                onDragEnd={() => setDragIndex(null)}
                className={`rounded-xl border bg-white p-4 shadow-sm transition ${
                  dragIndex === index
                    ? 'border-gov-saffron opacity-75'
                    : 'border-gov-border'
                } ${!draft.isVisible ? 'bg-slate-50' : ''}`}
              >
                <div className="flex flex-col gap-4 lg:flex-row">
                  {/* Drag handle + preview */}
                  <div className="flex items-start gap-3 lg:w-64 shrink-0">
                    <div
                      className="flex flex-col items-center gap-1 pt-1 text-slate-400"
                      aria-hidden="true"
                    >
                      <GripVertical className="h-5 w-5 cursor-grab" />
                      <span className="text-xs font-semibold text-slate-500">#{index + 1}</span>
                    </div>
                    <div className="flex-1 space-y-2">
                      <img
                        src={slide.image?.url}
                        alt={draft.altText?.mr || 'Slide'}
                        className="aspect-[16/9] w-full rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveSlide(index, index - 1)}
                          aria-label={t('admin.moveUp')}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded border border-gov-border py-1 text-xs text-slate-700 hover:bg-gov-surface disabled:opacity-40"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('admin.moveUp')}
                        </button>
                        <button
                          type="button"
                          disabled={index === slides.length - 1}
                          onClick={() => moveSlide(index, index + 1)}
                          aria-label={t('admin.moveDown')}
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded border border-gov-border py-1 text-xs text-slate-700 hover:bg-gov-surface disabled:opacity-40"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('admin.moveDown')}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Editable fields */}
                  <div className="flex-1 space-y-3">
                    <LocalizedInput
                      label={t('admin.altText')}
                      name={`alt-${slide._id}`}
                      value={draft.altText}
                      onChange={(altText) => updateDraft(slide._id, { altText })}
                      maxLength={200}
                      required
                    />
                    <LocalizedInput
                      label={t('admin.caption')}
                      name={`caption-${slide._id}`}
                      value={draft.caption}
                      onChange={(caption) => updateDraft(slide._id, { caption })}
                      maxLength={300}
                      required={false}
                    />
                    <div>
                      <label
                        htmlFor={`link-${slide._id}`}
                        className="block text-sm font-medium text-slate-800 mb-1"
                      >
                        {t('admin.linkUrl')}
                      </label>
                      <input
                        id={`link-${slide._id}`}
                        type="text"
                        value={draft.linkUrl}
                        onChange={(e) => updateDraft(slide._id, { linkUrl: e.target.value })}
                        placeholder={t('admin.linkPlaceholder')}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleToggleVisibility(slide)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          draft.isVisible
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        }`}
                      >
                        {draft.isVisible ? (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {draft.isVisible ? t('admin.visible') : t('admin.hidden')}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(slide)}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {t('common.delete')}
                        </button>
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => handleSaveSlide(slide._id)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-gov-green px-4 py-1.5 text-xs font-semibold text-white hover:bg-gov-greenDark disabled:opacity-60"
                        >
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                          {isSaving ? t('common.saving') : t('admin.saveSlide')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('admin.deleteSlideTitle')}
        message={t('admin.deleteSlideConfirm')}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
