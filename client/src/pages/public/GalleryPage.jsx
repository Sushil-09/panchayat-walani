import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { formatDate } from '../../utils/date.js';
import LazyImage from '../../components/common/LazyImage.jsx';

export default function GalleryPage() {
  const { t, lang, pickLocalized } = useLanguage();

  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi
      .listAlbums()
      .then((res) => setAlbums(res.items || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % photos.length);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, photos.length]);

  const openAlbum = async (album) => {
    setLoading(true);
    try {
      const res = await publicApi.getAlbum(album._id);
      setSelectedAlbum(res.album);
      setPhotos(res.photos || []);
    } finally {
      setLoading(false);
    }
  };

  if (selectedAlbum) {
    const currentPhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center gap-3 border-b-2 border-gov-indigo pb-3">
          <button
            type="button"
            onClick={() => {
              setSelectedAlbum(null);
              setLightboxIdx(null);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-gov-border bg-white px-3 py-1.5 text-sm font-medium text-gov-indigo hover:bg-gov-surface"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('pages.backToAlbums')}
          </button>
          <h2 className="text-2xl font-bold text-gov-indigo">{pickLocalized(selectedAlbum.title)}</h2>
        </div>

        {pickLocalized(selectedAlbum.description) && (
          <p className="text-sm sm:text-base text-slate-700">{pickLocalized(selectedAlbum.description)}</p>
        )}

        {photos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gov-border bg-gov-surface p-8 text-center text-sm text-slate-600 hc-surface">
            {t('home.noPhotos')}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo, idx) => (
              <button
                key={photo._id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group overflow-hidden rounded-lg border border-gov-border bg-slate-100 text-left focus:ring-2 focus:ring-gov-saffron"
              >
                <LazyImage
                  src={photo.image?.url}
                  alt={pickLocalized(photo.altText) || pickLocalized(photo.caption) || pickLocalized(selectedAlbum.title)}
                  width={500}
                  className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                />
                {pickLocalized(photo.caption) && (
                  <p className="bg-white px-2.5 py-2 text-xs text-slate-700 truncate">
                    {pickLocalized(photo.caption)}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Accessible Lightbox */}
        {currentPhoto && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label={t('common.close')}
              className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i - 1 + photos.length) % photos.length);
                  }}
                  aria-label={t('home.prevSlide')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i + 1) % photos.length);
                  }}
                  aria-label={t('home.nextSlide')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-2 text-white hover:bg-white/30"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </>
            )}

            <div className="max-w-4xl w-full text-center space-y-3" onClick={(e) => e.stopPropagation()}>
              <LazyImage
                src={currentPhoto.image?.url}
                alt={pickLocalized(currentPhoto.altText) || pickLocalized(currentPhoto.caption) || ''}
                width={1200}
                eager
                className="mx-auto max-h-[78vh] w-auto rounded-lg object-contain"
              />
              {pickLocalized(currentPhoto.caption) && (
                <p className="text-sm text-white/90">{pickLocalized(currentPhoto.caption)}</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b-2 border-gov-indigo pb-3">
        <h2 className="text-2xl sm:text-3xl font-bold text-gov-indigo">{t('nav.gallery')}</h2>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-slate-600">{t('common.loading')}</p>
      ) : albums.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gov-border bg-gov-surface p-8 text-center text-sm text-slate-600 hc-surface">
          {t('pages.noAlbums')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((album) => (
            <button
              key={album._id}
              type="button"
              onClick={() => openAlbum(album)}
              className="group overflow-hidden rounded-xl border border-gov-border bg-white text-left shadow-sm hover:shadow-md transition hc-surface"
            >
              <div className="relative aspect-[16/10] bg-gov-surface flex items-center justify-center overflow-hidden">
                {album.coverImage?.url ? (
                  <LazyImage
                    src={album.coverImage.url}
                    alt={pickLocalized(album.title)}
                    width={600}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Images className="h-10 w-10 text-gov-indigo/30" aria-hidden="true" />
                )}
                <span className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-0.5 text-xs text-white">
                  {album.photoCount || 0} {t('pages.photosCount')}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gov-indigo">{pickLocalized(album.title)}</h3>
                {album.eventDate && (
                  <p className="text-xs text-slate-500 mt-1">{formatDate(album.eventDate, lang)}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
