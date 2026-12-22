import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Printer,
  QrCode,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import type { CertificateRecord, OrganizationSettings } from '../types';
import {
  downloadCertificatePdf,
  downloadCertificatePng,
  downloadQrPng,
  formatDateRange,
} from '../utils/exportCertificate';
import { CertificateCanvas, CertificateSheet } from './CertificateCanvas';

interface CertificateModalProps {
  certificate: CertificateRecord;
  organization: OrganizationSettings;
  onClose: () => void;
  title?: string;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  organization,
  onClose,
  title = 'Certificate Preview & QR Verification',
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<'pdf' | 'png' | 'qr' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(certificate.verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handlePdf = async () => {
    if (!sheetRef.current) return;
    setError(null);
    setBusy('pdf');
    try {
      await downloadCertificatePdf(sheetRef.current, certificate.certificateCode);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF export failed');
    } finally {
      setBusy(null);
    }
  };

  const handlePng = async () => {
    if (!sheetRef.current) return;
    setError(null);
    setBusy('png');
    try {
      await downloadCertificatePng(sheetRef.current, certificate.certificateCode);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PNG export failed');
    } finally {
      setBusy(null);
    }
  };

  const handleQr = async () => {
    setError(null);
    setBusy('qr');
    try {
      await downloadQrPng(certificate.certificateCode);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'QR download failed');
    } finally {
      setBusy(null);
    }
  };

  const orgFooterParts = [
    organization.cin ? `CIN: ${organization.cin}` : null,
    organization.recognitionInfo ? `Startup India Recognition: ${organization.recognitionInfo}` : null,
    organization.establishmentDate ? `Date of Establishment: ${organization.establishmentDate}` : null,
    organization.portalStatus ? `AICTE Internship Portal: ${organization.portalStatus}` : null,
  ].filter(Boolean);
  const studentDisplay = certificate.rollNumber?.trim()
    ? `${certificate.studentName.toUpperCase()} (${certificate.rollNumber.trim().toUpperCase()})`
    : certificate.studentName.toUpperCase();
  const heading = certificate.certificateHeading.toUpperCase();
  const headingSize = heading.length > 31 ? 30 : heading.length > 26 ? 33 : 37;

  return (
    <>
    <div className="fixed inset-0 z-50 bg-[#061c17]/65 backdrop-blur-xs flex items-center justify-center p-4 no-print">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[94vh] overflow-y-auto shadow-2xl border border-[#d7e0dc]">
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur px-6 py-4 border-b border-[#e2e8e5] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0b3b32]">{title}</h2>
            <p className="text-xs text-[#536963] mt-0.5">
              ID: <span className="font-mono font-semibold text-[#0b3b32]">{certificate.certificateCode}</span>
              {' • '}
              <span>{certificate.categoryName}</span>
              {' • '}
              <span>
                {certificate.studentType === 'OUTSIDE_INSTITUTE'
                  ? 'Outside Institute'
                  : 'Inside Institute'}
              </span>
              {' • '}
              <span>{certificate.studentName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#536963] hover:bg-[#edf2f0] hover:text-[#0b3b32] transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-6 items-start">
            <div className="rounded-xl overflow-hidden border border-[#d5deda] cert-shadow bg-white">
              <CertificateCanvas
                captureRef={sheetRef}
                organization={organization}
                data={{
                  certificateCode: certificate.certificateCode,
                  verifyUrl: certificate.verifyUrl,
                  certificateHeading: certificate.certificateHeading,
                  completionPhrase: certificate.completionPhrase,
                  studentName: certificate.studentName,
                  rollNumber: certificate.rollNumber,
                  programTitle: certificate.programTitle,
                  descriptionText: certificate.descriptionText,
                  institution: certificate.institution,
                  startDate: certificate.startDate,
                  endDate: certificate.endDate,
                  projectTitle: certificate.projectTitle,
                  grade: certificate.grade,
                  mentorName: certificate.mentorName,
                  status: certificate.status,
                }}
              />
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-[#d7e0dc] bg-[#f7faf8] p-4 flex flex-col items-center text-center">
                <div className="cert-keep-light bg-white p-3 rounded-lg border-2 border-[#c59b38]/60 shadow-xs">
                  <QRCodeSVG
                    value={certificate.verifyUrl}
                    size={148}
                    level="M"
                    fgColor="#0a241e"
                  />
                </div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-[#0b3b32] uppercase mt-2.5">
                  Scan to Verify Student Details
                </div>
                <div className="text-[11px] text-[#556b65] mt-1 break-all font-mono bg-white border border-[#e0e8e4] rounded-md px-2 py-1 w-full">
                  {certificate.verifyUrl}
                </div>
                <div className="flex gap-2 mt-3 w-full">
                  <button
                    onClick={handleCopy}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#c8d4cf] bg-white text-xs font-semibold text-[#11372e] hover:bg-[#edf3f0] transition cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Link'}
                  </button>
                  <Link
                    to={`/verify/${encodeURIComponent(certificate.certificateCode)}`}
                    target="_blank"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0b3b32] text-xs font-semibold text-white hover:bg-[#135043] transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Verify Page
                  </Link>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handlePdf}
                  disabled={busy !== null}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b3b32] text-white text-sm font-semibold hover:bg-[#135043] disabled:opacity-60 transition cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  {busy === 'pdf' ? 'Generating PDF…' : 'Download A4 PDF'}
                </button>
                <button
                  onClick={handlePng}
                  disabled={busy !== null}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#c59b38] bg-[#fcf8ec] text-[#6d4f10] text-sm font-semibold hover:bg-[#f6eed6] disabled:opacity-60 transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  {busy === 'png' ? 'Exporting PNG…' : 'Download High-Res PNG'}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleQr}
                    disabled={busy !== null}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#cfd9d4] bg-white text-xs font-semibold text-[#153c33] hover:bg-[#f2f6f4] disabled:opacity-60 transition cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    {busy === 'qr' ? 'Saving…' : 'QR PNG'}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#cfd9d4] bg-white text-xs font-semibold text-[#153c33] hover:bg-[#f2f6f4] transition cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    {createPortal(
      <div className="hidden print:block print-only-sheet">
        <CertificateSheet
          organization={organization}
          data={{
            certificateCode: certificate.certificateCode,
            verifyUrl: certificate.verifyUrl,
            certificateHeading: certificate.certificateHeading,
            completionPhrase: certificate.completionPhrase,
            studentName: certificate.studentName,
            rollNumber: certificate.rollNumber,
            programTitle: certificate.programTitle,
            descriptionText: certificate.descriptionText,
            institution: certificate.institution,
            startDate: certificate.startDate,
            endDate: certificate.endDate,
            projectTitle: certificate.projectTitle,
            grade: certificate.grade,
            mentorName: certificate.mentorName,
            status: certificate.status,
          }}
          heading={heading}
          headingSize={headingSize}
          studentDisplay={studentDisplay}
          dateRange={formatDateRange(certificate.startDate, certificate.endDate)}
          orgFooterText={orgFooterParts.join(' | ')}
        />
      </div>,
      document.body,
    )}
    </>
  );
};
