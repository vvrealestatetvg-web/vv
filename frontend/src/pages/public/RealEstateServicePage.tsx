import React from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';
import { ConsultationWizard } from '../../features/wizard/ConsultationWizard';

export const RealEstateServicePage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="container-vv py-10 lg:py-16">
      <SeoHead
        title={t('nav.realEstateServices')}
        description="Start your private real estate consultation in Thiruvalangadu, Thiruvallur, Arakkonam, and Chennai surroundings. Choose Buy, Sell, Rent, or Lease and schedule an appointment."
        canonicalPath="/services/real-estate"
      />

      <div className="max-w-4xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-white border border-borderline px-4 py-1.5 text-xs font-semibold text-charcoal mb-4">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span>{t('home.findLabel')}</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold text-charcoal">
          {t('wizard.pageTitle')}
        </h1>
        <p className="text-bodytext mt-3 text-base sm:text-lg">{t('wizard.pageSubtitle')}</p>
      </div>

      <ConsultationWizard />
    </div>
  );
};
