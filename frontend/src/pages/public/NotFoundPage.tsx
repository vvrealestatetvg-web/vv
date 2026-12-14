import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="container-vv py-20 lg:py-28">
      <SeoHead title="Page Not Found" description="The requested page could not be found." />
      <div className="max-w-xl mx-auto card-vv p-10 text-center space-y-5">
        <span className="inline-block rounded-full bg-charcoal text-lime-electric px-4 py-1 text-xs font-bold">
          404
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">Page Not Found</h1>
        <p className="text-sm text-bodytext">
          The page you are looking for may have moved or does not exist. Let us guide you back to our services.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/" className="btn-lime">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link to="/services/real-estate" className="btn-outline-charcoal">
            Book a Consultation
          </Link>
        </div>
      </div>
    </div>
  );
};
