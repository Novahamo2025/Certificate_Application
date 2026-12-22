import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  Building2,
  CalendarDays,
  CheckCircle2,
  Download,
  FileDown,
  GraduationCap,
  Printer,
  Search,
  ShieldAlert,
  ShieldX,
  User,
} from 'lucide-react';
import { api } from '../api';
import { CertificateCanvas, CertificateSheet } from '../components/CertificateCanvas';
import { OrganizationLogoMark } from '../components/CertificateGraphics';
import { ThemeToggle } from '../components/ThemeToggle';
import type { PublicVerification } from '../types';
import {
  downloadCertificatePdf,
  downloadCertificatePng,
  formatDateIndian,
  formatDateRange,
} from '../utils/exportCertificate';

export const PublicVerifyPage: React.FC = () => {
  const { code = '' } = useParams();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<PublicVerification | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'pdf' | 'png' | null>(null);

  useEffect(() => {
    if (!code) return;
    let active = true;
    setLoading(true);
    setError(null);
    api
      .verifyPublic(code, 'QR_SCAN')
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Certificate not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [code]);

  const handlePdf = async () => {
    if (!sheetRef.current || !data) return;
    setBusy('pdf');
    try {
      await downloadCertificatePdf(sheetRef.current, data.certificateCode);
    } finally {
      setBusy(null);
    }
  };

  const handlePng = async () => {
    if (!sheetRef.current || !data) return;
    setBusy('png');
    try {
      await downloadCertificatePng(sheetRef.current, data.certificateCode);
    } finally {
      setBusy(null);
    }
  };

  const org = data?.organization;
  const heading = data?.certificateHeading.toUpperCase() ?? '';
  const headingSize = heading.length > 31 ? 30 : heading.length > 26 ? 33 : 37;
  const studentDisplay = data?.rollNumber?.trim()
    ? `${data.studentName.toUpperCase()} (${data.rollNumber.trim().toUpperCase()})`
    : (data?.studentName ?? '').toUpperCase();
  const orgFooterText = org
    ? [
        org.cin ? `CIN: ${org.cin}` : null,
        org.recognitionInfo ? `Startup India Recognition: ${org.recognitionInfo}` : null,
        org.establishmentDate ? `Date of Establishment: ${org.establishmentDate}` : null,
        org.portalStatus ? `AICTE Internship Portal: ${org.portalStatus}` : null,
      ]
        .filter(Boolean)
        .join(' | ')
    : '';

  return (
    <>
      <div className="min-h-screen bg-[#f2f5f4] no-print">
        {/* Clean public top bar */}
        <header className="bg-[#0b3b32] text-white border-b border-[#c59b38]/40">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="cert-keep-light w-9 h-9 rounded-lg bg-white flex items-center justify-center shrink-0">
                <OrganizationLogoMark className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-extrabold tracking-tight leading-none">
                  Official Credential Verification
                </div>
                <div className="text-[11px] text-[#bfd6cf] mt-0.5">
                  {org?.organizationName ?? 'CertiNova Verification Portal'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle variant="header" />
              <Link
                to="/verify"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
              >
                <Search className="w-3.5 h-3.5" />
                Verify Another
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {loading && (
            <div className="rounded-2xl bg-white border border-[#dce5e1] p-12 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-[#0b3b32]/20 border-t-[#0b3b32] rounded-full animate-spin mx-auto" />
              <p className="text-sm font-medium text-[#4a625a]">
                Verifying certificate <span className="font-mono font-bold">{code}</span>…
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl bg-white border-2 border-rose-200 p-8 sm:p-10 text-center space-y-3 shadow-sm">
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <ShieldX className="w-9 h-9" />
              </div>
              <h1 className="text-2xl font-extrabold text-rose-800">Certificate Not Found</h1>
              <p className="text-sm text-[#576d66] max-w-md mx-auto">{error}</p>
              <p className="text-xs text-[#6f827c]">
                Double-check the Certificate ID printed in the bottom-left corner of the document.
              </p>
              <Link
                to="/verify"
                className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043]"
              >
                Try Another ID
              </Link>
            </div>
          )}

          {!loading && data && org && (
            <>
              {/* Status banner */}
              {data.valid ? (
                <div className="rounded-2xl bg-gradient-to-r from-[#0d543e] to-[#0b3b32] text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-md border border-[#c59b38]/40">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-400/20 border-2 border-emerald-300 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-8 h-8 text-emerald-300" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#e6cd7c]">
                        Authentic Record Confirmed
                      </div>
                      <h1 className="text-2xl font-extrabold leading-tight">
                        Verified Certificate
                      </h1>
                      <p className="text-xs text-[#cfe3dc] mt-1">
                        Issued by {org.organizationName} • Verified {data.scanCount} time(s)
                      </p>
                    </div>
                  </div>
                  <div className="font-mono text-sm font-bold bg-white/12 border border-white/20 px-4 py-2 rounded-xl self-start sm:self-center">
                    {data.certificateCode}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-6 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
                      Status: Revoked
                    </div>
                    <h1 className="text-xl font-extrabold text-rose-900">
                      This certificate has been revoked
                    </h1>
                    {data.revokedReason && (
                      <p className="text-sm text-rose-800 mt-1">
                        Reason: {data.revokedReason}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Student & Certificate Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white border border-[#dce5e1] p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#556b65]">
                      <User className="w-4 h-4 text-[#c59b38]" />
                      Recipient Details
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        data.studentType === 'OUTSIDE_INSTITUTE'
                          ? 'bg-[#f6ecd0] text-[#7c5910]'
                          : 'bg-[#e5efec] text-[#0b3b32]'
                      }`}
                    >
                      {data.studentType === 'OUTSIDE_INSTITUTE'
                        ? 'Outside Institute'
                        : 'Inside Institute'}
                    </span>
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-[#0b3b32]">
                      {data.studentName}
                    </div>
                    {data.rollNumber && (
                      <div className="text-sm font-mono font-semibold text-[#476058] mt-0.5">
                        Roll / Reg No: {data.rollNumber}
                      </div>
                    )}
                  </div>
                  {(data.institution || data.department) && (
                    <div className="pt-2 border-t border-[#ebf0ee] space-y-1.5 text-sm text-[#28423b]">
                      {data.institution && (
                        <div className="flex items-start gap-2">
                          <Building2 className="w-4 h-4 text-[#6c827b] shrink-0 mt-0.5" />
                          <span>{data.institution}</span>
                        </div>
                      )}
                      {data.department && (
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-[#6c827b] shrink-0" />
                          <span>Department: {data.department}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-white border border-[#dce5e1] p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#556b65]">
                      <Award className="w-4 h-4 text-[#c59b38]" />
                      Credential Details
                    </div>
                    <span
                      className="text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                      style={{ backgroundColor: data.accentColor || '#0d4a3e' }}
                    >
                      {data.categoryName}
                    </span>
                  </div>
                  <div className="text-base font-bold text-[#0f3142]">{data.programTitle}</div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-[#ebf0ee]">
                    <div className="flex items-center gap-1.5 text-[#334f47]">
                      <CalendarDays className="w-3.5 h-3.5 text-[#6c827b]" />
                      <span>{formatDateRange(data.startDate, data.endDate)}</span>
                    </div>
                    <div className="text-[#334f47]">
                      Issued: <strong>{formatDateIndian(data.issueDate)}</strong>
                    </div>
                    {data.durationLabel && (
                      <div className="text-[#334f47]">
                        Duration: <strong>{data.durationLabel}</strong>
                      </div>
                    )}
                    {data.grade && (
                      <div className="text-[#334f47]">
                        Grade: <strong>{data.grade}</strong>
                      </div>
                    )}
                    {data.projectTitle && (
                      <div className="col-span-2 text-[#334f47]">
                        Project: <strong>{data.projectTitle}</strong>
                      </div>
                    )}
                    {data.mentorName && (
                      <div className="col-span-2 text-[#334f47]">
                        Mentor / Guide: <strong>{data.mentorName}</strong>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Certificate Visual Preview */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#4b625a]">
                    Digital Certificate Copy
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handlePdf}
                      disabled={busy !== null}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0b3b32] text-white text-xs font-bold hover:bg-[#135043] disabled:opacity-60 cursor-pointer"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      {busy === 'pdf' ? 'Generating…' : 'Download PDF'}
                    </button>
                    <button
                      onClick={handlePng}
                      disabled={busy !== null}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#c59b38] bg-[#fcf8ec] text-[#755512] text-xs font-bold hover:bg-[#f4ebd0] disabled:opacity-60 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {busy === 'png' ? 'Saving…' : 'Download PNG'}
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#cfd9d4] bg-white text-xs font-bold text-[#153c33] hover:bg-[#f2f6f4] cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl overflow-hidden border border-[#d4ddd9] cert-shadow bg-white">
                  <CertificateCanvas
                    captureRef={sheetRef}
                    organization={org}
                    data={{
                      certificateCode: data.certificateCode,
                      verifyUrl: data.verifyUrl,
                      certificateHeading: data.certificateHeading,
                      completionPhrase: data.completionPhrase,
                      studentName: data.studentName,
                      rollNumber: data.rollNumber,
                      programTitle: data.programTitle,
                      descriptionText: data.descriptionText,
                      institution: data.institution,
                      startDate: data.startDate,
                      endDate: data.endDate,
                      projectTitle: data.projectTitle,
                      grade: data.grade,
                      mentorName: data.mentorName,
                      status: data.status,
                    }}
                  />
                </div>
              </div>

              {/* Issuer Footer Verification Meta */}
              <div className="rounded-2xl bg-white border border-[#dce5e1] p-4 text-xs text-[#546b64] text-center space-y-1">
                <div className="font-bold text-[#0b3b32]">
                  Issued by {org.legalName} — Authorized Signatory: {org.signatoryName}
                </div>
                {orgFooterText && <div>{orgFooterText}</div>}
              </div>
            </>
          )}
        </main>
      </div>

      {data && org &&
        createPortal(
          <div className="hidden print:block print-only-sheet">
            <CertificateSheet
              organization={org}
              data={{
                certificateCode: data.certificateCode,
                verifyUrl: data.verifyUrl,
                certificateHeading: data.certificateHeading,
                completionPhrase: data.completionPhrase,
                studentName: data.studentName,
                rollNumber: data.rollNumber,
                programTitle: data.programTitle,
                descriptionText: data.descriptionText,
                institution: data.institution,
                startDate: data.startDate,
                endDate: data.endDate,
                projectTitle: data.projectTitle,
                grade: data.grade,
                mentorName: data.mentorName,
                status: data.status,
              }}
              heading={heading}
              headingSize={headingSize}
              studentDisplay={studentDisplay}
              dateRange={formatDateRange(data.startDate, data.endDate)}
              orgFooterText={orgFooterText}
            />
          </div>,
          document.body,
        )}
    </>
  );
};
