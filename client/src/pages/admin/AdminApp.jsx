import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import AdminLoginPage from './AdminLoginPage.jsx';
import AdminForgotPasswordPage from './AdminForgotPasswordPage.jsx';
import AdminOverviewPage from './AdminOverviewPage.jsx';
import AdminNoticesPage from './AdminNoticesPage.jsx';
import AdminNoticeFormPage from './AdminNoticeFormPage.jsx';
import AdminCarouselPage from './AdminCarouselPage.jsx';
import AdminGalleryPage from './AdminGalleryPage.jsx';
import AdminMembersPage from './AdminMembersPage.jsx';
import AdminSiteContentPage from './AdminSiteContentPage.jsx';
import AdminMessagesPage from './AdminMessagesPage.jsx';
import AdminPasswordPage from './AdminPasswordPage.jsx';

function RequireAuth() {
  const { isAuthenticated, admin, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gov-surface text-gov-indigo font-medium">
        {t('common.loading')}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (admin?.mustChangePassword) {
    return <Navigate to="/admin/force-password-change" replace />;
  }

  return <AdminLayout />;
}

function RequireForcePasswordChange() {
  const { isAuthenticated, admin, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gov-surface text-gov-indigo font-medium">
        {t('common.loading')}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!admin?.mustChangePassword) {
    return <Navigate to="/admin" replace />;
  }

  return <AdminPasswordPage forced />;
}

export default function AdminApp() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route path="forgot-password" element={<AdminForgotPasswordPage />} />
        <Route path="force-password-change" element={<RequireForcePasswordChange />} />
        <Route element={<RequireAuth />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="notices" element={<AdminNoticesPage />} />
          <Route path="notices/new" element={<AdminNoticeFormPage />} />
          <Route path="notices/:id/edit" element={<AdminNoticeFormPage />} />
          <Route path="carousel" element={<AdminCarouselPage />} />
          <Route path="gallery" element={<AdminGalleryPage />} />
          <Route path="members" element={<AdminMembersPage />} />
          <Route path="site-content" element={<AdminSiteContentPage />} />
          <Route path="messages" element={<AdminMessagesPage />} />
          <Route path="password" element={<AdminPasswordPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
