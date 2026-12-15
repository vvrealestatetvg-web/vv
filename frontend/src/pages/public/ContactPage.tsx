import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarCheck, CheckCircle2, Clock, MapPin, MessageCircle, Navigation, PhoneCall } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';
import { useBusinessInfo } from '../../hooks/useBusinessInfo';
import { getApiErrorMessage, publicApi } from '../../services/api';

export const ContactPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { info } = useBusinessInfo();
  const isTa = i18n.language === 'ta';
  const [officePhotoState, setOfficePhotoState] = React.useState<'loading' | 'ready' | 'fallback'>('loading');

  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    currentArea: '',
    service: 'Real Estate Consultation',
    message: '',
    consentGiven: false,
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const cleanPhone = info.contactNumber.replace(/\s+/g, '');
  const cleanWa = info.whatsappNumber.replace(/[^0-9]/g, '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!form.fullName.trim() || !form.mobileNumber.trim() || !form.currentArea.trim()) {
      setErrorMsg(t('validation.required'));
      return;
    }
    if (!/^(?:\+91[\s-]?|0)?[6-9]\d{9}$/.test(form.mobileNumber.replace(/[\s-]/g, ''))) {
      setErrorMsg(t('validation.invalidMobile'));
      return;
    }
    if (!form.consentGiven) {
      setErrorMsg(t('validation.consentRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await publicApi.submitEnquiry({
        enquiryType: 'CONTACT',
        transactionType: 'GENERAL',
        propertyType: 'OTHER',
        propertySubtype: form.service,
        additionalRequirements: form.message,
        fullName: form.fullName,
        mobileNumber: form.mobileNumber,
        currentArea: form.currentArea,
        preferredLanguage: isTa ? 'ta' : 'en',
        consentGiven: form.consentGiven,
        website: form.website,
      });
      setSubmittedRef(res.enquiryReferenceId);
      setForm({
        fullName: '',
        mobileNumber: '',
        currentArea: '',
        service: 'Real Estate Consultation',
        message: '',
        consentGiven: false,
        website: '',
      });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-vv py-12 lg:py-20 space-y-12">
      <SeoHead
        title={t('nav.contact')}
        description="Contact V.V Real Estate near Sub Registrar Office, Thiruvalangadu, Tiruvallur District. Call +91 9791598189 or book an office or phone consultation."
        canonicalPath="/contact"
      />

      <div className="max-w-3xl space-y-3">
        <span className="inline-block rounded-full bg-lime-electric text-charcoal px-4 py-1 text-xs font-bold uppercase tracking-wider">
          {info.businessName}
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold text-charcoal">
          {t('nav.contact')}
        </h1>
        <p className="text-bodytext text-base sm:text-lg">
          {isTa
            ? 'திருவாலங்காடு சார்பதிவாளர் அலுவலகம் அருகில் உள்ள எங்கள் அலுவலகத்தில் நேரில் சந்திக்கவும் அல்லது தொலைபேசி மூலம் தொடர்பு கொள்ளவும்.'
            : 'Visit our office near the Sub Registrar Office in Thiruvalangadu, call us directly, or send an enquiry below.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Office Info Card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-vv overflow-hidden">
            <img
              src={officePhotoState === 'fallback' ? info.officePhotoUrl : '/images/office-night.webp'}
              alt={officePhotoState === 'fallback' ? 'Office illustration' : 'V.V Real Estate office in Thiruvalangadu (night, retouched image)'}
              className={officePhotoState === 'fallback' ? 'w-full h-60 object-cover' : 'w-full h-auto aspect-[4/3] object-contain'}
              loading="lazy"
              decoding="async"
              onLoad={() => setOfficePhotoState(state => state === 'fallback' ? state : 'ready')}
              onError={() => setOfficePhotoState('fallback')}
            />
            {officePhotoState === 'ready' && (
              <p className="px-3 py-2 text-xs text-bodytext">{isTa ? 'திருத்தப்பட்ட அலுவலகப் படம்' : 'Retouched office image'}</p>
            )}
            <div className="p-6 space-y-4">
              <h2 className="font-heading text-2xl font-bold text-charcoal">{info.businessName}</h2>
              <div className="space-y-3 text-sm text-bodytext">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />
                  <span>{isTa ? info.officeAddressTamil : info.officeAddress}</span>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneCall className="w-5 h-5 text-charcoal shrink-0" />
                  <a href={`tel:${cleanPhone}`} className="font-bold text-charcoal hover:underline">
                    {info.contactNumber}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />
                  <div>
                    <p>{t('brand.hoursMonSat')}</p>
                    <p>{t('brand.hoursSun')}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <a href={`tel:${cleanPhone}`} className="btn-lime !px-4 !py-2.5 text-xs justify-center">
                  <PhoneCall className="w-4 h-4" />
                  <span>{t('home.callNow')}</span>
                </a>
                {info.whatsappEnabled && (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-charcoal !px-4 !py-2.5 text-xs justify-center"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                )}
                <a
                  href={info.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-charcoal !px-4 !py-2.5 text-xs justify-center"
                >
                  <Navigation className="w-4 h-4" />
                  <span>{t('home.getDirections')}</span>
                </a>
                <Link to="/services/real-estate" className="btn-outline-charcoal !px-4 !py-2.5 text-xs justify-center">
                  <CalendarCheck className="w-4 h-4" />
                  <span>{t('home.bookConsultation')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="card-vv p-6 sm:p-8">
            <h2 className="font-heading text-2xl font-bold text-charcoal mb-2">
              {isTa ? 'விசாரணைப் படிவம்' : 'Send an Enquiry'}
            </h2>
            <p className="text-sm text-bodytext mb-6">
              {isTa
                ? 'உங்கள் விவரங்களைச் சமர்ப்பிக்கவும்; எங்கள் குழு உங்களைத் தொடர்பு கொள்ளும்.'
                : 'Share your details and our team will reach out privately during working hours.'}
            </p>

            {submittedRef ? (
              <div className="rounded-2xl bg-lime-light border border-lime-hover p-6 space-y-3">
                <div className="flex items-center gap-2 font-heading font-bold text-lg text-charcoal">
                  <CheckCircle2 className="w-6 h-6 text-success" />
                  <span>{isTa ? 'உங்கள் விசாரணை பதிவு செய்யப்பட்டது' : 'Enquiry Submitted Successfully'}</span>
                </div>
                <p className="text-sm text-charcoal">
                  Reference ID: <strong>{submittedRef}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="btn-charcoal !py-2 !px-4 text-xs"
                >
                  {isTa ? 'மற்றொரு விசாரணை அனுப்ப' : 'Send Another Enquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                {errorMsg && (
                  <div className="rounded-xl bg-danger/10 text-danger px-4 py-3 text-sm font-medium">{errorMsg}</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('wizard.fullName')} *
                    </label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="input-vv"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('wizard.mobileNumber')} *
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 9876543210"
                      value={form.mobileNumber}
                      onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                      className="input-vv"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('wizard.currentArea')} *
                    </label>
                    <input
                      type="text"
                      value={form.currentArea}
                      onChange={(e) => setForm({ ...form, currentArea: e.target.value })}
                      className="input-vv"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('widget.serviceNeeded')}
                    </label>
                    <select
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="input-vv"
                    >
                      <option value="Real Estate Consultation">{t('nav.realEstateServices')}</option>
                      <option value="Layout Development">{t('nav.layoutDevelopment')}</option>
                      <option value="Legal Verification">{t('nav.legalVerification')}</option>
                      <option value="Patta Transfer">{t('nav.pattaTransfer')}</option>
                      <option value="Property Documentation">{t('nav.propertyDocumentation')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-charcoal mb-1.5">
                    {t('widget.message')}
                  </label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="input-vv"
                  />
                </div>

                <label className="flex items-start gap-3 rounded-2xl bg-platinum p-4 border border-borderline cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consentGiven}
                    onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
                    className="mt-1 accent-charcoal"
                  />
                  <span className="text-sm text-charcoal">{t('wizard.consentText')}</span>
                </label>

                <button type="submit" disabled={submitting} className="btn-lime">
                  {submitting ? t('wizard.submitting') : isTa ? 'விசாரணையைச் சமர்ப்பிக்கவும்' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
