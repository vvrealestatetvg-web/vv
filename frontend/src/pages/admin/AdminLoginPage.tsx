import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { SeoHead } from '../../components/common/SeoHead';
import { adminApi, getApiErrorMessage } from '../../services/api';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      await adminApi.login(username, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Invalid username or password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-platinum flex flex-col items-center justify-center p-4">
      <SeoHead title="Admin Login" description="V.V Real Estate administrator portal sign in." />

      <div className="w-full max-w-md card-vv p-8 space-y-6 shadow-lg">
        <div className="flex items-center justify-between">
          <BrandLogo variant="dark" />
          <span className="w-10 h-10 rounded-full bg-charcoal text-lime-electric flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </span>
        </div>

        <div>
          <h1 className="font-heading text-2xl font-bold text-charcoal">Administrator Sign In</h1>
          <p className="text-xs text-mutedtext mt-1">Authorized V.V Real Estate personnel only.</p>
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-xl bg-danger/10 text-danger px-4 py-3 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-charcoal mb-1.5">Username</label>
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-vv"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-charcoal mb-1.5">Password</label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-vv"
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-lime w-full justify-center">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-2 border-t border-borderline text-center">
          <Link to="/" className="text-xs font-semibold text-mutedtext hover:text-charcoal">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};
