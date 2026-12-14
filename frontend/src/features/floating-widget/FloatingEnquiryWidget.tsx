import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarCheck, MessageCircle, PhoneCall, Sparkles, X } from 'lucide-react';
import { publicApi, getApiErrorMessage } from '../../services/api';
import { useBusinessInfo } from '../../hooks/useBusinessInfo';

export const FloatingEnquiryWidget: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { info } = useBusinessInfo();

  const [open, setOpen] = useState(false);
  const [chatMode, setChatMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedRef, setSavedRef] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    currentArea: '',
    serviceNeeded: 'Real Estate Consultation',
    message: '',
    consentGiven: false,
    website: '',
  });

  const cleanPhone = info.contactNumber.replace(/\s+/g, '');
  const cleanWa = info.whatsappNumber.replace(/[^0-9]/g, '');

  const handleClose = () => {
    setOpen(false);
    setChatMode(false);
    setErrorMsg(null);
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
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
        enquiryType: 'WHATSAPP_QUICK',
        transactionType: 'GENERAL',
        propertyType: 'OTHER',
        propertySubtype: form.serviceNeeded,
        additionalRequirements: form.message,
        fullName: form.fullName,
        mobileNumber: form.mobileNumber,
        currentArea: form.currentArea,
        preferredLanguage: i18n.language === 'ta' ? 'ta' : 'en',
        consentGiven: form.consentGiven,
        website: form.website,
      });

      const msg = [
        `Hello V.V Real Estate,`,
        `Enquiry Ref: ${res.enquiryReferenceId}`,
        `Name: ${form.fullName}`,
        `Area: ${form.currentArea}`,
        `Service: ${form.serviceNeeded}`,
        form.message ? `Message: ${form.message}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      setSavedRef(res.enquiryReferenceId);
      setWhatsappUrl(`https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {open && (
        <div
          role="dialog"
          aria-label={t('widget.button')}
          className="w-[calc(100vw-2rem)] sm:w-[360px] bg-white rounded-card border border-borderline shadow-2xl overflow-hidden"
        >
          <div className="bg-charcoal text-white px-5 py-4 flex items-center justify-between">
            <div>
              <p className="font-heading font-bold text-base">
                {chatMode ? t('widget.chatTitle') : info.businessName}
              </p>
              <p className="text-xs text-white/70">
                {chatMode ? t('widget.chatSubtitle') : info.taglineEn}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={t('nav.closeMenu')}
              className="p-1.5 rounded-full hover:bg-white/10 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!chatMode ? (
            <div className="p-4 space-y-2.5">
              <a
                href={`tel:${cleanPhone}`}
                className="flex items-center gap-3 w-full rounded-2xl border border-borderline p-3.5 hover:bg-platinum transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-lime-electric text-charcoal flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5" />
                </span>
                <div className="text-left">
                  <p className="font-semibold text-sm text-charcoal">{t('widget.callUs')}</p>
                  <p className="text-xs text-mutedtext">{info.contactNumber}</p>
                </div>
              </a>

              <button
                type="button"
                onClick={() => {
                  setSavedRef(null);
                  setWhatsappUrl(null);
                  setChatMode(true);
                }}
                className="flex items-center gap-3 w-full rounded-2xl border border-borderline p-3.5 hover:bg-platinum transition-colors text-left"
              >
                <span className="w-10 h-10 rounded-full bg-charcoal text-lime-electric flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-semibold text-sm text-charcoal">{t('widget.chatUs')}</p>
                  <p className="text-xs text-mutedtext">WhatsApp • {info.whatsappNumber}</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate('/services/real-estate');
                }}
                className="flex items-center gap-3 w-full rounded-2xl bg-lime-light border border-lime-electric p-3.5 hover:bg-lime-electric/40 transition-colors text-left"
              >
                <span className="w-10 h-10 rounded-full bg-charcoal text-white flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-semibold text-sm text-charcoal">{t('widget.bookConsult')}</p>
                  <p className="text-xs text-bodytext">{t('hero.secondaryCta')}</p>
                </div>
              </button>
            </div>
          ) : savedRef && whatsappUrl ? (
            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-lime-light border border-lime-hover p-3.5 text-sm text-charcoal">
                <p className="font-bold">Ref: {savedRef}</p>
                <p className="text-xs mt-1">{t('widget.savedNote')}</p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-lime w-full justify-center"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('widget.openWhatsapp')}</span>
              </a>
              <button
                type="button"
                onClick={() => setChatMode(false)}
                className="w-full text-xs font-semibold text-mutedtext hover:text-charcoal py-1"
              >
                ← {t('wizard.back')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleChatSubmit} className="p-4 space-y-3 max-h-[65vh] overflow-y-auto">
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
                <div className="rounded-xl bg-danger/10 text-danger text-xs font-medium px-3 py-2">{errorMsg}</div>
              )}
              <input
                type="text"
                placeholder={t('wizard.fullName')}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-vv !py-2.5 text-sm"
                required
              />
              <input
                type="tel"
                placeholder={t('wizard.mobileNumber')}
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                className="input-vv !py-2.5 text-sm"
                required
              />
              <input
                type="text"
                placeholder={t('wizard.currentArea')}
                value={form.currentArea}
                onChange={(e) => setForm({ ...form, currentArea: e.target.value })}
                className="input-vv !py-2.5 text-sm"
                required
              />
              <select
                aria-label={t('widget.serviceNeeded')}
                value={form.serviceNeeded}
                onChange={(e) => setForm({ ...form, serviceNeeded: e.target.value })}
                className="input-vv !py-2.5 text-sm"
              >
                <option value="Real Estate Consultation">{t('nav.realEstateServices')}</option>
                <option value="Layout Development">{t('nav.layoutDevelopment')}</option>
                <option value="Legal Verification">{t('nav.legalVerification')}</option>
                <option value="Patta Transfer">{t('nav.pattaTransfer')}</option>
                <option value="Property Documentation">{t('nav.propertyDocumentation')}</option>
              </select>
              <textarea
                rows={2}
                placeholder={t('widget.message')}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="input-vv !py-2 text-sm"
              />
              <label className="flex items-start gap-2 text-xs text-bodytext cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.consentGiven}
                  onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
                  className="mt-0.5 accent-charcoal"
                />
                <span>{t('wizard.consentText')}</span>
              </label>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setChatMode(false)}
                  className="btn-outline-charcoal !px-4 !py-2.5 text-xs"
                >
                  {t('wizard.back')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-lime flex-1 !py-2.5 !px-4 text-xs justify-center"
                >
                  {submitting ? t('wizard.submitting') : t('widget.submitAndContinue')}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => (open ? handleClose() : setOpen(true))}
        aria-expanded={open}
        aria-label={t('widget.button')}
        className="inline-flex items-center gap-2 rounded-full bg-lime-electric text-charcoal font-heading font-bold px-5 py-3.5 shadow-xl border border-charcoal/15 hover:bg-lime-hover transition-all duration-200 active:scale-95"
      >
        {open ? <X className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
        <span>{t('widget.button')}</span>
      </button>
    </div>
  );
};
