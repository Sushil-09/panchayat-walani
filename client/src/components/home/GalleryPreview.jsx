import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import LazyImage from '../common/LazyImage.jsx';

export default function GalleryPreview({ photos = [] }) {
  const { t, pickLocalized } = useLanguage();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between gap-4 mb-6 border-b-2 border-gov-indigo pb-2">
        <h2 className="text-xl sm:text-2xl font-bold text-gov-indigo">
          {t('home.galleryPreview')}
        </h2>
        <Link
          to="/gallery"
          className="text-sm font-semibold text-gov-indigo hover:text-gov-saffron hover:underline shrink-0"
        >
          {t('common.viewAll')} →
        </Link>
      </div>

      {photos.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gov-border bg-gov-surface p-6 text-center text-sm text-slate-600 hc-surface">
          {t('home.noPhotos')}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {photos.slice(0, 6).map((photo) => {
            const alt =
              pickLocalized(photo.altText) ||
              pickLocalized(photo.caption) ||
              t('home.galleryPreview');
            return (
              <Link
                key={photo._id}
                to="/gallery"
                className="group overflow-hidden rounded-lg border border-gov-border bg-slate-100 aspect-square"
              >
                <LazyImage
                  src={photo.image?.url}
                  alt={alt}
                  width={400}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
