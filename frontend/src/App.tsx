import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { api } from './api';
import { AppShell } from './components/AppShell';
import { OrganizationLogoMark } from './components/CertificateGraphics';
import { ThemeToggle } from './components/ThemeToggle';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { BulkIssuePage } from './pages/BulkIssuePage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CertificatesListPage } from './pages/CertificatesListPage';
import { DashboardPage } from './pages/DashboardPage';
import { IssueCertificatePage } from './pages/IssueCertificatePage';
import { LoginPage } from './pages/LoginPage';
import { PublicVerifyPage } from './pages/PublicVerifyPage';
import { SettingsPage } from './pages/SettingsPage';
import { VerifyLookupPage } from './pages/VerifyLookupPage';
import type { OrganizationSettings } from './types';

const FALLBACK_ORG: OrganizationSettings = {
  organizationName: 'Novahamo Technologies Pvt. Ltd.',
  legalName: 'Novahamo Technologies Private Limited',
  subtitleText: 'THIS CERTIFICATE IS PROUDLY PRESENTED BY',
  cin: 'U62090TN2025PTC183012',
  recognitionInfo: 'DIPP229395',
  establishmentDate: '06-08-2025',
  portalStatus: 'Registered Organization',
  signatoryName: 'S. Haritha',
  signatoryTitle: 'Authorized Signatory',
  publicBaseUrl: window.location.origin,
  showTopBadges: true,
  customLogoDataUrl: null,
  customSignatureDataUrl: null,
  customSealDataUrl: null,
};

const AuthLoadingScreen: React.FC = () => (
  <div className="min-h-screen bg-[#f4f6f5] flex items-center justify-center p-6">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-4 border-[#0b3b32]/20 border-t-[#0b3b32] rounded-full animate-spin" />
      <div className="text-sm font-medium text-[#576d66]">Checking session…</div>
    </div>
  </div>
);

const ProtectedShell: React.FC<{ orgName: string; apiOnline: boolean | null }> = ({
  orgName,
  apiOnline,
}) => {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <AuthLoadingScreen />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <AppShell orgName={orgName} apiOnline={apiOnline} />;
};

const VerifyLookupRoute: React.FC<{ orgName: string; apiOnline: boolean | null }> = ({
  orgName,
  apiOnline,
}) => {
  const { user, checking } = useAuth();
  if (checking) return <AuthLoadingScreen />;

  if (user) {
    return (
      <AppShell orgName={orgName} apiOnline={apiOnline}>
        <VerifyLookupPage />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-[#f2f5f4]">
      <header className="bg-[#0b3b32] text-white border-b border-[#c59b38]/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="cert-keep-light w-9 h-9 rounded-lg bg-white flex items-center justify-center shrink-0">
              <OrganizationLogoMark className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight leading-none">
                Official Credential Verification
              </div>
              <div className="text-[11px] text-[#bfd6cf] mt-0.5 truncate">{orgName}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle variant="header" />
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#e6cd7c] text-[#092b24] hover:bg-[#f0da92] transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </Link>
          </div>
        </div>
      </header>
      <main className="px-4 sm:px-6 py-6">
        <VerifyLookupPage />
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  const [organization, setOrganization] = useState<OrganizationSettings>(FALLBACK_ORG);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.getHealth(), api.getPublicSettings()])
      .then(([, settings]) => {
        if (!active) return;
        setApiOnline(true);
        setOrganization(settings);
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage orgName={organization.organizationName} />} />
            <Route path="/verify/:code" element={<PublicVerifyPage />} />
            <Route
              path="/verify"
              element={
                <VerifyLookupRoute
                  orgName={organization.organizationName}
                  apiOnline={apiOnline}
                />
              }
            />

            {/* Protected Admin Workspace */}
            <Route
              element={
                <ProtectedShell
                  orgName={organization.organizationName}
                  apiOnline={apiOnline}
                />
              }
            >
              <Route index element={<DashboardPage organization={organization} />} />
              <Route path="issue" element={<IssueCertificatePage organization={organization} />} />
              <Route
                path="certificates/:id/edit"
                element={<IssueCertificatePage organization={organization} />}
              />
              <Route path="bulk" element={<BulkIssuePage organization={organization} />} />
              <Route
                path="certificates"
                element={<CertificatesListPage organization={organization} />}
              />
              <Route path="categories" element={<CategoriesPage />} />
              <Route
                path="settings"
                element={
                  <SettingsPage organization={organization} onSaved={setOrganization} />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
