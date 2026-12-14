import React, { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import type { AdminSettingsData } from '../../types';

const DAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const AdminSettingsPage: React.FC = () => {
  const [data, setData] = useState<AdminSettingsData | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi.getSettings().then(setData).catch(() => {});
  }, []);

  if (!data) {
    return <div className="card-vv p-8 text-sm text-mutedtext">Loading settings...</div>;
  }

  const updateKey = (key: string, value: string) => {
    setData({ ...data, settings: { ...data.settings, [key]: value } });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const updated = await adminApi.updateSettings(data);
      setData(updated);
      setMsg('Settings saved successfully.');
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await adminApi.uploadOfficePhoto(file);
      updateKey('office_photo_url', res.officePhotoUrl);
      setMsg('Office photograph updated.');
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-charcoal">Business &amp; Platform Settings</h1>
          <p className="text-sm text-mutedtext">Configure contact info, working hours, locations, budgets, services, and office photo.</p>
        </div>
        <button type="submit" disabled={saving} className="btn-lime !py-2.5 !px-5 text-xs self-start">
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
        </button>
      </div>

      {msg && (
        <div className="rounded-xl bg-lime-light border border-lime-hover px-4 py-3 text-sm font-semibold text-charcoal">
          {msg}
        </div>
      )}

      {/* Business Info */}
      <div className="card-vv p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Business &amp; Contact Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['contact_number', 'Contact Phone'],
            ['whatsapp_number', 'WhatsApp Number'],
            ['whatsapp_enabled', 'WhatsApp Enabled (true/false)'],
            ['appointment_duration_minutes', 'Appointment Duration (minutes)'],
            ['google_maps_url', 'Google Maps Direction URL'],
            ['data_retention_days', 'Data Retention Period (days)'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-bold uppercase text-mutedtext mb-1">{label}</label>
              <input
                type="text"
                value={data.settings[key] || ''}
                onChange={(e) => updateKey(key, e.target.value)}
                className="input-vv !py-2 text-sm"
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-mutedtext mb-1">Office Address (English)</label>
            <input
              type="text"
              value={data.settings.office_address || ''}
              onChange={(e) => updateKey('office_address', e.target.value)}
              className="input-vv !py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase text-mutedtext mb-1">Office Address (Tamil)</label>
            <input
              type="text"
              value={data.settings.office_address_tamil || ''}
              onChange={(e) => updateKey('office_address_tamil', e.target.value)}
              className="input-vv !py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Office Photo Upload */}
      <div className="card-vv p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Office Photograph</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <img
            src={data.settings.office_photo_url || '/images/office-photo.jpg'}
            alt="Current office photograph"
            className="w-48 h-32 object-cover rounded-2xl border border-borderline"
          />
          <label className="btn-outline-charcoal cursor-pointer !py-2.5 !px-4 text-xs">
            <Upload className="w-4 h-4" />
            <span>Upload Actual Office Photo (JPG/PNG/WebP)</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhotoUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* Working Hours */}
      <div className="card-vv p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Working Hours (IST)</h2>
        <div className="space-y-2.5">
          {data.workingHours.map((h, idx) => (
            <div key={h.dayOfWeek} className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center bg-platinum p-3 rounded-xl text-sm">
              <span className="font-semibold">{DAY_NAMES[h.dayOfWeek]}</span>
              <input
                type="time"
                value={h.openingTime}
                onChange={(e) => {
                  const next = [...data.workingHours];
                  next[idx] = { ...h, openingTime: e.target.value };
                  setData({ ...data, workingHours: next });
                }}
                className="input-vv !py-1.5 text-xs"
              />
              <input
                type="time"
                value={h.closingTime}
                onChange={(e) => {
                  const next = [...data.workingHours];
                  next[idx] = { ...h, closingTime: e.target.value };
                  setData({ ...data, workingHours: next });
                }}
                className="input-vv !py-1.5 text-xs"
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={h.active}
                  onChange={(e) => {
                    const next = [...data.workingHours];
                    next[idx] = { ...h, active: e.target.checked };
                    setData({ ...data, workingHours: next });
                  }}
                />
                <span>Open</span>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Service Locations */}
      <div className="card-vv p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Service Locations</h2>
        <div className="space-y-2">
          {data.locations.map((loc, idx) => (
            <div key={loc.id || idx} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center bg-platinum p-3 rounded-xl">
              <input
                type="text"
                value={loc.locationName}
                onChange={(e) => {
                  const next = [...data.locations];
                  next[idx] = { ...loc, locationName: e.target.value };
                  setData({ ...data, locations: next });
                }}
                className="input-vv !py-1.5 text-xs"
              />
              <input
                type="text"
                value={loc.tamilName}
                onChange={(e) => {
                  const next = [...data.locations];
                  next[idx] = { ...loc, tamilName: e.target.value };
                  setData({ ...data, locations: next });
                }}
                className="input-vv !py-1.5 text-xs"
              />
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={loc.active}
                  onChange={(e) => {
                    const next = [...data.locations];
                    next[idx] = { ...loc, active: e.target.checked };
                    setData({ ...data, locations: next });
                  }}
                />
                <span>Active</span>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Budget Ranges */}
      <div className="card-vv p-6 space-y-4">
        <h2 className="font-heading text-lg font-bold">Configurable Budget Ranges</h2>
        <div className="space-y-2">
          {data.budgetOptions.map((b, idx) => (
            <div key={b.id || idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center bg-platinum p-3 rounded-xl text-xs">
              <span className="font-bold">{b.transactionType}</span>
              <input
                type="text"
                value={b.label}
                onChange={(e) => {
                  const next = [...data.budgetOptions];
                  next[idx] = { ...b, label: e.target.value };
                  setData({ ...data, budgetOptions: next });
                }}
                className="input-vv !py-1.5 text-xs"
              />
              <input
                type="text"
                value={b.tamilLabel}
                onChange={(e) => {
                  const next = [...data.budgetOptions];
                  next[idx] = { ...b, tamilLabel: e.target.value };
                  setData({ ...data, budgetOptions: next });
                }}
                className="input-vv !py-1.5 text-xs"
              />
              <label className="inline-flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={b.active}
                  onChange={(e) => {
                    const next = [...data.budgetOptions];
                    next[idx] = { ...b, active: e.target.checked };
                    setData({ ...data, budgetOptions: next });
                  }}
                />
                <span>Active</span>
              </label>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
