import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Award, Eye, EyeOff, Lock, LogIn, QrCode, ShieldCheck, User } from 'lucide-react';
import { OrganizationLogoMark } from '../components/CertificateGraphics';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  orgName: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ orgName }) => {
  const { user, checking, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const redirectTo = fromPath?.pathname
    ? `${fromPath.pathname}${fromPath.search ?? ''}`
    : '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!checking && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f5] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="cert-keep-light w-10 h-10 rounded-xl bg-white border border-[#dfe7e3] flex items-center justify-center shrink-0 shadow-xs">
            <OrganizationLogoMark className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-extrabold tracking-tight text-[#0b3b32] leading-tight">
              Certi<span className="text-[#c59b38]">Nova</span>
            </div>
            <div className="text-[11px] text-[#576d66] truncate">{orgName}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/verify"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#cfd9d4] bg-white text-xs font-semibold text-[#0b3b32] hover:bg-[#edf3f0] transition"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Verify Certificate</span>
          </Link>
          <ThemeToggle variant="surface" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] rounded-3xl overflow-hidden border border-[#dfe7e3] bg-white shadow-xl">
          {/* Brand Panel */}
          <div className="bg-gradient-to-br from-[#0b3b32] via-[#114a3e] to-[#082b24] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#ecd485] bg-white/10 px-3 py-1 rounded-full">
                <Award className="w-3.5 h-3.5" />
                Admin Portal
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
                Secure Certificate Issuance & Verification
              </h1>
              <p className="text-sm text-[#cde0da] leading-relaxed">
                Sign in to manage certificate categories, issue single or bulk Excel batches,
                revoke credentials, and configure organization branding.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/12 text-xs text-[#cfe3dc]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#e6cd7c] shrink-0" />
                <span>Server-side revocable sessions with hashed passwords</span>
              </div>
              <div className="flex items-center gap-2.5">
                <QrCode className="w-4 h-4 text-[#e6cd7c] shrink-0" />
                <span>Public QR verification pages stay accessible without login</span>
              </div>
            </div>
          </div>

          {/* Sign-In Form */}
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-2xl font-extrabold text-[#0b3b32]">Sign In</h2>
              <p className="text-sm text-[#576d66] mt-1">
                Enter your administrator credentials to continue.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold text-[#2d4a42] mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#647871] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-username"
                    type="text"
                    required
                    autoComplete="username"
                    autoFocus
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full rounded-xl border border-[#cfd9d4] pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#2d4a42] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#647871] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#cfd9d4] pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 text-[#647871] hover:text-[#0b3b32] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] disabled:opacity-60 transition cursor-pointer shadow-xs"
              >
                <LogIn className="w-4 h-4" />
                {submitting ? 'Signing In…' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#ebf0ee] text-xs text-[#576d66] text-center">
              Need to check a student certificate?{' '}
              <Link to="/verify" className="font-bold text-[#0b3b32] hover:underline">
                Open QR Verify Lookup
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
