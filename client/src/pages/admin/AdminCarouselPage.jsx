import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Upload,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Monitor,
  Smartphone,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import CarouselCaptionOverlay from '../../components/home/CarouselCaptionOverlay.jsx';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_CAPTION_LEN = 200;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function slideToDraft(slide) {
  return {
    altTextMr: slide.altTextMr ?? slide.altText?.mr ?? '',
    altTextEn: slide.altTextEn ?? slide.altText?.en ?? '',
    captionMr: slide.captionMr ?? slide.caption?.mr ?? '',
    captionEn: slide.captionEn ?? slide.caption?.en ?? '',
    linkUrl: slide.linkUrl || '',
    isVisible: Boolean(slide.isVisible),
  };
}

function SlideLivePreview({ imageUrl, altText, captionMr, captionEn, t, defaultLang }) {
  const [previewLang, setPreviewLang] = useState(defaultLang === 'en' ? 'en' : 'mr');
  const [viewport, setViewport] = useState('desktop');

  const trimmedMr = (captionMr || '').trim();
  const trimmedEn = (captionEn || '').trim();
  const effectiveCaption = previewLang === 'en' && trimmedEn ? trimmedEn : trimmedMr || trimmedEn;
  const showingFallback = previewLang === 'en' && !trimmedEn && Boolean(trimmedMr);

  return (
    <div className="rounded-lg border border-gov-border bg-gov-surface p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-gov-indigo">{t('admin.livePreview')}</span>
        <div className="flex flex-wrap items-center gap-2">
          {/* Language toggle */}
          <div className="inline-flex rounded-md border border-gov-border bg-white overflow-hidden text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setPreviewLang('mr')}
              className={`px-2.5 py-1 transition ${
                previewLang === 'mr' ? 'bg-gov-indigo text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang('en')}
              className={`px-2.5 py-1 border-l border-gov-border transition ${
                previewLang === 'en' ? 'bg-gov-indigo text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              English
            </button>
          </div>

          {/* Viewport toggle */}
          <div className="inline-flex rounded-md border border-gov-border bg-white overflow-hidden text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 transition ${
                viewport === 'desktop' ? 'bg-gov-indigo text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              {t('admin.previewDesktop')}
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 border-l border-gov-border transition ${
                viewport === 'mobile' ? 'bg-gov-indigo text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              {t('admin.previewMobile')}
            </button>
          </div>
        </div>
      </div>

      {/* Exact visual match of the homepage carousel (contain + white background) */}
      <div className="flex justify-center bg-slate-200/70 rounded-md p-2 overflow-hidden">
        <div
          className={`relative w-full overflow-hidden rounded border border-gov-border shadow-sm flex items-center justify-center ${
            viewport === 'mobile'
              ? 'max-w-[360px] h-[220px] carousel-preview-mobile'
              : 'h-[240px] sm:h-[260px] carousel-preview-desktop'
          }`}
          style={{ backgroundColor: 'var(--carousel-bg)' }}
        >
          <img
            src={imageUrl}
            alt={altText || 'Preview'}
            className="carousel-image"
          />
          <CarouselCaptionOverlay
            captionText={effectiveCaption}
            animateKey={`${previewLang}-${viewport}`}
          />
        </div>
      </div>

      {showingFallback && (
        <p className="text-[11px] text-amber-800">{t('admin.previewFallbackNote')}</p>
      )}
    </div>
  );
}

export default function AdminCarouselPage() {
  const { t, lang } = useLanguage();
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
      nextDrafts[s._id] = slideToDraft(s);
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
      updateDraft(id, slideToDraft(res.slide));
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
        <p className="mt-1 text-xs text-slate-500">{t('admin.uploadContainHint')}</p>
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
        <div className="space-y-5">
          {slides.map((slide, index) => {
            const draft = drafts[slide._id] || slideToDraft(slide);
            const isSaving = savingId === slide._id;
            const savedCaption = (
              (lang === 'en' && (slide.captionEn || slide.caption?.en)) ||
              slide.captionMr ||
              slide.caption?.mr ||
              slide.captionEn ||
              slide.caption?.en ||
              ''
            ).trim();
            const mrLen = (draft.captionMr || '').length;
            const enLen = (draft.captionEn || '').length;

            return (
              <div
                key={slide._id}
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(index)}
                onDragEnd={() => setDragIndex(null)}
                className={`rounded-xl border bg-white p-4 sm:p-5 shadow-sm transition space-y-4 ${
                  dragIndex === index ? 'border-gov-saffron opacity-75' : 'border-gov-border'
                } ${!draft.isVisible ? 'bg-slate-50' : ''}`}
              >
                {/* Slide Summary Header with uncropped thumbnail */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GripVertical className="h-5 w-5 shrink-0 cursor-grab text-slate-400" aria-hidden="true" />
                    <span className="text-sm font-bold text-gov-indigo shrink-0">#{index + 1}</span>
                    <div
                      className="h-12 w-20 shrink-0 rounded border border-gov-border overflow-hidden flex items-center justify-center"
                      style={{ backgroundColor: 'var(--carousel-bg)' }}
                    >
                      <img
                        src={slide.image?.url}
                        alt={draft.altTextMr || 'Slide thumbnail'}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    {savedCaption ? (
                      <>
                        <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800">
                          {t('admin.hasCaption')}
                        </span>
                        <span className="truncate text-xs text-slate-600 max-w-md" title={savedCaption}>
                          “{savedCaption}”
                        </span>
                      </>
                    ) : (
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {t('admin.noCaption')}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveSlide(index, index - 1)}
                      aria-label={t('admin.moveUp')}
                      className="inline-flex items-center gap-1 rounded border border-gov-border px-2 py-1 text-xs text-slate-700 hover:bg-gov-surface disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{t('admin.moveUp')}</span>
                    </button>
                    <button
                      type="button"
                      disabled={index === slides.length - 1}
                      onClick={() => moveSlide(index, index + 1)}
                      aria-label={t('admin.moveDown')}
                      className="inline-flex items-center gap-1 rounded border border-gov-border px-2 py-1 text-xs text-slate-700 hover:bg-gov-surface disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{t('admin.moveDown')}</span>
                    </button>
                  </div>
                </div>

                {/* Live Preview */}
                <SlideLivePreview
                  imageUrl={slide.image?.url}
                  altText={draft.altTextMr}
                  captionMr={draft.captionMr}
                  captionEn={draft.captionEn}
                  t={t}
                  defaultLang={lang}
                />

                {/* Editable fields */}
                <div className="space-y-4">
                  {/* Alt Text (separate from caption) */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`alt-mr-${slide._id}`}
                        className="block text-xs font-semibold text-gov-indigo mb-1"
                      >
                        {t('admin.altTextMr')} *
                      </label>
                      <input
                        id={`alt-mr-${slide._id}`}
                        type="text"
                        required
                        maxLength={200}
                        value={draft.altTextMr}
                        onChange={(e) => updateDraft(slide._id, { altTextMr: e.target.value })}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`alt-en-${slide._id}`}
                        className="block text-xs font-medium text-slate-600 mb-1"
                      >
                        {t('admin.altTextEn')}
                      </label>
                      <input
                        id={`alt-en-${slide._id}`}
                        type="text"
                        maxLength={200}
                        value={draft.altTextEn}
                        onChange={(e) => updateDraft(slide._id, { altTextEn: e.target.value })}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
                      />
                    </div>
                  </div>

                  {/* Floating Caption textareas with live 200-char counters */}
                  <div className="space-y-2">
                    <p className="text-xs text-slate-600">{t('admin.captionHint')}</p>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor={`cap-mr-${slide._id}`}
                            className="text-xs font-semibold text-gov-indigo"
                          >
                            {t('admin.captionMr')}
                          </label>
                          <span
                            className={`text-[11px] font-medium ${
                              mrLen >= MAX_CAPTION_LEN
                                ? 'text-red-700'
                                : mrLen >= 170
                                ? 'text-amber-700'
                                : 'text-slate-500'
                            }`}
                          >
                            {mrLen} / {MAX_CAPTION_LEN}
                          </span>
                        </div>
                        <textarea
                          id={`cap-mr-${slide._id}`}
                          rows={3}
                          maxLength={MAX_CAPTION_LEN}
                          value={draft.captionMr}
                          onChange={(e) => updateDraft(slide._id, { captionMr: e.target.value })}
                          placeholder={t('admin.captionPlaceholderMr')}
                          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor={`cap-en-${slide._id}`}
                            className="text-xs font-medium text-slate-700"
                          >
                            {t('admin.captionEn')}
                          </label>
                          <span
                            className={`text-[11px] font-medium ${
                              enLen >= MAX_CAPTION_LEN
                                ? 'text-red-700'
                                : enLen >= 170
                                ? 'text-amber-700'
                                : 'text-slate-500'
                            }`}
                          >
                            {enLen} / {MAX_CAPTION_LEN}
                          </span>
                        </div>
                        <textarea
                          id={`cap-en-${slide._id}`}
                          rows={3}
                          maxLength={MAX_CAPTION_LEN}
                          value={draft.captionEn}
                          onChange={(e) => updateDraft(slide._id, { captionEn: e.target.value })}
                          placeholder={t('admin.captionPlaceholderEn')}
                          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Link URL */}
                  <div>
                    <label
                      htmlFor={`link-${slide._id}`}
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {t('admin.linkUrl')}
                    </label>
                    <input
                      id={`link-${slide._id}`}
                      type="text"
                      value={draft.linkUrl}
                      onChange={(e) => updateDraft(slide._id, { linkUrl: e.target.value })}
                      placeholder={t('admin.linkPlaceholder')}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-gov-indigo focus:ring-1 focus:ring-gov-indigo"
                    />
                  </div>

                  {/* Footer actions */}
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
