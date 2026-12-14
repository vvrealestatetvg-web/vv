import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  Clock,
  Edit3,
  Home,
  MapPin,
  Navigation,
  PhoneCall,
} from 'lucide-react';
import { getApiErrorMessage, publicApi } from '../../services/api';
import { useBusinessInfo } from '../../hooks/useBusinessInfo';
import type {
  AvailableSlotsResponse,
  BudgetOption,
  ConsultationType,
  LocationItem,
  PropertyType,
  TransactionType,
} from '../../types';

interface WizardState {
  transactionType: TransactionType | '';
  propertyType: PropertyType | '';
  propertySubtype: string;
  preferredLandArea: string;
  landAreaUnit: string;
  locationIds: number[];
  otherSelected: boolean;
  customLocation: string;
  budgetOptionId: string;
  budgetMin: number | null;
  budgetMax: number | null;
  budgetPreference: string;
  customBudget: string;
  leaseDuration: string;
  fullName: string;
  mobileNumber: string;
  currentArea: string;
  preferredLanguage: 'en' | 'ta';
  email: string;
  additionalRequirements: string;
  consentGiven: boolean;
  consultationType: ConsultationType | '';
  appointmentDate: string;
  appointmentStartTime: string;
  appointmentLabel: string;
  website: string;
}

function getTodayIstDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const ConsultationWizard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { info } = useBusinessInfo();
  const isTa = i18n.language === 'ta';

  const preselectedProp = searchParams.get('propertyType');
  const initialProp: PropertyType | '' =
    preselectedProp === 'PLOT_LAND' || preselectedProp === 'HOME' ? preselectedProp : '';

  const [step, setStep] = useState(1);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [budgetOptions, setBudgetOptions] = useState<BudgetOption[]>([]);
  const [slotsData, setSlotsData] = useState<AvailableSlotsResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const todayIst = getTodayIstDate();

  const [form, setForm] = useState<WizardState>({
    transactionType: '',
    propertyType: initialProp,
    propertySubtype: '',
    preferredLandArea: '',
    landAreaUnit: 'sq.ft',
    locationIds: [],
    otherSelected: false,
    customLocation: '',
    budgetOptionId: '',
    budgetMin: null,
    budgetMax: null,
    budgetPreference: '',
    customBudget: '',
    leaseDuration: '',
    fullName: '',
    mobileNumber: '',
    currentArea: '',
    preferredLanguage: isTa ? 'ta' : 'en',
    email: '',
    additionalRequirements: '',
    consentGiven: false,
    consultationType: '',
    appointmentDate: todayIst,
    appointmentStartTime: '',
    appointmentLabel: '',
    website: '',
  });

  useEffect(() => {
    publicApi.getLocations().then(setLocations).catch(() => {});
  }, []);

  useEffect(() => {
    if (form.transactionType && form.transactionType !== 'SELL') {
      publicApi
        .getBudgetOptions(form.transactionType)
        .then(setBudgetOptions)
        .catch(() => setBudgetOptions([]));
    }
  }, [form.transactionType]);

  useEffect(() => {
    if (step === 7 && form.appointmentDate) {
      setLoadingSlots(true);
      publicApi
        .getAvailableSlots(form.appointmentDate)
        .then((res) => setSlotsData(res))
        .catch(() => setSlotsData(null))
        .finally(() => setLoadingSlots(false));
    }
  }, [step, form.appointmentDate]);

  const stepLabels = [
    t('wizard.steps.transaction'),
    t('wizard.steps.property'),
    t('wizard.steps.locations'),
    t('wizard.steps.budget'),
    t('wizard.steps.details'),
    t('wizard.steps.consultation'),
    t('wizard.steps.schedule'),
    t('wizard.steps.review'),
  ];

  const validateStep = (targetStep: number): boolean => {
    setStepError(null);
    if (targetStep === 1 && !form.transactionType) {
      setStepError(t('validation.required'));
      return false;
    }
    if (targetStep === 2 && !form.propertyType) {
      setStepError(t('validation.required'));
      return false;
    }
    if (targetStep === 3) {
      if (form.locationIds.length === 0 && !form.otherSelected) {
        setStepError(t('validation.selectLocation'));
        return false;
      }
      if (form.otherSelected && !form.customLocation.trim()) {
        setStepError(t('validation.required'));
        return false;
      }
    }
    if (targetStep === 4) {
      if (form.transactionType === 'SELL') {
        if (!form.customBudget.trim()) {
          setStepError(t('validation.required'));
          return false;
        }
      } else if (form.budgetOptionId === 'CUSTOM') {
        if (!form.customBudget.trim()) {
          setStepError(t('validation.required'));
          return false;
        }
      } else if (!form.budgetOptionId) {
        setStepError(t('validation.required'));
        return false;
      }
    }
    if (targetStep === 5) {
      if (!form.fullName.trim() || !form.currentArea.trim()) {
        setStepError(t('validation.required'));
        return false;
      }
      if (!/^(?:\+91[\s-]?|0)?[6-9]\d{9}$/.test(form.mobileNumber.replace(/[\s-]/g, ''))) {
        setStepError(t('validation.invalidMobile'));
        return false;
      }
      if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        setStepError(t('validation.invalidEmail'));
        return false;
      }
      if (!form.consentGiven) {
        setStepError(t('validation.consentRequired'));
        return false;
      }
    }
    if (targetStep === 6 && !form.consultationType) {
      setStepError(t('validation.required'));
      return false;
    }
    if (targetStep === 7 && !form.appointmentStartTime) {
      setStepError(t('validation.selectSlot'));
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(8, s + 1));
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const prevStep = () => {
    setStepError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const toggleLocation = (loc: LocationItem) => {
    const isOther = loc.locationName.toLowerCase().includes('other');
    const exists = form.locationIds.includes(loc.id);
    const updatedIds = exists
      ? form.locationIds.filter((id) => id !== loc.id)
      : [...form.locationIds, loc.id];

    setForm((prev) => ({
      ...prev,
      locationIds: updatedIds,
      otherSelected: isOther ? !exists : prev.otherSelected,
    }));
  };

  const handleSubmit = async () => {
    setStepError(null);
    setSubmitting(true);
    try {
      const budgetPref =
        form.transactionType === 'SELL' || form.budgetOptionId === 'CUSTOM'
          ? form.customBudget.trim()
          : form.budgetPreference;

      const payload = {
        enquiryType: 'CONSULTATION',
        transactionType: form.transactionType,
        propertyType: form.propertyType,
        propertySubtype: form.propertySubtype || null,
        preferredLandArea: form.propertyType === 'PLOT_LAND' ? form.preferredLandArea || null : null,
        landAreaUnit: form.propertyType === 'PLOT_LAND' ? form.landAreaUnit || null : null,
        budgetMin: form.budgetMin,
        budgetMax: form.budgetMax,
        budgetPreference: budgetPref,
        leaseDuration: form.transactionType === 'LEASE' ? form.leaseDuration || null : null,
        locationIds: form.locationIds,
        customLocation: form.otherSelected ? form.customLocation.trim() : null,
        additionalRequirements: form.additionalRequirements.trim() || null,
        fullName: form.fullName.trim(),
        mobileNumber: form.mobileNumber.trim(),
        email: form.email.trim() || null,
        currentArea: form.currentArea.trim(),
        preferredLanguage: form.preferredLanguage,
        consentGiven: form.consentGiven,
        consultationType: form.consultationType,
        appointmentStartTime: form.appointmentStartTime,
        website: form.website,
      };

      const res = await publicApi.submitEnquiry(payload);
      sessionStorage.setItem('vv_last_confirmation', JSON.stringify(res));
      navigate('/appointment/confirmation', { state: res });
    } catch (err) {
      setStepError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const plotSubtypes = t('wizard.plotSubtypes', { returnObjects: true }) as string[];
  const landUnits = t('wizard.landUnits', { returnObjects: true }) as string[];
  const homeSubtypes = t('wizard.homeSubtypes', { returnObjects: true }) as string[];
  const selectedLocationNames = locations
    .filter((l) => form.locationIds.includes(l.id))
    .map((l) => (isTa ? l.tamilName : l.locationName));

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-mutedtext mb-3">
          <span>{t('wizard.stepOf', { current: step, total: 8 })}</span>
          <span>{stepLabels[step - 1]}</span>
        </div>
        <div className="h-2 rounded-full bg-borderline overflow-hidden">
          <div
            className="h-full bg-charcoal transition-all duration-300"
            style={{ width: `${(step / 8) * 100}%` }}
          />
        </div>
        <div className="hidden sm:grid grid-cols-8 gap-1.5 mt-3">
          {stepLabels.map((lbl, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <div
                key={lbl}
                className={`text-[11px] font-medium truncate text-center py-1 px-1 rounded-lg ${
                  active
                    ? 'bg-lime-electric text-charcoal font-bold'
                    : done
                    ? 'bg-charcoal/10 text-charcoal'
                    : 'text-mutedtext'
                }`}
              >
                {num}. {lbl}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Card */}
      <div className="card-vv p-6 sm:p-10 shadow-sm">
        {/* Honeypot hidden field */}
        <input
          type="text"
          name="website"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        {stepError && (
          <div role="alert" className="mb-6 rounded-xl bg-danger/10 border border-danger/20 text-danger px-4 py-3 text-sm font-medium">
            {stepError}
          </div>
        )}

        {/* STEP 1: Transaction Type */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
              {t('wizard.step1Title')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(['BUY', 'SELL', 'RENT', 'LEASE'] as TransactionType[]).map((tx) => {
                const selected = form.transactionType === tx;
                return (
                  <button
                    key={tx}
                    type="button"
                    onClick={() => setForm({ ...form, transactionType: tx, budgetOptionId: '', budgetPreference: '' })}
                    className={`text-left rounded-card border p-6 transition-all duration-200 ${
                      selected
                        ? 'bg-charcoal text-white border-charcoal shadow-md'
                        : 'bg-platinum/50 border-borderline hover:border-charcoal'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-heading text-xl font-bold">{t(`wizard.txOptions.${tx}.title`)}</span>
                      {selected && <Check className="w-5 h-5 text-lime-electric" />}
                    </div>
                    <p className={`text-sm ${selected ? 'text-white/80' : 'text-bodytext'}`}>
                      {t(`wizard.txOptions.${tx}.desc`)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Property Type */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
              {t('wizard.step2Title')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(['PLOT_LAND', 'HOME'] as PropertyType[]).map((pt) => {
                const selected = form.propertyType === pt;
                const Icon = pt === 'PLOT_LAND' ? Building2 : Home;
                return (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setForm({ ...form, propertyType: pt, propertySubtype: '' })}
                    className={`text-left rounded-card border p-6 transition-all duration-200 ${
                      selected
                        ? 'bg-charcoal text-white border-charcoal shadow-md'
                        : 'bg-platinum/50 border-borderline hover:border-charcoal'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Icon className={`w-6 h-6 ${selected ? 'text-lime-electric' : 'text-charcoal'}`} />
                      {selected && <Check className="w-5 h-5 text-lime-electric" />}
                    </div>
                    <h3 className="font-heading text-xl font-bold">{t(`wizard.propOptions.${pt}.title`)}</h3>
                    <p className={`text-sm mt-1 ${selected ? 'text-white/80' : 'text-bodytext'}`}>
                      {t(`wizard.propOptions.${pt}.desc`)}
                    </p>
                  </button>
                );
              })}
            </div>

            {form.propertyType === 'PLOT_LAND' && (
              <div className="pt-4 border-t border-borderline space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-charcoal mb-2.5">
                    {t('wizard.plotSubtypeLabel')}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {plotSubtypes.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setForm({ ...form, propertySubtype: sub })}
                        className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors ${
                          form.propertySubtype === sub
                            ? 'bg-lime-electric text-charcoal border-charcoal'
                            : 'bg-white text-bodytext border-borderline hover:border-charcoal'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('wizard.landAreaLabel')}
                    </label>
                    <input
                      type="text"
                      placeholder={t('wizard.landAreaPlaceholder')}
                      value={form.preferredLandArea}
                      onChange={(e) => setForm({ ...form, preferredLandArea: e.target.value })}
                      className="input-vv"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('wizard.landUnitLabel')}
                    </label>
                    <select
                      value={form.landAreaUnit}
                      onChange={(e) => setForm({ ...form, landAreaUnit: e.target.value })}
                      className="input-vv"
                    >
                      {landUnits.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {form.propertyType === 'HOME' && (
              <div className="pt-4 border-t border-borderline">
                <label className="block text-sm font-semibold text-charcoal mb-2.5">
                  {t('wizard.homeSubtypeLabel')}
                </label>
                <div className="flex flex-wrap gap-2">
                  {homeSubtypes.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setForm({ ...form, propertySubtype: sub })}
                      className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition-colors ${
                        form.propertySubtype === sub
                          ? 'bg-lime-electric text-charcoal border-charcoal'
                          : 'bg-white text-bodytext border-borderline hover:border-charcoal'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Preferred Locations */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
                {t('wizard.step3Title')}
              </h2>
              <p className="text-sm text-bodytext mt-1">{t('wizard.step3Hint')}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {locations.map((loc) => {
                const checked = form.locationIds.includes(loc.id);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => toggleLocation(loc)}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                      checked
                        ? 'bg-lime-light border-charcoal font-semibold'
                        : 'bg-white border-borderline hover:border-charcoal/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-charcoal shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-charcoal">
                          {isTa ? loc.tamilName : loc.locationName}
                        </p>
                        <p className="text-xs text-mutedtext">
                          {isTa ? loc.locationName : loc.tamilName}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                        checked ? 'bg-charcoal border-charcoal text-lime-electric' : 'border-borderline'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {form.otherSelected && (
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-1.5">
                  {t('wizard.otherLocationLabel')} *
                </label>
                <input
                  type="text"
                  placeholder={t('wizard.otherLocationPlaceholder')}
                  value={form.customLocation}
                  onChange={(e) => setForm({ ...form, customLocation: e.target.value })}
                  className="input-vv"
                />
              </div>
            )}
          </div>
        )}

        {/* STEP 4: Budget */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
                {t('wizard.step4Title')}
              </h2>
              <p className="text-sm text-bodytext mt-1">{t('wizard.step4Note')}</p>
            </div>

            {form.transactionType === 'SELL' ? (
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-1.5">
                  {t('wizard.sellPriceLabel')} *
                </label>
                <input
                  type="text"
                  placeholder={t('wizard.sellPricePlaceholder')}
                  value={form.customBudget}
                  onChange={(e) => setForm({ ...form, customBudget: e.target.value })}
                  className="input-vv"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {budgetOptions.map((opt) => {
                    const selected = form.budgetOptionId === String(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            budgetOptionId: String(opt.id),
                            budgetMin: opt.minimumAmount,
                            budgetMax: opt.maximumAmount,
                            budgetPreference: opt.label,
                          })
                        }
                        className={`rounded-2xl border p-4 text-left font-semibold text-sm flex items-center justify-between transition-all ${
                          selected
                            ? 'bg-charcoal text-white border-charcoal'
                            : 'bg-white text-charcoal border-borderline hover:border-charcoal'
                        }`}
                      >
                        <span>{isTa ? opt.tamilLabel : opt.label}</span>
                        {selected && <Check className="w-4 h-4 text-lime-electric" />}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        budgetOptionId: 'CUSTOM',
                        budgetMin: null,
                        budgetMax: null,
                        budgetPreference: '',
                      })
                    }
                    className={`rounded-2xl border p-4 text-left font-semibold text-sm flex items-center justify-between transition-all ${
                      form.budgetOptionId === 'CUSTOM'
                        ? 'bg-charcoal text-white border-charcoal'
                        : 'bg-white text-charcoal border-borderline hover:border-charcoal'
                    }`}
                  >
                    <span>{t('wizard.customBudgetLabel')}</span>
                    {form.budgetOptionId === 'CUSTOM' && <Check className="w-4 h-4 text-lime-electric" />}
                  </button>
                </div>

                {form.budgetOptionId === 'CUSTOM' && (
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {form.transactionType === 'LEASE' ? t('wizard.leaseAmountLabel') : t('wizard.customBudgetLabel')} *
                    </label>
                    <input
                      type="text"
                      placeholder={t('wizard.customBudgetPlaceholder')}
                      value={form.customBudget}
                      onChange={(e) => setForm({ ...form, customBudget: e.target.value })}
                      className="input-vv"
                    />
                  </div>
                )}

                {form.transactionType === 'LEASE' && (
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('wizard.leaseDurationLabel')}
                    </label>
                    <input
                      type="text"
                      placeholder={t('wizard.leaseDurationPlaceholder')}
                      value={form.leaseDuration}
                      onChange={(e) => setForm({ ...form, leaseDuration: e.target.value })}
                      className="input-vv"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 5: Customer Information */}
        {step === 5 && (
          <div className="space-y-5">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
              {t('wizard.step5Title')}
            </h2>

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
                  {t('wizard.preferredLanguage')} *
                </label>
                <select
                  value={form.preferredLanguage}
                  onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value as 'en' | 'ta' })}
                  className="input-vv"
                >
                  <option value="en">English</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-1.5">
                {t('wizard.emailOptional')}
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-vv"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-1.5">
                {t('wizard.additionalRequirements')}
              </label>
              <textarea
                rows={3}
                value={form.additionalRequirements}
                onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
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
          </div>
        )}

        {/* STEP 6: Consultation Type */}
        {step === 6 && (
          <div className="space-y-6">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
              {t('wizard.step6Title')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setForm({ ...form, consultationType: 'IN_PERSON' })}
                className={`text-left rounded-card border p-6 transition-all ${
                  form.consultationType === 'IN_PERSON'
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-platinum/50 border-borderline hover:border-charcoal'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <MapPin className={`w-6 h-6 ${form.consultationType === 'IN_PERSON' ? 'text-lime-electric' : 'text-charcoal'}`} />
                  {form.consultationType === 'IN_PERSON' && <Check className="w-5 h-5 text-lime-electric" />}
                </div>
                <h3 className="font-heading text-lg font-bold">{t('wizard.consultInPersonTitle')}</h3>
                <p className={`text-sm mt-2 ${form.consultationType === 'IN_PERSON' ? 'text-white/80' : 'text-bodytext'}`}>
                  {t('wizard.consultInPersonDesc')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setForm({ ...form, consultationType: 'PHONE' })}
                className={`text-left rounded-card border p-6 transition-all ${
                  form.consultationType === 'PHONE'
                    ? 'bg-charcoal text-white border-charcoal'
                    : 'bg-platinum/50 border-borderline hover:border-charcoal'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <PhoneCall className={`w-6 h-6 ${form.consultationType === 'PHONE' ? 'text-lime-electric' : 'text-charcoal'}`} />
                  {form.consultationType === 'PHONE' && <Check className="w-5 h-5 text-lime-electric" />}
                </div>
                <h3 className="font-heading text-lg font-bold">{t('wizard.consultPhoneTitle')}</h3>
                <p className={`text-sm mt-2 ${form.consultationType === 'PHONE' ? 'text-white/80' : 'text-bodytext'}`}>
                  {t('wizard.consultPhoneDesc')}
                </p>
              </button>
            </div>

            {form.consultationType === 'IN_PERSON' && (
              <div className="rounded-2xl bg-lime-light border border-lime-hover/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-charcoal mb-1">
                    {info.businessName}
                  </p>
                  <p className="text-sm text-charcoal">
                    {isTa ? info.officeAddressTamil : info.officeAddress}
                  </p>
                </div>
                <a
                  href={info.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-charcoal !py-2.5 !px-4 !text-xs shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t('home.getDirections')}</span>
                </a>
              </div>
            )}
          </div>
        )}

        {/* STEP 7: Appointment Date & Time */}
        {step === 7 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
                {t('wizard.step7Title')}
              </h2>
              <p className="text-xs sm:text-sm text-mutedtext mt-1">{t('wizard.timezoneNote')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5">
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  <Calendar className="w-4 h-4 inline mr-1.5" />
                  {t('wizard.selectDate')}
                </label>
                <input
                  type="date"
                  min={todayIst}
                  value={form.appointmentDate}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      appointmentDate: e.target.value,
                      appointmentStartTime: '',
                      appointmentLabel: '',
                    })
                  }
                  className="input-vv"
                />
              </div>

              <div className="md:col-span-7">
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  <Clock className="w-4 h-4 inline mr-1.5" />
                  {t('wizard.selectSlot')}
                </label>

                {loadingSlots ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-11 rounded-xl bg-platinum animate-pulse" />
                    ))}
                  </div>
                ) : !slotsData?.open ? (
                  <div className="rounded-xl bg-platinum p-4 text-sm text-bodytext">
                    {t('wizard.closedDayMsg')}
                  </div>
                ) : slotsData.slots.every((s) => !s.available) ? (
                  <div className="rounded-xl bg-platinum p-4 text-sm text-bodytext">
                    {t('wizard.noSlotsMsg')}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {slotsData.slots.map((slot) => {
                      const selected = form.appointmentStartTime === slot.startTime;
                      return (
                        <button
                          key={slot.startTime}
                          type="button"
                          disabled={!slot.available}
                          onClick={() =>
                            setForm({
                              ...form,
                              appointmentStartTime: slot.startTime,
                              appointmentLabel: `${form.appointmentDate} • ${slot.label}`,
                            })
                          }
                          className={`rounded-xl border py-2.5 px-3 text-xs sm:text-sm font-semibold transition-all ${
                            !slot.available
                              ? 'bg-platinum/60 text-mutedtext/60 border-borderline line-through cursor-not-allowed'
                              : selected
                              ? 'bg-lime-electric text-charcoal border-charcoal shadow-sm'
                              : 'bg-white text-charcoal border-borderline hover:border-charcoal'
                          }`}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: Review & Submit */}
        {step === 8 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
                {t('wizard.step8Title')}
              </h2>
              <p className="text-sm text-bodytext mt-1">{t('wizard.step8Note')}</p>
            </div>

            <div className="divide-y divide-borderline rounded-2xl border border-borderline bg-platinum/40">
              {[
                { label: t('wizard.steps.transaction'), value: form.transactionType, editStep: 1 },
                {
                  label: t('wizard.steps.property'),
                  value: `${form.propertyType}${form.propertySubtype ? ` (${form.propertySubtype})` : ''}${
                    form.preferredLandArea ? ` • ${form.preferredLandArea} ${form.landAreaUnit}` : ''
                  }`,
                  editStep: 2,
                },
                {
                  label: t('wizard.steps.locations'),
                  value: [...selectedLocationNames, form.otherSelected ? form.customLocation : ''].filter(Boolean).join(', '),
                  editStep: 3,
                },
                {
                  label: t('wizard.steps.budget'),
                  value:
                    form.transactionType === 'SELL' || form.budgetOptionId === 'CUSTOM'
                      ? form.customBudget
                      : form.budgetPreference,
                  editStep: 4,
                },
                {
                  label: t('wizard.steps.details'),
                  value: `${form.fullName} • ${form.mobileNumber} • ${form.currentArea}`,
                  editStep: 5,
                },
                {
                  label: t('wizard.steps.consultation'),
                  value:
                    form.consultationType === 'IN_PERSON'
                      ? t('wizard.consultInPersonTitle')
                      : t('wizard.consultPhoneTitle'),
                  editStep: 6,
                },
                {
                  label: t('wizard.steps.schedule'),
                  value: form.appointmentLabel || form.appointmentStartTime,
                  editStep: 7,
                },
              ].map((row) => (
                <div key={row.label} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-mutedtext">{row.label}</p>
                    <p className="text-sm font-semibold text-charcoal mt-0.5">{row.value}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(row.editStep)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal hover:underline shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t('wizard.edit')}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-6 border-t border-borderline flex items-center justify-between gap-4">
          {step > 1 ? (
            <button type="button" onClick={prevStep} className="btn-outline-charcoal">
              <ArrowLeft className="w-4 h-4" />
              <span>{t('wizard.back')}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 8 ? (
            <button type="button" onClick={nextStep} className="btn-lime">
              <span>{t('wizard.continue')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="btn-lime"
            >
              <span>{submitting ? t('wizard.submitting') : t('wizard.submit')}</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
