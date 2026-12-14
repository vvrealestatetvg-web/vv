import React, { useEffect, useState } from 'react';
import { adminApi } from '../../services/api';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import type { ChartPoint, DashboardStats } from '../../types';

export const BarChartCard: React.FC<{ title: string; data: ChartPoint[]; emptyLabel?: string }> = ({
  title,
  data,
  emptyLabel = 'No records yet',
}) => {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="card-vv p-6 space-y-4">
      <h2 className="font-heading text-lg font-bold text-charcoal">{title}</h2>
      {data.length === 0 ? (
        <p className="text-sm text-mutedtext py-6 text-center">{emptyLabel}</p>
      ) : (
        <div className="space-y-3">
          {data.map((pt) => (
            <div key={pt.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-charcoal">
                <span className="truncate pr-2">{pt.label}</span>
                <span>{pt.count}</span>
              </div>
              <div className="h-2.5 rounded-full bg-platinum overflow-hidden">
                <div
                  className="h-full rounded-full bg-charcoal transition-all duration-500"
                  style={{ width: `${Math.max(6, (pt.count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const kpis = [
    { label: 'Total Enquiries', value: stats.totalEnquiries, accent: false },
    { label: 'New Enquiries', value: stats.newEnquiries, accent: true },
    { label: 'Pending Appointments', value: stats.pendingAppointments, accent: false },
    { label: 'Confirmed Appointments', value: stats.confirmedAppointments, accent: false },
    { label: "Today's Appointments", value: stats.todaysAppointments, accent: true },
    { label: 'Completed Consultations', value: stats.completedConsultations, accent: false },
    { label: 'Phone Consultations', value: stats.phoneConsultations, accent: false },
    { label: 'In-Person Consultations', value: stats.inPersonConsultations, accent: false },
    {
      label: 'Average Rating',
      value: stats.averageRating !== null ? `${stats.averageRating} / 5` : 'No ratings yet',
      accent: false,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-charcoal">Dashboard Overview</h1>
        <p className="text-sm text-mutedtext mt-1">Live database-derived metrics for V.V Real Estate.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={`rounded-card border p-5 ${
              k.accent ? 'bg-charcoal text-white border-charcoal' : 'bg-white text-charcoal border-borderline'
            }`}
          >
            <p className={`text-xs font-bold uppercase tracking-wider ${k.accent ? 'text-lime-electric' : 'text-mutedtext'}`}>
              {k.label}
            </p>
            <p className="font-heading text-3xl font-bold mt-2">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarChartCard title="Monthly Enquiries" data={stats.monthlyEnquiries} />
        <BarChartCard title="Preferred Property Types" data={stats.propertyTypeDistribution} />
        <BarChartCard title="Customer Location Preferences" data={stats.locationPreferences} />
        <BarChartCard title="Budget Distributions" data={stats.budgetDistribution} />
        <BarChartCard title="Consultation Outcomes" data={stats.consultationOutcomes} />
      </div>
    </div>
  );
};
