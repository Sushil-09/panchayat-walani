import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Images,
  Camera,
  Users,
  Settings,
  Mail,
  KeyRound,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { getEnvVillageName } from '../../utils/site.js';

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const { t, lang, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/admin', end: true, icon: LayoutDashboard, label: t('admin.overview'), enabled: true },
    { to: '/admin/notices', icon: FileText, label: t('admin.notices'), enabled: true },
    { to: '/admin/carousel', icon: Images, label: t('admin.carousel'), enabled: true },
    { to: '/admin/gallery', icon: Camera, label: t('admin.gallery'), enabled: true },
    { to: '/admin/members', icon: Users, label: t('admin.members'), enabled: true },
    { to: '/admin/site-content', icon: Settings, label: t('admin.siteContent'), enabled: true },
    { to: '/admin/messages', icon: Mail, label: t('admin.messages'), enabled: true },
    { to: '/admin/password', icon: KeyRound, label: t('admin.changePassword'), enabled: true },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const renderLinks = () => (
    <nav className="mt-4 flex flex-col gap-1 px-3" aria-label="Admin navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        if (!item.enabled) {
          return (
            <div
              key={item.to}
              className="flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm text-white/45 cursor-not-allowed"
              title={t('admin.comingSoon')}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              <span className="text-[10px] rounded bg-white/10 px-1.5 py-0.5">Ph 4</span>
            </div>
          );
        }
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-gov-saffron text-white shadow-sm'
                  : 'text-white/90 hover:bg-white/10'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-gov-surface text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-gov-indigo text-white shrink-0">
        <div className="border-b border-white/15 px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gov-saffronLight">
            {getEnvVillageName(lang, t('site.panchayatName'))}
          </p>
          <h1 className="mt-0.5 text-lg font-bold">{t('admin.title')}</h1>
        </div>
        <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
        <div className="border-t border-white/15 p-4">
          <p className="truncate text-xs text-white/75">{admin?.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('admin.logout')}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-64 flex-col bg-gov-indigo text-white">
            <div className="flex items-center justify-between border-b border-white/15 px-4 py-4">
              <span className="font-bold">{t('admin.title')}</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label={t('common.close')}
                className="rounded p-1 hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
            <div className="border-t border-white/15 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/20"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t('admin.logout')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gov-border bg-white px-4 py-3 sm:px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('nav.menu')}
              className="rounded-md border border-gov-border p-2 text-gov-indigo hover:bg-gov-surface lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="hidden sm:block text-sm text-slate-600">
              {t('admin.signedInAs')}: <strong className="text-gov-indigo">{admin?.name}</strong>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded-md border border-gov-border px-3 py-1.5 text-xs font-semibold text-gov-indigo hover:bg-gov-surface"
            >
              {t('accessibility.languageToggle')}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md bg-gov-indigo px-3 py-1.5 text-xs font-semibold text-white hover:bg-gov-indigoLight lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {t('admin.logout')}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
