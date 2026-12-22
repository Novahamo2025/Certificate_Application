import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Award,
  FilePlus2,
  Files,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Settings,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { OrganizationLogoMark } from './CertificateGraphics';
import { ThemeToggle } from './ThemeToggle';

interface AppShellProps {
  orgName: string;
  apiOnline: boolean | null;
  children?: React.ReactNode;
}

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/issue', label: 'Issue Certificate', icon: FilePlus2 },
  { to: '/bulk', label: 'Bulk Issue (Excel)', icon: Files },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
  { to: '/verify', label: 'QR Verify Lookup', icon: QrCode },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({ orgName, apiOnline, children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0b3b32] text-[#e7f1ee]">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="cert-keep-light w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-xs">
            <OrganizationLogoMark className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-extrabold tracking-tight text-white leading-tight">
              Certi<span className="text-[#e6cd7c]">Nova</span>
            </div>
            <div className="text-[11px] text-[#b4ccc4] truncate mt-0.5">{orgName}</div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#b4ccc4] hover:bg-white/10 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-[#e6cd7c] text-[#092b24] font-semibold shadow-xs'
                  : 'text-[#d2e3dd] hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2.5">
        <ThemeToggle variant="sidebar" />

        {user && (
          <div className="rounded-xl bg-white/8 px-3.5 py-2.5 space-y-2">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{user.fullName}</div>
              <div className="text-[11px] text-[#b4ccc4] truncate">
                @{user.username} • {user.role}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-rose-500/80 text-xs font-semibold text-[#f3faf7] hover:text-white transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        )}

        <div className="rounded-xl bg-white/8 px-3.5 py-2.5 flex items-center gap-2.5 text-xs">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              apiOnline === true
                ? 'bg-emerald-400'
                : apiOnline === false
                  ? 'bg-red-400'
                  : 'bg-amber-300 animate-pulse'
            }`}
          />
          <span className="text-[#cfe2db]">
            {apiOnline === true
              ? 'Backend API Connected'
              : apiOnline === false
                ? 'Backend Offline'
                : 'Connecting to API…'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f6f5] no-print">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/45"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#dde5e1] px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-[#0b3b32] hover:bg-[#edf3f0] cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-[#0b3b32]">CertiNova</span>
          <ThemeToggle variant="surface" className="px-2.5 py-1.5" />
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children ?? <Outlet />}
        </main>
      </div>
    </div>
  );
};
