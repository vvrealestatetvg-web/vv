import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { adminApi } from '../services/api';
import type { AdminUser } from '../types';

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    adminApi
      .me()
      .then((user) => {
        setAdmin(user);
        setChecking(false);
      })
      .catch(() => {
        navigate('/admin/login', { replace: true });
      });
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-platinum flex items-center justify-center">
        <div className="card-vv px-8 py-6 text-sm font-semibold text-charcoal animate-pulse">
          Verifying administrator session...
        </div>
      </div>
    );
  }

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/enquiries', label: 'Enquiries & Follow-ups', icon: ClipboardList },
    { to: '/admin/appointments', label: 'Appointments', icon: CalendarClock },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/feedback', label: 'Feedback & Testimonials', icon: MessageSquareHeart },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-platinum flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-charcoal text-white px-4 h-16 flex items-center justify-between sticky top-0 z-30">
        <BrandLogo variant="light" />
        <button
          type="button"
          onClick={() => setMobileMenu((v) => !v)}
          aria-label="Toggle admin menu"
          className="p-2 rounded-lg bg-darkcard text-white"
        >
          {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenu ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 shrink-0 bg-charcoal text-white flex flex-col justify-between p-5 lg:min-h-screen`}
      >
        <div className="space-y-6">
          <div className="hidden lg:block pb-4 border-b border-white/10">
            <BrandLogo variant="light" />
          </div>

          <nav className="space-y-1.5" aria-label="Admin Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenu(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-lime-electric text-charcoal font-bold'
                        : 'text-white/80 hover:bg-darkcard hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-white/10 space-y-3">
          {admin && (
            <div className="px-2 text-xs text-white/60">
              Signed in as <strong className="text-white">{admin.username}</strong>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-white/85 bg-darkcard hover:bg-danger hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
