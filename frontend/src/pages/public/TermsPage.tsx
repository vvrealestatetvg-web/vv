import React from 'react';
import { SeoHead } from '../../components/common/SeoHead';

export const TermsPage: React.FC = () => {
  return (
    <div className="container-vv py-12 lg:py-20">
      <SeoHead
        title="Terms & Disclaimer"
        description="Terms of Use and Service Disclaimer for V.V Real Estate."
        canonicalPath="/terms"
      />
      <div className="max-w-3xl mx-auto card-vv p-8 sm:p-10 space-y-6 text-bodytext">
        <div className="rounded-xl bg-warning/10 border border-warning/30 p-4 text-xs font-semibold text-charcoal">
          Notice: This Terms and Disclaimer draft requires review and approval by the client (V.V Real Estate) and legal counsel prior to final production publication.
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">Terms &amp; Disclaimer</h1>
        <h2 className="font-heading text-xl font-bold text-charcoal">1. Independent Real Estate Service Provider</h2>
        <p className="text-sm leading-relaxed">
          V.V Real Estate is an independent private real estate consultation and property documentation assistance provider established in 2011. We are not affiliated with, endorsed by, or acting as a government authority.
        </p>
        <h2 className="font-heading text-xl font-bold text-charcoal">2. Illustrative Imagery &amp; Confidentiality</h2>
        <p className="text-sm leading-relaxed">
          Architectural and land photographs shown on this website are representative only and do not constitute public property listings, offers, or confirmed availability. Specific property options are discussed privately with registered customers during scheduled consultations.
        </p>
        <h2 className="font-heading text-xl font-bold text-charcoal">3. Documentation &amp; Legal Verification</h2>
        <p className="text-sm leading-relaxed">
          Assistance provided for preliminary document verification, Patta transfer, or registration coordination does not constitute guaranteed legal clearance, title insurance, or government approval. Customers are advised to review official records and independent legal opinions before completing any property transaction.
        </p>
      </div>
    </div>
  );
};
