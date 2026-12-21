import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function Navbar() {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);

  const items = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/about', label: t('nav.about') },
    { to: '/members', label: t('nav.members') },
    { to: '/schemes', label: t('nav.schemes') },
    { to: '/notices', label: t('nav.notices') },
    { to: '/services', label: t('nav.services') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const linkClass = ({ isActive }) =>
    `block px-3.5 py-3 text-sm font-medium whitespace-nowrap transition border-b-2 ${
      isActive
        ? 'border-gov-saffronLight bg-gov-indigoDark text-white'
        : 'border-transparent text-white/95 hover:bg-gov-indigoLight'
    }`;

  return (
    <nav className="bg-gov-indigo text-white shadow-md sticky top-0 z-40" aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        {/* Mobile toggle row */}
        <div className="flex items-center justify-between py-2 lg:hidden">
          <span className="text-sm font-semibold">{t('nav.menu')}</span>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={t('nav.menu')}
            className="rounded-md border border-white/30 p-1.5 hover:bg-white/10"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Desktop menu */}
        <ul className="hidden lg:flex lg:flex-wrap lg:items-center">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Mobile dropdown */}
        {menuOpen && (
          <ul className="lg:hidden border-t border-white/15 pb-2">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 text-sm font-medium rounded ${
                      isActive ? 'bg-gov-saffron text-white' : 'text-white/95 hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </nav>
  );
}
