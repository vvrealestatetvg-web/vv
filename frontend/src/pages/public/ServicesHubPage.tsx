import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Building2, FileCheck2, Landmark, Map as MapIcon } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';

export const ServicesHubPage: React.FC = () => {
  const { t } = useTranslation();

  const sections = [
    {
      title: t('nav.realEstateServices'),
      desc: t('home.servicesList.buyingSelling.desc'),
      to: '/services/real-estate',
      icon: Building2,
      highlight: true,
    },
    {
      title: t('nav.layoutDevelopment'),
      desc: t('home.servicesList.layoutDev.desc'),
      to: '/services/layout-development',
      icon: MapIcon,
      highlight: false,
    },
    {
      title: `${t('nav.legalVerification')}, ${t('nav.pattaTransfer')} & ${t('nav.propertyDocumentation')}`,
      desc: t('home.servicesList.documentation.desc'),
      to: '/services/documentation',
      icon: FileCheck2,
      highlight: false,
    },
    {
      title: t('nav.governmentServices'),
      desc: t('home.govDisclaimer'),
      to: '/services/land-records',
      icon: Landmark,
      highlight: false,
    },
  ];

  return (
    <div className="container-vv py-12 lg:py-20">
      <SeoHead
        title={t('nav.services')}
        description="Explore V.V Real Estate business services: property buying & selling, layout development, legal verification, Patta transfer, documentation, and official Tamil Nadu land records portals."
        canonicalPath="/services"
      />

      <div className="max-w-3xl mb-12">
        <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
          {t('home.servicesLabel')}
        </p>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-charcoal">
          {t('home.servicesTitle')}
        </h1>
        <p className="text-bodytext mt-4 text-lg">{t('hero.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`rounded-card border p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-lg ${
                item.highlight
                  ? 'bg-charcoal text-white border-charcoal'
                  : 'bg-white text-charcoal border-borderline hover:border-charcoal/40'
              }`}
            >
              <div>
                <span
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${
                    item.highlight ? 'bg-lime-electric text-charcoal' : 'bg-platinum text-charcoal'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </span>
                <h2 className="font-heading text-2xl font-bold">{item.title}</h2>
                <p className={`mt-3 text-sm leading-relaxed ${item.highlight ? 'text-white/80' : 'text-bodytext'}`}>
                  {item.desc}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-2 mt-8 text-sm font-bold ${
                  item.highlight ? 'text-lime-electric' : 'text-charcoal'
                }`}
              >
                <span>{t('hero.primaryCta')}</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
