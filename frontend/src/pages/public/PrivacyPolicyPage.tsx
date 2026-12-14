import React from 'react';
import { SeoHead } from '../../components/common/SeoHead';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="container-vv py-12 lg:py-20">
      <SeoHead
        title="Privacy Policy"
        description="Privacy Policy for V.V Real Estate customer enquiries, appointments, and feedback."
        canonicalPath="/privacy"
      />
      <div className="max-w-3xl mx-auto card-vv p-8 sm:p-10 space-y-6 text-bodytext">
        <div className="rounded-xl bg-warning/10 border border-warning/30 p-4 text-xs font-semibold text-charcoal">
          Notice: This Privacy Policy draft requires review and approval by the client (V.V Real Estate) and legal counsel prior to final production publication.
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">Privacy Policy</h1>
        <p className="text-sm leading-relaxed">
          V.V Real Estate respects your privacy and collects only the information necessary to respond to your property consultation enquiries, schedule appointments, and collect post-consultation feedback.
        </p>
        <h2 className="font-heading text-xl font-bold text-charcoal">1. Information We Collect</h2>
        <p className="text-sm leading-relaxed">
          When you submit an enquiry or schedule a consultation, we collect your name, mobile number, current locality, preferred language, property requirements, and optional email address. We do not collect Aadhaar, PAN, bank details, or confidential property ownership documents through public web forms.
        </p>
        <h2 className="font-heading text-xl font-bold text-charcoal">2. How We Use Information</h2>
        <p className="text-sm leading-relaxed">
          Your information is used solely by V.V Real Estate to contact you regarding your property request, manage scheduled phone or office consultations, and request optional feedback after completed consultations. Testimonials are published only with explicit customer consent and administrator approval.
        </p>
        <h2 className="font-heading text-xl font-bold text-charcoal">3. Data Retention &amp; Deletion</h2>
        <p className="text-sm leading-relaxed">
          Customer records are retained in accordance with business operational needs and configurable retention periods. You may contact V.V Real Estate at +91 9791598189 to request correction or deletion of your personal contact details.
        </p>
      </div>
    </div>
  );
};
