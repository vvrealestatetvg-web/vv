import React, { useEffect, useState } from 'react';
import { Calendar, Check, Copy, List, Lock, MessageCircle, Plus, Trash2, X } from 'lucide-react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import type { AppointmentDetail, AppointmentStatus, BlockedSlot, ConsultationType } from '../../types';

const APT_STATUSES: AppointmentStatus[] = [
  'PENDING',
  'CONFIRMED',
  'RESCHEDULED',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
];

export const AdminAppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<AppointmentDetail[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const [blockForm, setBlockForm] = useState({ startTime: '', endTime: '', reason: '' });
  const [showManual, setShowManual] = useState(false);
  const [manual, setManual] = useState({
    fullName: '',
    mobileNumber: '',
    currentArea: '',
    transactionType: 'BUY',
    propertyType: 'PLOT_LAND',
    budgetPreference: '',
    consultationType: 'IN_PERSON' as ConsultationType,
    startTime: '',
    internalNotes: '',
  });
  const [rescheduleTarget, setRescheduleTarget] = useState<{ id: number; time: string } | null>(null);

  const load = () => {
    adminApi
      .getAppointments({
        status: statusFilter || undefined,
        consultationType: typeFilter || undefined,
        fromDate: fromDate || undefined,
        size: 100,
      })
      .then((res) => setAppointments(res.content))
      .catch(() => {});
    adminApi.getBlockedSlots().then(setBlockedSlots).catch(() => {});
  };

  useEffect(() => {
    load();
  }, [statusFilter, typeFilter, fromDate]);

  const updateStatus = async (id: number, status: AppointmentStatus) => {
    setMsg(null);
    try {
      await adminApi.updateAppointment(id, { status });
      setMsg(`Appointment updated to ${status}.`);
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  const submitReschedule = async () => {
    if (!rescheduleTarget || !rescheduleTarget.time) return;
    try {
      const iso = rescheduleTarget.time.length === 16 ? `${rescheduleTarget.time}:00` : rescheduleTarget.time;
      await adminApi.updateAppointment(rescheduleTarget.id, {
        startTime: iso,
        status: 'RESCHEDULED',
      });
      setRescheduleTarget(null);
      setMsg('Appointment rescheduled.');
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createBlockedSlot({
        startTime: blockForm.startTime.length === 16 ? `${blockForm.startTime}:00` : blockForm.startTime,
        endTime: blockForm.endTime.length === 16 ? `${blockForm.endTime}:00` : blockForm.endTime,
        reason: blockForm.reason,
      });
      setBlockForm({ startTime: '', endTime: '', reason: '' });
      setMsg('Slot blocked.');
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createManualAppointment({
        ...manual,
        startTime: manual.startTime.length === 16 ? `${manual.startTime}:00` : manual.startTime,
      });
      setShowManual(false);
      setManual({
        fullName: '',
        mobileNumber: '',
        currentArea: '',
        transactionType: 'BUY',
        propertyType: 'PLOT_LAND',
        budgetPreference: '',
        consultationType: 'IN_PERSON',
        startTime: '',
        internalNotes: '',
      });
      setMsg('Manual appointment created.');
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setMsg(`${label} copied to clipboard.`);
  };

  const buildManualWhatsappUrl = (a: AppointmentDetail) => {
    const cleanNum = `91${a.mobileNumber.replace(/[^0-9]/g, '').slice(-10)}`;
    const dateStr = new Date(a.startTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const text = `Hello ${a.customerName}, this is V.V Real Estate.\nYour ${
      a.consultationType === 'IN_PERSON' ? 'office consultation' : 'phone consultation'
    } (${a.referenceId}) is scheduled for ${dateStr} (IST).\nStatus: ${a.status}\nManage link: ${a.managementLink}`;
    return `https://wa.me/${cleanNum}?text=${encodeURIComponent(text)}`;
  };

  const groupedByDate = appointments.reduce<Record<string, AppointmentDetail[]>>((acc, a) => {
    const day = a.startTime.slice(0, 10);
    acc[day] = acc[day] || [];
    acc[day].push(a);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-charcoal">Appointments &amp; Calendar</h1>
          <p className="text-sm text-mutedtext">Confirm, reschedule, complete consultations, and block unavailable slots.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
            className="btn-outline-charcoal !py-2 !px-4 text-xs"
          >
            {viewMode === 'list' ? <Calendar className="w-4 h-4" /> : <List className="w-4 h-4" />}
            <span>{viewMode === 'list' ? 'Calendar View' : 'List View'}</span>
          </button>
          <button type="button" onClick={() => setShowManual((v) => !v)} className="btn-lime !py-2 !px-4 text-xs">
            <Plus className="w-4 h-4" />
            <span>Manual Appointment</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl bg-lime-light border border-lime-hover px-4 py-3 text-sm font-semibold text-charcoal">
          {msg}
        </div>
      )}

      {/* Manual Creation Form */}
      {showManual && (
        <form onSubmit={handleCreateManual} className="card-vv p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-heading text-lg font-bold">Create Manual Appointment</h2>
            <button type="button" onClick={() => setShowManual(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" placeholder="Customer Name *" value={manual.fullName} onChange={(e) => setManual({ ...manual, fullName: e.target.value })} className="input-vv !py-2 text-sm" required />
            <input type="tel" placeholder="Mobile Number *" value={manual.mobileNumber} onChange={(e) => setManual({ ...manual, mobileNumber: e.target.value })} className="input-vv !py-2 text-sm" required />
            <input type="text" placeholder="Current Area *" value={manual.currentArea} onChange={(e) => setManual({ ...manual, currentArea: e.target.value })} className="input-vv !py-2 text-sm" required />
            <select value={manual.consultationType} onChange={(e) => setManual({ ...manual, consultationType: e.target.value as ConsultationType })} className="input-vv !py-2 text-sm">
              <option value="IN_PERSON">In-Person</option>
              <option value="PHONE">Phone</option>
            </select>
            <input type="datetime-local" value={manual.startTime} onChange={(e) => setManual({ ...manual, startTime: e.target.value })} className="input-vv !py-2 text-sm" required />
            <input type="text" placeholder="Budget / Notes" value={manual.budgetPreference} onChange={(e) => setManual({ ...manual, budgetPreference: e.target.value })} className="input-vv !py-2 text-sm" />
          </div>
          <button type="submit" className="btn-charcoal !py-2 !px-5 text-xs">Save Appointment</button>
        </form>
      )}

      {/* Filters */}
      <div className="card-vv p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-vv !py-2 text-sm">
          <option value="">All Statuses</option>
          {APT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-vv !py-2 text-sm">
          <option value="">All Consultation Types</option>
          <option value="IN_PERSON">In-Person</option>
          <option value="PHONE">Phone</option>
        </select>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="input-vv !py-2 text-sm" />
      </div>

      {/* Appointments List or Calendar-grouped View */}
      {viewMode === 'list' ? (
        <div className="space-y-3">
          {appointments.length === 0 ? (
            <div className="card-vv p-8 text-center text-sm text-mutedtext">No appointments matching filters.</div>
          ) : (
            appointments.map((a) => (
              <div key={a.id} className="card-vv p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading font-bold text-charcoal">{a.customerName}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-charcoal text-lime-electric font-bold">{a.status}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-platinum text-charcoal font-semibold">{a.consultationType}</span>
                  </div>
                  <p className="text-xs text-mutedtext">
                    {a.referenceId} • {a.mobileNumber} • {a.currentArea}
                  </p>
                  <p className="text-sm font-semibold text-charcoal">
                    {new Date(a.startTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} IST
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {a.status === 'PENDING' && (
                    <button type="button" onClick={() => updateStatus(a.id, 'CONFIRMED')} className="btn-lime !py-1.5 !px-3 text-xs">
                      <Check className="w-3.5 h-3.5" /> Confirm
                    </button>
                  )}
                  {['PENDING', 'CONFIRMED', 'RESCHEDULED'].includes(a.status) && (
                    <>
                      <button
                        type="button"
                        onClick={() => setRescheduleTarget({ id: a.id, time: a.startTime.slice(0, 16) })}
                        className="btn-outline-charcoal !py-1.5 !px-3 text-xs"
                      >
                        Reschedule
                      </button>
                      <button type="button" onClick={() => updateStatus(a.id, 'COMPLETED')} className="btn-charcoal !py-1.5 !px-3 text-xs">
                        Complete
                      </button>
                      <button type="button" onClick={() => updateStatus(a.id, 'CANCELLED')} className="rounded-full border border-danger/40 text-danger px-3 py-1.5 text-xs font-semibold hover:bg-danger/10">
                        Cancel
                      </button>
                    </>
                  )}
                  <a
                    href={buildManualWhatsappUrl(a)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline-charcoal !py-1.5 !px-3 text-xs"
                    title="Open prefilled WhatsApp message manually"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Template
                  </a>
                  {a.feedbackLink && (
                    <button
                      type="button"
                      onClick={() => copyText(a.feedbackLink!, 'Feedback link')}
                      className="btn-outline-charcoal !py-1.5 !px-3 text-xs"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Feedback Link
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedByDate).map(([day, list]) => (
            <div key={day} className="card-vv p-5 space-y-3">
              <h2 className="font-heading text-lg font-bold text-charcoal border-b border-borderline pb-2">{day}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {list.map((a) => (
                  <div key={a.id} className="rounded-2xl bg-platinum p-4 space-y-1">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>{new Date(a.startTime).toLocaleTimeString('en-IN', { timeStyle: 'short' })}</span>
                      <span className="px-2 py-0.5 rounded-full bg-charcoal text-lime-electric">{a.status}</span>
                    </div>
                    <p className="font-bold text-sm text-charcoal">{a.customerName}</p>
                    <p className="text-xs text-mutedtext">{a.consultationType} • {a.mobileNumber}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {rescheduleTarget && (
        <div className="card-vv p-5 space-y-3 border-charcoal">
          <h3 className="font-heading font-bold text-sm">Reschedule Appointment #{rescheduleTarget.id}</h3>
          <div className="flex flex-wrap gap-3 items-center">
            <input
              type="datetime-local"
              value={rescheduleTarget.time}
              onChange={(e) => setRescheduleTarget({ ...rescheduleTarget, time: e.target.value })}
              className="input-vv max-w-xs !py-2 text-sm"
            />
            <button type="button" onClick={submitReschedule} className="btn-lime !py-2 !px-4 text-xs">Save New Time</button>
            <button type="button" onClick={() => setRescheduleTarget(null)} className="btn-outline-charcoal !py-2 !px-4 text-xs">Dismiss</button>
          </div>
        </div>
      )}

      {/* Blocked Slots Management */}
      <div className="card-vv p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold text-charcoal flex items-center gap-2">
          <Lock className="w-4 h-4" />
          <span>Blocked Dates &amp; Time Slots</span>
        </h2>
        <form onSubmit={handleAddBlock} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input type="datetime-local" value={blockForm.startTime} onChange={(e) => setBlockForm({ ...blockForm, startTime: e.target.value })} className="input-vv !py-2 text-xs" required />
          <input type="datetime-local" value={blockForm.endTime} onChange={(e) => setBlockForm({ ...blockForm, endTime: e.target.value })} className="input-vv !py-2 text-xs" required />
          <input type="text" placeholder="Reason (e.g., Holiday / Site visit)" value={blockForm.reason} onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })} className="input-vv !py-2 text-xs" />
          <button type="submit" className="btn-charcoal !py-2 !px-4 text-xs">Block Time Range</button>
        </form>
        {blockedSlots.length > 0 && (
          <div className="divide-y divide-borderline text-xs">
            {blockedSlots.map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between gap-4">
                <span>
                  <strong>{new Date(b.startTime).toLocaleString('en-IN')}</strong> →{' '}
                  <strong>{new Date(b.endTime).toLocaleString('en-IN')}</strong>
                  {b.reason ? ` (${b.reason})` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => adminApi.deleteBlockedSlot(b.id).then(load)}
                  className="text-danger hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
