import { useEffect, useState } from 'react';
import { publicApi } from '../../api/publicApi.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useSiteContent } from '../../context/SiteContentContext.jsx';
import HeroCarousel from '../../components/home/HeroCarousel.jsx';
import LatestUpdatesStrip from '../../components/home/LatestUpdatesStrip.jsx';
import OfficeBearersSection from '../../components/home/OfficeBearersSection.jsx';
import AboutFiguresSection from '../../components/home/AboutFiguresSection.jsx';
import NoticesTabs from '../../components/home/NoticesTabs.jsx';
import HelplinesLinks from '../../components/home/HelplinesLinks.jsx';
import GalleryPreview from '../../components/home/GalleryPreview.jsx';

export default function HomePage() {
  const { t } = useLanguage();
  const { siteContent, setSiteContent } = useSiteContent();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    publicApi
      .getHome()
      .then((res) => {
        if (!active) return;
        setData(res);
        if (res.siteContent) setSiteContent(res.siteContent);
      })
      .catch(() => {
        if (active) setError(t('common.errorGeneric'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setSiteContent, t]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-600">
        {t('common.loading')}
      </div>
    );
  }

  const resolvedSiteContent = data?.siteContent || siteContent;

  return (
    <div>
      {error && (
        <div className="max-w-7xl mx-auto px-4 pt-4">
          <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            {error}
          </div>
        </div>
      )}

      {/* 4. Carousel */}
      <HeroCarousel slides={data?.carousel || []} />

      {/* 5. Latest Updates Strip */}
      <LatestUpdatesStrip notices={data?.latestNotices || []} />

      {/* 6. Office Bearers */}
      <OfficeBearersSection members={data?.officeBearers || []} />

      {/* 7. About the village + Key Figures */}
      <AboutFiguresSection siteContent={resolvedSiteContent} />

      {/* 8. Notices in tabs (General, Tenders, Recruitment) */}
      <NoticesTabs noticesByCategory={data?.noticesByCategory || {}} />

      {/* 9. Helpline numbers and important links */}
      <HelplinesLinks siteContent={resolvedSiteContent} />

      {/* 10. Photo gallery preview */}
      <GalleryPreview photos={data?.galleryPreview || []} />
    </div>
  );
}
