import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  ExternalLink,
  FileText,
  Landmark,
  Languages,
  Map as MapIcon,
  Menu,
  Scale,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { setAppLanguage } from '../../locales/i18n';

export const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [clickOpen, setClickOpen] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const dropdownOpen = clickOpen || hoverOpen;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = i18n.language === 'ta' ? 'ta' : 'en';

  useEffect(() => {
    setClickOpen(false);
    setHoverOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setClickOpen(false);
        setHoverOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setClickOpen(false);
        setHoverOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const businessLinks = [
    { to: '/services/real-estate', label: t('nav.realEstateServices'), icon: Building2 },
    { to: '/services/layout-development', label: t('nav.layoutDevelopment'), icon: MapIcon },
    { to: '/services/documentation#legal-verification', label: t('nav.legalVerification'), icon: Scale },
    { to: '/services/documentation#patta-transfer', label: t('nav.pattaTransfer'), icon: Landmark },
    { to: '/services/documentation#documentation', label: t('nav.propertyDocumentation'), icon: FileText },
  ];

  const governmentLinks = [
    {
      href: 'https://eservices.tn.gov.in/eservicesnew/index.html',
      label: t('nav.viewPatta'),
      tamil: 'பட்டா / சிட்டா',
    },
    {
      href: 'https://eservices.tn.gov.in/eservicesnew/index.html',
      label: t('nav.viewFmb'),
      tamil: 'நில அளவை வரைபடம்',
    },
    {
      href: 'https://tnreginet.gov.in/portal/',
      label: t('nav.viewEc'),
      tamil: 'வில்லங்கச் சான்றிதழ்',
    },
  ];

  const toggleLanguage = () => {
    setAppLanguage(currentLang === 'en' ? 'ta' : 'en');
  };

  return (
    <header className="sticky top-0 z-40 bg-platinum/95 backdrop-blur-md border-b border-borderline">
      <div className="container-vv h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" aria-label="V.V Real Estate Home" className="min-w-0 shrink">
          <BrandLogo variant="dark" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-charcoal underline decoration-lime-electric decoration-2 underline-offset-8' : 'text-bodytext hover:text-charcoal'
              }`
            }
          >
            {t('nav.home')}
          </NavLink>

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setHoverOpen(true)}
            onMouseLeave={() => setHoverOpen(false)}
          >
            <button
              type="button"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              onClick={() => setClickOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors py-2 ${
                location.pathname.startsWith('/services')
                  ? 'text-charcoal underline decoration-lime-electric decoration-2 underline-offset-8'
                  : 'text-bodytext hover:text-charcoal'
              }`}
            >
              {t('nav.services')}
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full pt-2 w-[560px] max-w-[92vw]">
                <div className="bg-white rounded-card border border-borderline shadow-xl p-5 grid grid-cols-2 gap-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-mutedtext mb-3 px-2">
                      {t('nav.businessServices')}
                    </p>
                    <ul className="space-y-1">
                      {businessLinks.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.to}>
                            <Link
                              to={item.to}
                              className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium text-charcoal hover:bg-lime-light transition-colors"
                            >
                              <Icon className="w-4 h-4 text-charcoal shrink-0" />
                              <span>{item.label}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="bg-platinum rounded-2xl p-3.5 border border-borderline">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal">
                        {t('nav.governmentServices')}
                      </p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-charcoal text-white">
                        {t('nav.externalHint')}
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {governmentLinks.map((item) => (
                        <li key={item.label}>
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start justify-between gap-2 px-2.5 py-2 rounded-xl text-sm font-medium text-charcoal hover:bg-white transition-colors"
                          >
                            <div>
                              <span className="block">{item.label}</span>
                              <span className="block text-[11px] text-mutedtext">{item.tamil}</span>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-mutedtext mt-1 shrink-0" />
                          </a>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/services/land-records"
                      className="mt-3 block text-xs font-semibold text-charcoal underline underline-offset-4 px-2 hover:text-bodytext"
                    >
                      {t('home.govTitle')} →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-charcoal underline decoration-lime-electric decoration-2 underline-offset-8' : 'text-bodytext hover:text-charcoal'
              }`
            }
          >
            {t('nav.about')}
          </NavLink>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `text-sm font-semibold transition-colors ${
                isActive ? 'text-charcoal underline decoration-lime-electric decoration-2 underline-offset-8' : 'text-bodytext hover:text-charcoal'
              }`
            }
          >
            {t('nav.contact')}
          </NavLink>

          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Switch language between English and Tamil"
            className="inline-flex items-center gap-1.5 rounded-full border border-borderline bg-white px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-charcoal transition-colors"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{currentLang === 'en' ? 'English / தமிழ்' : 'தமிழ் / English'}</span>
          </button>

          <Link to="/services/real-estate" className="btn-lime !py-2.5 !px-5 !text-sm group">
            <span>{t('nav.enquiry')}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </nav>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label="Switch language"
            className="inline-flex items-center gap-1 rounded-full border border-borderline bg-white px-3 py-2 text-xs font-semibold text-charcoal"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{currentLang === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            className="p-2.5 rounded-full bg-charcoal text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-white border-t border-borderline max-h-[calc(100vh-5rem)] overflow-y-auto"
        >
          <nav className="container-vv py-5 space-y-3" aria-label="Mobile Navigation">
            <Link to="/" className="block px-3 py-2.5 rounded-xl font-semibold text-charcoal hover:bg-platinum">
              {t('nav.home')}
            </Link>

            <div className="rounded-2xl border border-borderline p-3 bg-platinum/60">
              <button
                type="button"
                onClick={() => setMobileServicesOpen((v) => !v)}
                className="w-full flex items-center justify-between font-semibold text-charcoal px-1 py-1"
              >
                <span>{t('nav.services')}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`} />
              </button>
              {mobileServicesOpen && (
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-mutedtext px-1 mb-1">
                      {t('nav.businessServices')}
                    </p>
                    <div className="space-y-1">
                      {businessLinks.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="block px-2.5 py-2 rounded-lg text-sm font-medium text-charcoal hover:bg-white"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-borderline">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-mutedtext px-1 mb-1">
                      {t('nav.governmentServices')} ({t('nav.externalHint')})
                    </p>
                    <div className="space-y-1">
                      {governmentLinks.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium text-charcoal hover:bg-white"
                        >
                          <span>{item.label}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-mutedtext" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link to="/about" className="block px-3 py-2.5 rounded-xl font-semibold text-charcoal hover:bg-platinum">
              {t('nav.about')}
            </Link>
            <Link to="/contact" className="block px-3 py-2.5 rounded-xl font-semibold text-charcoal hover:bg-platinum">
              {t('nav.contact')}
            </Link>

            <Link to="/services/real-estate" className="btn-lime w-full justify-center mt-2">
              <span>{t('nav.enquiry')}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
