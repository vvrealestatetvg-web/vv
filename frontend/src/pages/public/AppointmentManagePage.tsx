import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock, MapPin, PhoneCall, Star, XCircle } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { getApiErrorMessage, publicApi } from '../../services/api';
import type { AppointmentManagementData, AvailableSlotsResponse } from '../../types';

function getTodayIstDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const AppointmentManagePage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [data, setData] = useState<AppointmentManagementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [newDate, setNewDate] = useState(getTodayIstDate());
  const [newSlot, setNewSlot] = useState('');
  const [slotsData, setSlotsData] = useState<AvailableSlotsResponse | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [busy, setBusy] = useState(false);

  const loadAppointment = () => {
    if (!token) {
      setErrorMsg(t('manageApt.invalidToken'));
      setLoading(false);
      return;
    }
    setLoading(true);
    publicApi
      .getAppointmentByToken(token)
      .then((res) => {
        setData(res);
        setErrorMsg(null);
      })
      .catch(() => setErrorMsg(t('manageApt.invalidToken')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAppointment();
  }, [token]);

  useEffect(() => {
    if (rescheduleOpen && newDate) {
      publicApi
        .getAvailableSlots(newDate)
        .then(setSlotsData)
        .catch(() => setSlotsData(null));
    }
  }, [rescheduleOpen, newDate]);

  const handleReschedule = async () => {
    if (!newSlot) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const updated = await publicApi.rescheduleAppointment({
        token,
        newStartTime: newSlot,
        consultationType: data?.consultationType,
      });
      setData(updated);
      setRescheduleOpen(false);
      setNewSlot('');
      setActionMsg('Appointment rescheduled successfully.');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const updated = await publicApi.cancelAppointment({ token, reason: cancelReason });
      setData(updated);
      setCancelOpen(false);
      setActionMsg('Appointment cancelled.');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const canModify = data && ['PENDING', 'CONFIRMED', 'RESCHEDULED'].includes(data.status);

  return (
    <div className="container-vv py-12 lg:py-16">
      <SeoHead
        title={t('manageApt.title')}
        description="Securely view, reschedule, or cancel your V.V Real Estate consultation appointment."
      />

      <div className="max-w-3xl mx-auto">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal mb-2">
          {t('manageApt.title')}
        </h1>
        <p className="text-bodytext mb-8">{t('manageApt.subtitle')}</p>

        {loading ? (
          <SkeletonCard lines={5} />
        ) : errorMsg && !data ? (
          <div className="card-vv p-8 text-center space-y-4">
            <XCircle className="w-10 h-10 text-danger mx-auto" />
            <p className="font-semibold text-charcoal">{errorMsg}</p>
            <Link to="/services/real-estate" className="btn-lime">
              {t('home.bookConsultation')}
            </Link>
          </div>
        ) : (
          data && (
            <div className="card-vv p-6 sm:p-8 space-y-6">
              {errorMsg && (
                <div className="rounded-xl bg-danger/10 text-danger px-4 py-3 text-sm font-medium">{errorMsg}</div>
              )}
              {actionMsg && (
                <div className="rounded-xl bg-lime-light text-charcoal px-4 py-3 text-sm font-semibold">{actionMsg}</div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-borderline">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-mutedtext">
                    {data.appointmentReferenceId} • {data.enquiryReferenceId}
                  </p>
                  <h2 className="font-heading text-2xl font-bold text-charcoal mt-1">{data.customerName}</h2>
                  <p className="text-sm text-mutedtext">{data.currentArea}</p>
                </div>
                <span className="rounded-full bg-charcoal text-lime-electric px-4 py-1.5 text-xs font-bold uppercase tracking-wider">
                  {data.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-2xl bg-platinum p-4">
                  <p className="text-xs font-bold uppercase text-mutedtext mb-1">Consultation</p>
                  <p className="font-semibold text-charcoal flex items-center gap-2">
                    {data.consultationType === 'IN_PERSON' ? (
                      <MapPin className="w-4 h-4" />
                    ) : (
                      <PhoneCall className="w-4 h-4" />
                    )}
                    <span>{data.consultationType === 'IN_PERSON' ? 'In-Person Office Visit' : 'Phone Consultation'}</span>
                  </p>
                </div>

                <div className="rounded-2xl bg-platinum p-4">
                  <p className="text-xs font-bold uppercase text-mutedtext mb-1">Scheduled Time (IST)</p>
                  <p className="font-semibold text-charcoal flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>
                      {new Date(data.startTime).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-platinum p-4 sm:col-span-2">
                  <p className="text-xs font-bold uppercase text-mutedtext mb-1">Requirement Summary</p>
                  <p className="font-semibold text-charcoal">
                    {data.transactionType} • {data.propertyType}
                    {data.propertySubtype ? ` (${data.propertySubtype})` : ''}
                    {data.budgetPreference ? ` • ${data.budgetPreference}` : ''}
                  </p>
                  {(data.preferredLocations.length > 0 || data.customLocation) && (
                    <p className="text-xs text-bodytext mt-1">
                      Locations: {[...data.preferredLocations, data.customLocation].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
              </div>

              {data.feedbackEligible && data.feedbackToken && (
                <div className="rounded-2xl bg-lime-light border border-lime-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Star className="w-6 h-6 text-charcoal fill-lime-electric shrink-0" />
                    <p className="text-sm font-semibold text-charcoal">{t('manageApt.feedbackReady')}</p>
                  </div>
                  <Link
                    to={`/feedback?token=${encodeURIComponent(data.feedbackToken)}`}
                    className="btn-charcoal !py-2.5 !px-4 !text-xs shrink-0"
                  >
                    {t('manageApt.giveFeedback')}
                  </Link>
                </div>
              )}

              {canModify && (
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRescheduleOpen((v) => !v);
                      setCancelOpen(false);
                    }}
                    className="btn-lime"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{t('manageApt.rescheduleBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCancelOpen((v) => !v);
                      setRescheduleOpen(false);
                    }}
                    className="btn-outline-charcoal !text-danger !border-danger/30 hover:!border-danger"
                  >
                    {t('manageApt.cancelBtn')}
                  </button>
                </div>
              )}

              {rescheduleOpen && canModify && (
                <div className="rounded-2xl border border-borderline p-5 space-y-4 bg-platinum/40">
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-1.5">
                      {t('wizard.selectDate')}
                    </label>
                    <input
                      type="date"
                      min={getTodayIstDate()}
                      value={newDate}
                      onChange={(e) => {
                        setNewDate(e.target.value);
                        setNewSlot('');
                      }}
                      className="input-vv max-w-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-charcoal mb-2">
                      {t('wizard.selectSlot')}
                    </label>
                    {slotsData?.open ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {slotsData.slots.map((slot) => (
                          <button
                            key={slot.startTime}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => setNewSlot(slot.startTime)}
                            className={`rounded-xl border py-2 px-3 text-xs font-semibold ${
                              !slot.available
                                ? 'bg-platinum text-mutedtext/60 line-through cursor-not-allowed'
                                : newSlot === slot.startTime
                                ? 'bg-lime-electric text-charcoal border-charcoal'
                                : 'bg-white text-charcoal border-borderline hover:border-charcoal'
                            }`}
                          >
                            {slot.label}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-mutedtext">{t('wizard.closedDayMsg')}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!newSlot || busy}
                    onClick={handleReschedule}
                    className="btn-charcoal"
                  >
                    {t('manageApt.saveReschedule')}
                  </button>
                </div>
              )}

              {cancelOpen && canModify && (
                <div className="rounded-2xl border border-danger/30 p-5 space-y-4 bg-danger/5">
                  <textarea
                    rows={2}
                    placeholder={t('manageApt.cancelReason')}
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="input-vv"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCancel}
                    className="rounded-full bg-danger text-white font-semibold px-6 py-2.5 text-sm hover:opacity-90"
                  >
                    {t('manageApt.confirmCancel')}
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
};
