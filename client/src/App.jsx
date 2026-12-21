import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useLanguage } from './context/LanguageContext.jsx';
import PublicLayout from './components/layout/PublicLayout.jsx';
import HomePage from './pages/public/HomePage.jsx';
import NoticesPage from './pages/public/NoticesPage.jsx';
import NoticeDetailPage from './pages/public/NoticeDetailPage.jsx';
import AboutPage from './pages/public/AboutPage.jsx';
import MembersPage from './pages/public/MembersPage.jsx';
import SchemesPage from './pages/public/SchemesPage.jsx';
import ServicesPage from './pages/public/ServicesPage.jsx';
import GalleryPage from './pages/public/GalleryPage.jsx';
import ContactPage from './pages/public/ContactPage.jsx';

// Admin subtree is lazy-loaded so public visitors never download admin code.
const AdminApp = lazy(() => import('./pages/admin/AdminApp.jsx'));

function LoadingFallback() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gov-surface text-gov-indigo font-medium">
      {t('common.loading')}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/notices" element={<NoticesPage />} />
        <Route path="/notices/:id" element={<NoticeDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/members" element={<MembersPage />} />
        <Route path="/schemes" element={<SchemesPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<LoadingFallback />}>
            <AdminApp />
          </Suspense>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
