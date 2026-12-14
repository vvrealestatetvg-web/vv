import React, { useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import type { CustomerSummary } from '../../types';

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [q, setQ] = useState('');

  const load = () => {
    adminApi
      .getCustomers(q || undefined, 0, 50)
      .then((res) => setCustomers(res.content))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Permanently delete personal records and linked enquiries for ${name}?`)) return;
    await adminApi.deleteCustomer(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-charcoal">Customers</h1>
        <p className="text-sm text-mutedtext">Registered customers with verified consent timestamps.</p>
      </div>

      <div className="card-vv p-4 flex gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-mutedtext absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search by name, mobile, or area..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            className="input-vv !pl-10 !py-2.5"
          />
        </div>
        <button type="button" onClick={load} className="btn-lime !py-2.5 !px-5 text-xs">
          Search
        </button>
      </div>

      <div className="card-vv overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-platinum border-b border-borderline text-xs uppercase text-mutedtext">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Mobile</th>
                <th className="p-4">Area</th>
                <th className="p-4">Language</th>
                <th className="p-4">Enquiries / Apts</th>
                <th className="p-4">Consent Recorded</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-mutedtext">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-platinum/50">
                    <td className="p-4 font-bold text-charcoal">{c.fullName}</td>
                    <td className="p-4">{c.mobileNumber}</td>
                    <td className="p-4">{c.currentArea}</td>
                    <td className="p-4 uppercase text-xs font-semibold">{c.preferredLanguage}</td>
                    <td className="p-4">
                      {c.enquiryCount} / {c.appointmentCount}
                    </td>
                    <td className="p-4 text-xs text-mutedtext">
                      {new Date(c.consentTimestamp).toLocaleString('en-IN')}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id, c.fullName)}
                        className="text-danger hover:underline inline-flex items-center gap-1 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
