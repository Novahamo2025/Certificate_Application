import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Eye,
  FilePlus2,
  FolderKanban,
  Globe2,
  QrCode,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../api';
import { CertificateModal } from '../components/CertificateModal';
import type { CertificateRecord, DashboardStats, OrganizationSettings } from '../types';
import { formatDateIndian } from '../utils/exportCertificate';

interface DashboardPageProps {
  organization: OrganizationSettings;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ organization }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<CertificateRecord | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getDashboard()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load dashboard');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-2xl bg-white border border-[#e0e8e4] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-[#e0e8e4] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-red-800">
        <h2 className="font-bold text-lg">Could not reach CertiNova Backend</h2>
        <p className="text-sm mt-1">{error ?? 'No dashboard data returned.'}</p>
        <p className="text-xs mt-2 text-red-700">
          Start the Spring Boot server on port 8080 (with PostgreSQL configured or demo profile) and refresh this page.
        </p>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Issued',
      value: stats.totalCertificates,
      icon: Award,
      tint: 'bg-[#0b3b32]/10 text-[#0b3b32]',
    },
    {
      label: 'Active & Valid',
      value: stats.activeCertificates,
      icon: CheckCircle2,
      tint: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'QR Verifications',
      value: stats.totalQrScans,
      icon: QrCode,
      tint: 'bg-[#f6ecd0] text-[#8a6515]',
    },
    {
      label: 'Revoked',
      value: stats.revokedCertificates,
      icon: ShieldAlert,
      tint: 'bg-rose-100 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0b3b32] via-[#114a3e] to-[#0a2f28] text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-5 shadow-md">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#ecd485] bg-white/10 px-3 py-1 rounded-full">
            <Award className="w-3.5 h-3.5" />
            QR-Verified Academic Credentials
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2.5">
            {organization.organizationName}
          </h1>
          <p className="text-sm text-[#cde0da] mt-1 max-w-2xl">
            Issue Internship, Course Completion, Project Completion, and Workshop certificates with automatic ID numbering and scannable QR verification.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/issue"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e6cd7c] text-[#092a23] font-bold text-sm hover:bg-[#f0da92] transition shadow-xs"
          >
            <FilePlus2 className="w-4 h-4" />
            Issue Certificate
          </Link>
          <Link
            to="/verify"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 text-white font-semibold text-sm hover:bg-white/20 transition border border-white/15"
          >
            <QrCode className="w-4 h-4" />
            Verify ID
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, tint }) => (
          <div
            key={label}
            className="rounded-2xl bg-white border border-[#dfe7e3] p-5 flex items-center justify-between shadow-xs"
          >
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#5f746d]">
                {label}
              </div>
              <div className="text-3xl font-extrabold text-[#0b3b32] mt-1 tabular-nums">
                {value}
              </div>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${tint}`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Student Groups: Inside Institute vs Outside Institute */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-[#dfe7e3] p-5 flex items-center justify-between gap-4 shadow-xs hover:border-[#0b3b32]/40 transition">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#0b3b32]/10 text-[#0b3b32] flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-[#556b65]">
                Inside Institute Students
              </div>
              <div className="text-2xl font-extrabold text-[#0b3b32] tabular-nums mt-0.5">
                {stats.insideInstituteCount}
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0 text-xs font-semibold">
            <Link
              to="/certificates?studentType=INSIDE_INSTITUTE"
              className="px-3 py-1.5 rounded-lg border border-[#cfd9d4] text-[#22453c] hover:bg-[#edf3f0]"
            >
              View
            </Link>
            <Link
              to="/issue?studentType=INSIDE_INSTITUTE"
              className="px-3 py-1.5 rounded-lg bg-[#0b3b32] text-white hover:bg-[#135043]"
            >
              Issue
            </Link>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#dfe7e3] p-5 flex items-center justify-between gap-4 shadow-xs hover:border-[#c59b38]/60 transition">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#f6ecd0] text-[#8a6515] flex items-center justify-center shrink-0">
              <Globe2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-[#556b65]">
                Outside Institute Students
              </div>
              <div className="text-2xl font-extrabold text-[#0b3b32] tabular-nums mt-0.5">
                {stats.outsideInstituteCount}
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 shrink-0 text-xs font-semibold">
            <Link
              to="/certificates?studentType=OUTSIDE_INSTITUTE"
              className="px-3 py-1.5 rounded-lg border border-[#cfd9d4] text-[#22453c] hover:bg-[#edf3f0]"
            >
              View
            </Link>
            <Link
              to="/issue?studentType=OUTSIDE_INSTITUTE"
              className="px-3 py-1.5 rounded-lg bg-[#8c6416] text-white hover:bg-[#735211]"
            >
              Issue
            </Link>
          </div>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0b3b32] flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-[#c59b38]" />
            Certificate Categories
          </h2>
          <Link
            to="/categories"
            className="text-xs font-semibold text-[#0b3b32] hover:text-[#176152] inline-flex items-center gap-1"
          >
            Manage categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.byCategory.map((cat) => (
            <div
              key={cat.categoryId}
              className="rounded-2xl bg-white border border-[#dfe7e3] p-5 flex flex-col justify-between hover:border-[#b58c32] transition shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                    style={{ backgroundColor: cat.accentColor || '#0d4a3e' }}
                  >
                    {cat.idPrefix}
                  </span>
                  <span className="text-2xl font-extrabold text-[#0b3b32] tabular-nums">
                    {cat.count}
                  </span>
                </div>
                <div className="font-bold text-[#102b24] mt-3">{cat.name}</div>
                <div className="text-xs text-[#647871] mt-0.5 font-mono">{cat.code}</div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#ebf0ee] flex items-center justify-between text-xs font-semibold">
                <Link
                  to={`/certificates?categoryId=${cat.categoryId}`}
                  className="text-[#4a625a] hover:text-[#0b3b32]"
                >
                  View issued
                </Link>
                <Link
                  to={`/issue?categoryId=${cat.categoryId}`}
                  className="text-[#0b3b32] hover:underline inline-flex items-center gap-1"
                >
                  Issue <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Certificates */}
      <div className="rounded-2xl bg-white border border-[#dfe7e3] overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-[#e6ece9] flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0b3b32]">Recently Issued Certificates</h2>
          <Link
            to="/certificates"
            className="text-xs font-semibold text-[#0b3b32] hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#f5f8f6] text-[11px] uppercase tracking-wider text-[#556b65]">
              <tr>
                <th className="px-4 py-3 font-semibold">Cert ID</th>
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Program</th>
                <th className="px-4 py-3 font-semibold hidden 2xl:table-cell">Issued</th>
                <th className="px-3 py-3 font-semibold text-center">Scans</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebf0ee]">
              {stats.recentCertificates.map((cert) => (
                <tr key={cert.id} className="hover:bg-[#f9fbfa] transition">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0b3b32] whitespace-nowrap">
                    {cert.certificateCode}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-semibold text-[#112721]">{cert.studentName}</div>
                    {cert.rollNumber && (
                      <div className="text-xs text-[#647871] font-mono">{cert.rollNumber}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className="text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                      style={{ backgroundColor: cert.accentColor || '#0d4a3e' }}
                    >
                      {cert.categoryName}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-[190px] truncate text-[#274039]" title={cert.programTitle}>
                    {cert.programTitle}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#556b65] whitespace-nowrap hidden 2xl:table-cell">
                    {formatDateIndian(cert.issueDate)}
                  </td>
                  <td className="px-3 py-3 text-center font-semibold text-[#0b3b32] tabular-nums">
                    {cert.scanCount}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => setSelected(cert)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cfd9d4] text-xs font-semibold text-[#0b3b32] hover:bg-[#edf3f0] transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View & QR
                    </button>
                  </td>
                </tr>
              ))}
              {stats.recentCertificates.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#5f746d]">
                    No certificates issued yet. Click “Issue Certificate” to create your first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <CertificateModal
          certificate={selected}
          organization={organization}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
};
