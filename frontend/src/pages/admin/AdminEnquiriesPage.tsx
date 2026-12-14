import React, { useEffect, useState } from 'react';
import { CalendarPlus, Download, Search } from 'lucide-react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import type { EnquiryDetail, EnquiryStatus } from '../../types';

const STATUSES: EnquiryStatus[] = [
  'NEW',
  'CONTACTED',
  'CONSULTATION_SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'CLOSED',
];

export const AdminEnquiriesPage: React.FC = () => {
  const [enquiries, setEnquiries] = useState<EnquiryDetail[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<EnquiryDetail | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>('NEW');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const load = () => {
    adminApi
      .getEnquiries({
        status: statusFilter || undefined,
        q: search || undefined,
        size: 50,
      })
      .then((res) => setEnquiries(res.content))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const openDetail = (e: EnquiryDetail) => {
    setSelected(e);
    setNotesDraft(e.internalNotes || '');
    setStatusDraft(e.status);
    setFeedbackMsg(null);
  };

  const handleSaveEnquiry = async () => {
    if (!selected) return;
    try {
      const updated = await adminApi.updateEnquiry(selected.id, {
        status: statusDraft,
        internalNotes: notesDraft,
      });
      setSelected(updated);
      setFeedbackMsg('Enquiry updated.');
      load();
    } catch (err) {
      setFeedbackMsg(getApiErrorMessage(err));
    }
  };

  const handleAddFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !followUpDate) return;
    try {
      await adminApi.createFollowUp({
        enquiryId: selected.id,
        followUpDate: followUpDate.length === 16 ? `${followUpDate}:00` : followUpDate,
        notes: followUpNotes,
      });
      setFollowUpDate('');
      setFollowUpNotes('');
      setFeedbackMsg('Follow-up scheduled.');
      load();
      const refreshed = await adminApi.getEnquiries({ q: selected.referenceId, size: 1 });
      if (refreshed.content[0]) setSelected(refreshed.content[0]);
    } catch (err) {
      setFeedbackMsg(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-charcoal">Customer Enquiries</h1>
          <p className="text-sm text-mutedtext">Review property requirements, update statuses, and schedule follow-ups.</p>
        </div>
        <a href={adminApi.exportEnquiriesUrl} className="btn-charcoal !py-2.5 !px-5 text-xs self-start">
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </a>
      </div>

      {/* Filters */}
      <div className="card-vv p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-mutedtext absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search by customer name, mobile, or reference ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            className="input-vv !pl-10 !py-2.5"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-vv sm:w-56 !py-2.5"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button type="button" onClick={load} className="btn-lime !py-2.5 !px-5 text-xs">
          Search
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-vv overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-platinum border-b border-borderline text-xs uppercase text-mutedtext">
                <tr>
                  <th className="p-3.5">Ref / Customer</th>
                  <th className="p-3.5">Requirement</th>
                  <th className="p-3.5">Budget</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {enquiries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-mutedtext">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  enquiries.map((e) => (
                    <tr
                      key={e.id}
                      onClick={() => openDetail(e)}
                      className={`cursor-pointer hover:bg-platinum/60 transition-colors ${
                        selected?.id === e.id ? 'bg-lime-light/60' : ''
                      }`}
                    >
                      <td className="p-3.5">
                        <p className="font-bold text-charcoal">{e.customerName}</p>
                        <p className="text-xs text-mutedtext">{e.referenceId} • {e.mobileNumber}</p>
                      </td>
                      <td className="p-3.5">
                        <p className="font-medium text-charcoal">
                          {e.transactionType} • {e.propertyType}
                        </p>
                        <p className="text-xs text-mutedtext truncate max-w-[200px]">
                          {[...e.preferredLocations, e.customLocation].filter(Boolean).join(', ') || e.currentArea}
                        </p>
                      </td>
                      <td className="p-3.5 text-xs text-charcoal">{e.budgetPreference || '—'}</td>
                      <td className="p-3.5">
                        <span className="inline-block rounded-full bg-charcoal/10 text-charcoal px-2.5 py-1 text-[11px] font-bold">
                          {e.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-5">
          {selected ? (
            <div className="card-vv p-6 space-y-5 sticky top-6">
              <div>
                <p className="text-xs font-bold uppercase text-mutedtext">{selected.referenceId}</p>
                <h2 className="font-heading text-xl font-bold text-charcoal mt-1">{selected.customerName}</h2>
                <p className="text-sm text-bodytext">
                  {selected.mobileNumber} • {selected.currentArea} ({selected.preferredLanguage.toUpperCase()})
                </p>
              </div>

              {feedbackMsg && (
                <div className="rounded-xl bg-lime-light px-3 py-2 text-xs font-semibold text-charcoal">
                  {feedbackMsg}
                </div>
              )}

              <div className="rounded-xl bg-platinum p-4 text-xs space-y-1.5 text-charcoal">
                <p><strong>Transaction:</strong> {selected.transactionType} ({selected.enquiryType})</p>
                <p><strong>Property:</strong> {selected.propertyType} {selected.propertySubtype ? `— ${selected.propertySubtype}` : ''}</p>
                {selected.preferredLandArea && (
                  <p><strong>Area:</strong> {selected.preferredLandArea} {selected.landAreaUnit}</p>
                )}
                <p><strong>Budget:</strong> {selected.budgetPreference || 'Not specified'}</p>
                {selected.leaseDuration && <p><strong>Lease Duration:</strong> {selected.leaseDuration}</p>}
                <p><strong>Locations:</strong> {[...selected.preferredLocations, selected.customLocation].filter(Boolean).join(', ') || 'Not specified'}</p>
                {selected.additionalRequirements && <p><strong>Notes:</strong> {selected.additionalRequirements}</p>}
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase text-mutedtext">Update Status</label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value as EnquiryStatus)}
                  className="input-vv !py-2 text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Internal consultant notes..."
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="input-vv text-sm"
                />
                <button type="button" onClick={handleSaveEnquiry} className="btn-lime !py-2 !px-4 text-xs">
                  Save Status &amp; Notes
                </button>
              </div>

              <form onSubmit={handleAddFollowUp} className="pt-4 border-t border-borderline space-y-2.5">
                <p className="text-xs font-bold uppercase text-mutedtext flex items-center gap-1.5">
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Schedule Follow-up</span>
                </p>
                <input
                  type="datetime-local"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="input-vv !py-2 text-xs"
                  required
                />
                <input
                  type="text"
                  placeholder="Follow-up note..."
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  className="input-vv !py-2 text-xs"
                />
                <button type="submit" className="btn-charcoal !py-2 !px-4 text-xs">
                  Add Follow-up
                </button>

                {selected.followUps.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {selected.followUps.map((fu) => (
                      <div key={fu.id} className="rounded-lg bg-platinum p-2.5 text-xs flex justify-between gap-2">
                        <div>
                          <p className="font-semibold">{new Date(fu.followUpDate).toLocaleString('en-IN')}</p>
                          <p className="text-mutedtext">{fu.notes}</p>
                        </div>
                        <span className="font-bold">{fu.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          ) : (
            <div className="card-vv p-8 text-center text-sm text-mutedtext">
              Select an enquiry from the list to inspect requirements, update status, or schedule follow-ups.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
