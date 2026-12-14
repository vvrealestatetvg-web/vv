import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useBusinessInfo } from '../../hooks/useBusinessInfo';

export const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { info } = useBusinessInfo();
  const currentYear = new Date().getFullYear();
  const isTa = i18n.language === 'ta';

  return (
    <footer className="bg-charcoal text-white border-t border-white/10">
      <div className="container-vv py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-white/75 max-w-md leading-relaxed">
              {t('home.introBody')}
            </p>
            <div className="pt-1">
              <p className="text-sm font-semibold text-lime-electric">{info.taglineEn}</p>
              <p className="text-sm text-white/80 mt-0.5">{info.taglineTa}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/50 mb-4">
              {t('footer.quickLinks')}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/" className="hover:text-lime-electric transition-colors">{t('nav.home')}</Link></li>
              <li><Link to="/services" className="hover:text-lime-electric transition-colors">{t('nav.services')}</Link></li>
              <li><Link to="/about" className="hover:text-lime-electric transition-colors">{t('nav.about')}</Link></li>
              <li><Link to="/contact" className="hover:text-lime-electric transition-colors">{t('nav.contact')}</Link></li>
              <li><Link to="/privacy" className="hover:text-lime-electric transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link to="/terms" className="hover:text-lime-electric transition-colors">{t('footer.terms')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/50 mb-4">
              {t('footer.businessServices')}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/services/real-estate" className="hover:text-lime-electric transition-colors">{t('nav.realEstateServices')}</Link></li>
              <li><Link to="/services/layout-development" className="hover:text-lime-electric transition-colors">{t('nav.layoutDevelopment')}</Link></li>
              <li><Link to="/services/documentation#legal-verification" className="hover:text-lime-electric transition-colors">{t('nav.legalVerification')}</Link></li>
              <li><Link to="/services/documentation#patta-transfer" className="hover:text-lime-electric transition-colors">{t('nav.pattaTransfer')}</Link></li>
              <li><Link to="/services/documentation#documentation" className="hover:text-lime-electric transition-colors">{t('nav.propertyDocumentation')}</Link></li>
            </ul>

            <h3 className="text-sm font-bold uppercase tracking-wider text-white/50 mt-6 mb-3">
              {t('footer.govPortals')}
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <a
                  href="https://eservices.tn.gov.in/eservicesnew/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-lime-electric transition-colors"
                >
                  <span>{t('nav.viewPatta')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://eservices.tn.gov.in/eservicesnew/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-lime-electric transition-colors"
                >
                  <span>{t('nav.viewFmb')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://tnreginet.gov.in/portal/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-lime-electric transition-colors"
                >
                  <span>{t('nav.viewEc')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/50 mb-4">
              {t('footer.contactInfo')}
            </h3>
            <div className="space-y-3 text-sm text-white/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-lime-electric shrink-0 mt-1" />
                <span>{isTa ? info.officeAddressTamil : info.officeAddress}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-lime-electric shrink-0" />
                <a href={`tel:${info.contactNumber.replace(/\s+/g, '')}`} className="hover:text-lime-electric">
                  {info.contactNumber}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-lime-electric shrink-0 mt-1" />
                <div>
                  <p>{t('brand.hoursMonSat')}</p>
                  <p>{t('brand.hoursSun')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>{t('footer.rights', { year: currentYear })}</p>
          <p>{t('home.govDisclaimer')}</p>
        </div>
      </div>
    </footer>
  );
};
