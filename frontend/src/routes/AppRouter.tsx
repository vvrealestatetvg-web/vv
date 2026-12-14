import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { HomePage } from '../pages/public/HomePage';

const ServicesHubPage = lazy(() =>
  import('../pages/public/ServicesHubPage').then((m) => ({ default: m.ServicesHubPage }))
);
const RealEstateServicePage = lazy(() =>
  import('../pages/public/RealEstateServicePage').then((m) => ({ default: m.RealEstateServicePage }))
);
const LayoutDevelopmentPage = lazy(() =>
  import('../pages/public/LayoutDevelopmentPage').then((m) => ({ default: m.LayoutDevelopmentPage }))
);
const DocumentationServicesPage = lazy(() =>
  import('../pages/public/DocumentationServicesPage').then((m) => ({ default: m.DocumentationServicesPage }))
);
const LandRecordsPage = lazy(() =>
  import('../pages/public/LandRecordsPage').then((m) => ({ default: m.LandRecordsPage }))
);
const AboutPage = lazy(() =>
  import('../pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('../pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AppointmentConfirmationPage = lazy(() =>
  import('../pages/public/AppointmentConfirmationPage').then((m) => ({
    default: m.AppointmentConfirmationPage,
  }))
);
const AppointmentManagePage = lazy(() =>
  import('../pages/public/AppointmentManagePage').then((m) => ({ default: m.AppointmentManagePage }))
);
const FeedbackPage = lazy(() =>
  import('../pages/public/FeedbackPage').then((m) => ({ default: m.FeedbackPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('../pages/public/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('../pages/public/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const AdminLoginPage = lazy(() =>
  import('../pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminCustomersPage = lazy(() =>
  import('../pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminEnquiriesPage = lazy(() =>
  import('../pages/admin/AdminEnquiriesPage').then((m) => ({ default: m.AdminEnquiriesPage }))
);
const AdminAppointmentsPage = lazy(() =>
  import('../pages/admin/AdminAppointmentsPage').then((m) => ({ default: m.AdminAppointmentsPage }))
);
const AdminFeedbackPage = lazy(() =>
  import('../pages/admin/AdminFeedbackPage').then((m) => ({ default: m.AdminFeedbackPage }))
);
const AdminReportsPage = lazy(() =>
  import('../pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

const PageLoader: React.FC = () => (
  <div className="container-vv py-20 text-center">
    <div className="inline-block rounded-full bg-white border border-borderline px-6 py-3 text-sm font-semibold text-charcoal animate-pulse">
      Loading...
    </div>
  </div>
);

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesHubPage />} />
            <Route path="/services/real-estate" element={<RealEstateServicePage />} />
            <Route path="/services/layout-development" element={<LayoutDevelopmentPage />} />
            <Route path="/services/documentation" element={<DocumentationServicesPage />} />
            <Route path="/services/land-records" element={<LandRecordsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/appointment/confirmation" element={<AppointmentConfirmationPage />} />
            <Route path="/appointment/manage" element={<AppointmentManagePage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="enquiries" element={<AdminEnquiriesPage />} />
            <Route path="appointments" element={<AdminAppointmentsPage />} />
            <Route path="feedback" element={<AdminFeedbackPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
