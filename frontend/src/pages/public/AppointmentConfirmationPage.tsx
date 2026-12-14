import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarClock, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';
import { useBusinessInfo } from '../../hooks/useBusinessInfo';
import type { EnquirySubmissionResponse } from '../../types';

export const AppointmentConfirmationPage: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { info } = useBusinessInfo();

  let data = location.state as EnquirySubmissionResponse | null;
  if (!data && typeof window !== 'undefined') {
    const cached = sessionStorage.getItem('vv_last_confirmation');
    if (cached) {
      try {
        data = JSON.parse(cached) as EnquirySubmissionResponse;
      } catch {
        data = null;
      }
    }
  }

  const cleanWa = info.whatsappNumber.replace(/[^0-9]/g, '');
  const manageUrl = data?.managementToken ? `/appointment/manage?token=${encodeURIComponent(data.managementToken)}` : null;

  const waMessage = data
    ? `Hello V.V Real Estate, I have submitted a consultation request.\nEnquiry Ref: ${data.enquiryReferenceId}${
        data.appointmentReferenceId ? `\nAppointment Ref: ${data.appointmentReferenceId}` : ''
      }\nStatus: Pending Confirmation`
    : '';

  return (
    <div className="container-vv py-14 lg:py-20">
      <SeoHead
        title={t('confirmation.title')}
        description="Your V.V Real Estate consultation request is pending confirmation."
      />

      <div className="max-w-2xl mx-auto card-vv p-8 sm:p-10 space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-warning/10 text-warning px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
          <CalendarClock className="w-4 h-4" />
          <span>{t('confirmation.badge')}</span>
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">
            {t('confirmation.title')}
          </h1>
          <p className="text-bodytext">{t('confirmation.subtitle')}</p>
        </div>

        {data ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-platinum p-4 border border-borderline">
                <p className="text-xs font-bold uppercase tracking-wider text-mutedtext">
                  {t('confirmation.enquiryRef')}
                </p>
                <p className="font-heading text-lg font-bold text-charcoal mt-1">{data.enquiryReferenceId}</p>
              </div>
              {data.appointmentReferenceId && (
                <div className="rounded-2xl bg-platinum p-4 border border-borderline">
                  <p className="text-xs font-bold uppercase tracking-wider text-mutedtext">
                    {t('confirmation.appointmentRef')}
                  </p>
                  <p className="font-heading text-lg font-bold text-charcoal mt-1">{data.appointmentReferenceId}</p>
                </div>
              )}
            </div>

            {data.appointmentStartTime && (
              <div className="rounded-2xl bg-lime-light border border-lime-hover/40 p-4 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-charcoal shrink-0" />
                <div className="text-sm text-charcoal">
                  <p className="font-bold">
                    {data.consultationType === 'IN_PERSON'
                      ? t('wizard.consultInPersonTitle')
                      : t('wizard.consultPhoneTitle')}
                  </p>
                  <p className="text-bodytext">
                    {new Date(data.appointmentStartTime).toLocaleString('en-IN', {
                      dateStyle: 'full',
                      timeStyle: 'short',
                    })}{' '}
                    (IST)
                  </p>
                </div>
              </div>
            )}

            {manageUrl && (
              <div className="rounded-2xl border border-borderline p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-charcoal">
                  <ShieldCheck className="w-4 h-4 text-success" />
                  <span>{t('confirmation.manageLinkTitle')}</span>
                </div>
                <p className="text-xs text-bodytext">{t('confirmation.manageLinkHint')}</p>
                <Link to={manageUrl} className="btn-charcoal !text-sm">
                  {t('confirmation.openManage')}
                </Link>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              {info.whatsappEnabled && (
                <a
                  href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(waMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-lime"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('confirmation.whatsappBtn')}</span>
                </a>
              )}
              <Link to="/" className="btn-outline-charcoal">
                {t('confirmation.backHome')}
              </Link>
            </div>
          </>
        ) : (
          <div className="pt-2">
            <Link to="/services/real-estate" className="btn-lime">
              {t('home.bookConsultation')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
