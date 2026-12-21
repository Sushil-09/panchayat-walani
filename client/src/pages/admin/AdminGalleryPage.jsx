import { useCallback, useEffect, useState } from 'react';
import { FolderPlus, ArrowLeft, Upload, Trash2, Pencil, Save, Images } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate, toInputDate } from '../../utils/date.js';
import LocalizedInput from '../../components/admin/LocalizedInput.jsx';
import StatusBanner from '../../components/common/StatusBanner.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const emptyAlbumForm = {
  title: { mr: '', en: '' },
  description: { mr: '', en: '' },
  eventDate: '',
  isPublished: true,
  order: 0,
};

export default function AdminGalleryPage() {
  const { t, lang, pickLocalized } = useLanguage();

  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [photoDrafts, setPhotoDrafts] = useState({});

  const [showForm, setShowForm] = useState(false);
  const [editingAlbumId, setEditingAlbumId] = useState(null);
  const [albumForm, setAlbumForm] = useState(emptyAlbumForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listAlbums();
      setAlbums(res.items || []);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadAlbums();
  }, [loadAlbums]);

  const openAlbum = async (album) => {
    setBanner(null);
    setLoading(true);
    try {
      const res = await adminApi.listAlbumPhotos(album._id);
      setSelectedAlbum(res.album);
      const list = res.photos || [];
      setPhotos(list);
      const drafts = {};
      for (const p of list) {
        drafts[p._id] = {
          caption: p.caption || { mr: '', en: '' },
          altText: p.altText || { mr: '', en: '' },
        };
      }
      setPhotoDrafts(drafts);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAlbum = async (e) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      const payload = { ...albumForm, eventDate: albumForm.eventDate || null };
      const res = editingAlbumId
        ? await adminApi.updateAlbum(editingAlbumId, payload)
        : await adminApi.createAlbum(payload);
      setBanner({ type: 'success', message: res.message || 'Saved.' });
      setShowForm(false);
      setEditingAlbumId(null);
      setAlbumForm(emptyAlbumForm);
      await loadAlbums();
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhotos = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !selectedAlbum) return;
    setUploading(true);
    setBanner(null);
    try {
      const res = await adminApi.uploadAlbumPhotos(selectedAlbum._id, files);
      setBanner({ type: 'success', message: res.message || 'Photos uploaded.' });
      await openAlbum(selectedAlbum);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSavePhoto = async (photoId) => {
    const draft = photoDrafts[photoId];
    if (!draft) return;
    try {
      const res = await adminApi.updatePhoto(photoId, draft);
      setBanner({ type: 'success', message: res.message || 'Photo updated.' });
      setPhotos((prev) => prev.map((p) => (p._id === photoId ? res.photo : p)));
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      if (confirmState.type === 'album') {
        const res = await adminApi.deleteAlbum(confirmState.id);
        setBanner({ type: 'success', message: res.message || 'Album deleted.' });
        setSelectedAlbum(null);
        await loadAlbums();
      } else {
        const res = await adminApi.deletePhoto(confirmState.id);
        setBanner({ type: 'success', message: res.message || 'Photo deleted.' });
        setPhotos((prev) => prev.filter((p) => p._id !== confirmState.id));
      }
      setConfirmState(null);
    } catch (err) {
      setBanner({ type: 'error', message: err.message || t('common.errorGeneric') });
      setConfirmState(null);
    } finally {
      setDeleting(false);
    }
  };

  // Single Album Photo View
  if (selectedAlbum) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedAlbum(null);
                loadAlbums();
              }}
              className="inline-flex items-center gap-1 rounded-md border border-gov-border bg-white px-3 py-1.5 text-sm font-medium text-gov-indigo hover:bg-gov-surface"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {t('common.back')}
            </button>
            <h2 className="text-xl font-bold text-gov-indigo">
              {pickLocalized(selectedAlbum.title)}
            </h2>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight">
            <Upload className="h-4 w-4" aria-hidden="true" />
            {uploading ? t('admin.uploading') : t('admin.uploadImages')}
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={handleUploadPhotos}
              className="hidden"
            />
          </label>
        </div>

        <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

        {loading ? (
          <div className="rounded-xl border border-gov-border bg-white p-8 text-center text-sm text-slate-600">
            {t('common.loading')}
          </div>
        ) : photos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gov-border bg-white p-10 text-center text-sm text-slate-600">
            {t('home.noPhotos')}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {photos.map((photo) => {
              const draft = photoDrafts[photo._id] || {
                caption: { mr: '', en: '' },
                altText: { mr: '', en: '' },
              };
              return (
                <div
                  key={photo._id}
                  className="rounded-xl border border-gov-border bg-white p-4 shadow-sm space-y-3"
                >
                  <img
                    src={photo.image?.url}
                    alt={draft.altText?.mr || 'Gallery photo'}
                    className="aspect-[16/10] w-full rounded-lg object-cover border border-slate-200"
                  />
                  <LocalizedInput
                    label={t('admin.caption')}
                    name={`photo-cap-${photo._id}`}
                    value={draft.caption}
                    onChange={(caption) =>
                      setPhotoDrafts((prev) => ({
                        ...prev,
                        [photo._id]: { ...prev[photo._id], caption },
                      }))
                    }
                    required={false}
                  />
                  <LocalizedInput
                    label={t('admin.altText')}
                    name={`photo-alt-${photo._id}`}
                    value={draft.altText}
                    onChange={(altText) =>
                      setPhotoDrafts((prev) => ({
                        ...prev,
                        [photo._id]: { ...prev[photo._id], altText },
                      }))
                    }
                    required={false}
                  />
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          type: 'photo',
                          id: photo._id,
                          title: 'Delete photo?',
                          message: 'This photo will be permanently deleted from Cloudinary.',
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common.delete')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSavePhoto(photo._id)}
                      className="inline-flex items-center gap-1 rounded-md bg-gov-green px-3 py-1.5 text-xs font-semibold text-white hover:bg-gov-greenDark"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common.save')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <ConfirmDialog
          open={Boolean(confirmState)}
          title={confirmState?.title || ''}
          message={confirmState?.message || ''}
          loading={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmState(null)}
        />
      </div>
    );
  }

  // Albums List View
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gov-indigo">{t('admin.gallery')}</h2>
        <button
          type="button"
          onClick={() => {
            setEditingAlbumId(null);
            setAlbumForm(emptyAlbumForm);
            setShowForm((prev) => !prev);
          }}
          className="inline-flex items-center gap-2 rounded-md bg-gov-indigo px-4 py-2 text-sm font-semibold text-white hover:bg-gov-indigoLight"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          New Album
        </button>
      </div>

      <StatusBanner status={banner} onDismiss={() => setBanner(null)} />

      {showForm && (
        <form
          onSubmit={handleSaveAlbum}
          className="rounded-xl border border-gov-border bg-white p-5 shadow-sm space-y-4"
        >
          <h3 className="text-base font-semibold text-gov-indigo">
            {editingAlbumId ? 'Edit Album' : 'Create Album'}
          </h3>
          <LocalizedInput
            label="Album Title"
            name="album-title"
            value={albumForm.title}
            onChange={(title) => setAlbumForm({ ...albumForm, title })}
            required
          />
          <LocalizedInput
            label="Description"
            name="album-desc"
            value={albumForm.description}
            onChange={(description) => setAlbumForm({ ...albumForm, description })}
            multiline
            rows={2}
            required={false}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Event Date</label>
              <input
                type="date"
                value={albumForm.eventDate}
                onChange={(e) => setAlbumForm({ ...albumForm, eventDate: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Order</label>
              <input
                type="number"
                min={0}
                value={albumForm.order}
                onChange={(e) => setAlbumForm({ ...albumForm, order: Number(e.target.value) })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 rounded-md border border-gov-border bg-gov-surface px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={albumForm.isPublished}
                onChange={(e) => setAlbumForm({ ...albumForm, isPublished: e.target.checked })}
                className="h-4 w-4 text-gov-indigo"
              />
              <span className="text-sm font-medium">Published</span>
            </label>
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
      ) : albums.length === 0 ? (
        <div className="rounded-xl border border-gov-border bg-white p-10 text-center text-sm text-slate-600">
          {t('pages.noAlbums')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((album) => (
            <div
              key={album._id}
              className="rounded-xl border border-gov-border bg-white overflow-hidden shadow-sm flex flex-col"
            >
              <button
                type="button"
                onClick={() => openAlbum(album)}
                className="relative aspect-[16/10] w-full bg-gov-surface flex items-center justify-center overflow-hidden"
              >
                {album.coverImage?.url ? (
                  <img
                    src={album.coverImage.url}
                    alt={pickLocalized(album.title)}
                    className="h-full w-full object-cover hover:scale-105 transition"
                  />
                ) : (
                  <Images className="h-10 w-10 text-gov-indigo/30" aria-hidden="true" />
                )}
                <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-xs text-white">
                  {album.photoCount || 0} {t('pages.photosCount')}
                </span>
              </button>
              <div className="p-4 flex-1 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-gov-indigo">{pickLocalized(album.title)}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${
                      album.isPublished ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {album.isPublished ? 'Live' : 'Hidden'}
                  </span>
                </div>
                {album.eventDate && (
                  <p className="text-xs text-slate-500">{formatDate(album.eventDate, lang)}</p>
                )}
                <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openAlbum(album)}
                    className="text-xs font-semibold text-gov-indigo hover:underline"
                  >
                    Manage photos →
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAlbumId(album._id);
                        setAlbumForm({
                          title: album.title || { mr: '', en: '' },
                          description: album.description || { mr: '', en: '' },
                          eventDate: toInputDate(album.eventDate),
                          isPublished: Boolean(album.isPublished),
                          order: album.order || 0,
                        });
                        setShowForm(true);
                      }}
                      className="rounded border border-gov-border p-1.5 text-gov-indigo hover:bg-gov-surface"
                      aria-label={t('common.edit')}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmState({
                          type: 'album',
                          id: album._id,
                          title: 'Delete this album?',
                          message: 'All photos inside this album will also be permanently deleted.',
                        })
                      }
                      className="rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                      aria-label={t('common.delete')}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
