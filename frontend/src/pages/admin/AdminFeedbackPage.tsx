import React, { useEffect, useState } from 'react';
import { CheckCircle2, EyeOff, Star, XCircle } from 'lucide-react';
import { adminApi, getApiErrorMessage } from '../../services/api';
import type { AdminFeedbackItem, PublicationStatus } from '../../types';

export const AdminFeedbackPage: React.FC = () => {
  const [items, setItems] = useState<AdminFeedbackItem[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => {
    adminApi.getFeedback().then(setItems).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const moderate = async (id: number, status: PublicationStatus) => {
    setMsg(null);
    try {
      await adminApi.updateFeedback(id, status);
      setMsg(`Feedback publication status updated to ${status}.`);
      load();
    } catch (err) {
      setMsg(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-charcoal">Customer Feedback &amp; Testimonials</h1>
        <p className="text-sm text-mutedtext">
          Testimonials appear on the public homepage only when the customer has consented and you approve publication.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl bg-lime-light border border-lime-hover px-4 py-3 text-sm font-semibold text-charcoal">
          {msg}
        </div>
      )}

      {items.length === 0 ? (
        <div className="card-vv p-10 text-center text-sm text-mutedtext">No customer feedback submitted yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item) => (
            <div key={item.id} className="card-vv p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-mutedtext">{item.appointmentReferenceId}</span>
                  <span className="rounded-full bg-charcoal text-lime-electric px-3 py-0.5 text-[11px] font-bold">
                    {item.publicationStatus}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < item.rating ? 'fill-lime-electric text-charcoal' : 'text-borderline'}`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-bold text-charcoal">
                    Recommend: {item.recommendation}
                  </span>
                </div>

                <p className="font-heading font-bold text-base text-charcoal">
                  {item.customerName} ({item.currentArea})
                </p>
                <p className="text-sm font-medium text-charcoal">{item.consultationExperience}</p>
                {item.comments && <p className="text-sm text-bodytext">“{item.comments}”</p>}

                <p className="text-xs text-mutedtext pt-1">
                  Publication Consent: <strong>{item.publicationConsent ? 'Yes (Consented)' : 'No (Private Only)'}</strong> •{' '}
                  {new Date(item.createdAt).toLocaleDateString('en-IN')}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-borderline">
                {item.publicationConsent && item.publicationStatus !== 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => moderate(item.id, 'APPROVED')}
                    className="btn-lime !py-1.5 !px-3.5 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve Testimonial
                  </button>
                )}
                {item.publicationStatus === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => moderate(item.id, 'REMOVED')}
                    className="btn-outline-charcoal !py-1.5 !px-3.5 text-xs"
                  >
                    <EyeOff className="w-3.5 h-3.5" /> Remove from Public
                  </button>
                )}
                {item.publicationStatus !== 'REJECTED' && (
                  <button
                    type="button"
                    onClick={() => moderate(item.id, 'REJECTED')}
                    className="rounded-full border border-danger/30 text-danger px-3.5 py-1.5 text-xs font-semibold hover:bg-danger/10 inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
