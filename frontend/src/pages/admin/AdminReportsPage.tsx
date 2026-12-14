import React, { useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { BarChartCard } from './AdminDashboardPage';
import type { DashboardStats } from '../../types';

export const AdminReportsPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [purgeMsg, setPurgeMsg] = useState<string | null>(null);

  useEffect(() => {
    adminApi.getReports().then(setStats).catch(() => {});
  }, []);

  const handleRetentionPurge = async () => {
    if (!window.confirm('Purge completed/closed enquiries older than the configured retention period?')) return;
    const res = await adminApi.purgeRetention();
    setPurgeMsg(`Retention cleanup complete. ${res.purgedCount} expired records purged.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-charcoal">Reports &amp; Data Governance</h1>
          <p className="text-sm text-mutedtext">Export authorized enquiry data and manage retention compliance.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={adminApi.exportEnquiriesUrl} className="btn-lime !py-2.5 !px-4 text-xs">
            <Download className="w-4 h-4" /> Export Enquiries CSV
          </a>
          <button type="button" onClick={handleRetentionPurge} className="btn-outline-charcoal !py-2.5 !px-4 text-xs">
            <Trash2 className="w-4 h-4" /> Run Retention Purge
          </button>
        </div>
      </div>

      {purgeMsg && (
        <div className="rounded-xl bg-lime-light border border-lime-hover px-4 py-3 text-sm font-semibold text-charcoal">
          {purgeMsg}
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BarChartCard title="Monthly Enquiries" data={stats.monthlyEnquiries} />
          <BarChartCard title="Location Preferences" data={stats.locationPreferences} />
          <BarChartCard title="Budget Distribution" data={stats.budgetDistribution} />
          <BarChartCard title="Consultation Outcomes" data={stats.consultationOutcomes} />
        </div>
      )}
    </div>
  );
};
