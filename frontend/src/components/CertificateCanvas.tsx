import React, { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { CertificatePreviewData, OrganizationSettings } from '../types';
import { formatDateRange } from '../utils/exportCertificate';
import {
  BottomWaveArt,
  HeaderRecognitionBadges,
  OrganizationLogoMark,
} from './CertificateGraphics';

export const CERT_WIDTH = 1122;
export const CERT_HEIGHT = 794;

interface CertificateCanvasProps {
  data: CertificatePreviewData;
  organization: OrganizationSettings;
  captureRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

export const CertificateCanvas: React.FC<CertificateCanvasProps> = ({
  data,
  organization,
  captureRef,
  className = '',
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setScale(Math.min(w / CERT_WIDTH, 1));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const heading = (data.certificateHeading || 'CERTIFICATE OF PARTICIPATION').toUpperCase();
  const headingSize = heading.length > 31 ? 30 : heading.length > 26 ? 33 : 37;
  const studentDisplay = data.rollNumber?.trim()
    ? `${data.studentName.toUpperCase()} (${data.rollNumber.trim().toUpperCase()})`
    : (data.studentName || 'STUDENT NAME').toUpperCase();
  const dateRange = formatDateRange(data.startDate, data.endDate);
  const orgFooterParts = [
    organization.cin ? `CIN: ${organization.cin}` : null,
    organization.recognitionInfo ? `Startup India Recognition: ${organization.recognitionInfo}` : null,
    organization.establishmentDate ? `Date of Establishment: ${organization.establishmentDate}` : null,
    organization.portalStatus ? `AICTE Internship Portal: ${organization.portalStatus}` : null,
  ].filter(Boolean);

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full overflow-hidden ${className}`}
      style={{ aspectRatio: `${CERT_WIDTH} / ${CERT_HEIGHT}` }}
    >
      <div
        style={{
          width: CERT_WIDTH,
          height: CERT_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <CertificateSheet
          ref={captureRef}
          data={data}
          organization={organization}
          heading={heading}
          headingSize={headingSize}
          studentDisplay={studentDisplay}
          dateRange={dateRange}
          orgFooterText={orgFooterParts.join(' | ')}
        />
      </div>
    </div>
  );
};

interface SheetProps {
  data: CertificatePreviewData;
  organization: OrganizationSettings;
  heading: string;
  headingSize: number;
  studentDisplay: string;
  dateRange: string;
  orgFooterText: string;
}

export const CertificateSheet = React.forwardRef<HTMLDivElement, SheetProps>(
  (
    {
      data,
      organization,
      heading,
      headingSize,
      studentDisplay,
      dateRange,
      orgFooterText,
    },
    ref,
  ) => (
    <div
      ref={ref}
      className="cert-paper relative bg-white overflow-hidden select-none"
      style={{ width: CERT_WIDTH, height: CERT_HEIGHT }}
    >
      {/* Metallic Gold Outer Frame */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          padding: 12,
          background:
            'linear-gradient(135deg, #d8bc6c 0%, #9f7922 28%, #ecd485 52%, #a88227 78%, #d6b864 100%)',
        }}
      >
        <div className="w-full h-full bg-white" />
      </div>

      {/* Subtle inner hairline border */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: 19,
          border: '1px solid rgba(181, 140, 50, 0.28)',
        }}
      />

      {/* Single centered background logo watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[2]">
        <img
          src={organization.customLogoDataUrl || '/logo.png'}
          alt=""
          aria-hidden="true"
          className="object-contain select-none"
          style={{
            width: 310,
            height: 390,
            opacity: 0.085,
          }}
        />
      </div>

      {/* Bottom emerald & gold geometric ribbons */}
      <div
        className="absolute left-[12px] right-[12px] bottom-[12px] pointer-events-none"
        style={{ height: 146 }}
      >
        <BottomWaveArt />
      </div>

      {/* Revoked watermark if revoked */}
      {data.status === 'REVOKED' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div
            className="text-[86px] font-black tracking-[0.22em] text-red-600/20 border-8 border-red-600/20 px-12 py-3 rounded-xl uppercase"
            style={{ transform: 'rotate(-22deg)' }}
          >
            REVOKED
          </div>
        </div>
      )}

      {/* Main Content Layer */}
      <div className="relative z-10 flex flex-col items-center w-full h-full px-[38px] pt-[24px] pb-[22px]">
        {/* Top Recognition Badges */}
        <div className="w-full" style={{ height: 64 }}>
          {organization.showTopBadges ? <HeaderRecognitionBadges /> : <div className="h-full" />}
        </div>

        {/* Boxed QR Code on upper-right side matching reference certificate */}
        <div
          className="absolute flex flex-col items-center bg-white z-20"
          style={{
            top: 128,
            right: 28,
            border: '1.8px solid #b58c32',
            padding: '7px 7px 5px 7px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}
        >
          <QRCodeSVG
            value={data.verifyUrl || 'http://localhost:5173/verify/PREVIEW'}
            size={98}
            level="M"
            fgColor="#0a241e"
            bgColor="#ffffff"
          />
          <span
            className="text-[8px] font-extrabold tracking-[0.12em] uppercase mt-1"
            style={{ color: '#0c3c32' }}
          >
            SCAN TO VERIFY
          </span>
        </div>

        {/* Certificate Heading */}
        <h1
          className="cert-gold-text text-center font-bold tracking-[0.06em] mt-2 leading-tight px-24"
          style={{
            fontFamily: "var(--font-cert-heading)",
            fontSize: headingSize,
          }}
        >
          {heading}
        </h1>

        <p className="text-[13px] font-medium tracking-[0.16em] text-[#5e6567] uppercase mt-2">
          {organization.subtitleText || 'THIS CERTIFICATE IS PROUDLY PRESENTED BY'}
        </p>

        {/* Organization Logo */}
        <div className="mt-2 mb-1 flex items-center justify-center" style={{ height: 68 }}>
          <OrganizationLogoMark
            src={organization.customLogoDataUrl}
            className="h-[66px] w-auto max-w-[160px]"
          />
        </div>

        {/* Organization Name */}
        <div
          className="text-[28px] font-bold text-[#0c2c38] tracking-[0.01em] leading-snug"
          style={{ fontFamily: 'var(--font-cert-serif)' }}
        >
          {organization.organizationName}
        </div>

        {/* Category Completion Phrase */}
        <div className="text-[14.5px] font-bold tracking-[0.06em] text-[#111b1e] uppercase mt-2.5 text-center px-24">
          {data.completionPhrase || 'FOR SUCCESSFULLY COMPLETING COURSE ON'}
        </div>

        {/* Course / Workshop / Project Display Title */}
        <div
          className="text-center font-bold uppercase leading-[1.12] mt-1 px-28"
          style={{
            fontFamily: 'var(--font-cert-display)',
            color: '#0f3142',
            fontSize: (data.programTitle || '').length > 40 ? 31 : 36,
            letterSpacing: '0.03em',
          }}
        >
          {data.programTitle || 'PROGRAM TITLE'}
        </div>

        <p className="text-[15px] text-[#454f52] mt-2.5 font-normal">
          This certificate is awarded to:
        </p>

        {/* Student Name + Roll Number */}
        <div
          className="text-center font-bold text-[#0a0f10] tracking-[0.02em] leading-tight mt-1 px-12"
          style={{
            fontFamily: 'var(--font-cert-serif)',
            fontSize: studentDisplay.length > 34 ? 26 : 31,
          }}
        >
          {studentDisplay}
        </div>

        {/* Description paragraph */}
        <p className="text-center text-[15px] leading-[1.48] text-[#1e282a] mt-3 max-w-[780px] font-medium">
          {data.descriptionText}
        </p>

        {/* Optional Project / Grade / Mentor subtle highlight */}
        {(data.projectTitle?.trim() || data.grade?.trim()) && (
          <div className="flex items-center justify-center gap-4 text-[12px] font-semibold text-[#134e40] mt-1.5 px-8">
            {data.projectTitle?.trim() && (
              <span>
                Project: <strong className="text-[#0c2c38]">{data.projectTitle.trim()}</strong>
              </span>
            )}
            {data.projectTitle?.trim() && data.grade?.trim() && (
              <span className="text-[#c59b38]">•</span>
            )}
            {data.grade?.trim() && (
              <span>
                Grade / Performance: <strong className="text-[#0c2c38]">{data.grade.trim()}</strong>
              </span>
            )}
          </div>
        )}

        {/* Institution (Optional) & Date */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-0.5 text-[12.8px] font-bold tracking-[0.03em] text-[#0c2c38] uppercase mt-3 px-6 text-center">
          {data.institution?.trim() && <span>{data.institution.trim()}</span>}
          {dateRange && (
            <span className="whitespace-nowrap">DATE :-({dateRange})</span>
          )}
        </div>

        {/* Bottom signature / seal / certificate ID row */}
        <div className="mt-auto w-full flex items-end justify-between px-[92px] pb-[60px]">
          {/* Left: Certificate ID */}
          <div className="w-[270px] pb-8 text-left">
            <div className="text-[15.5px] font-bold text-[#0c1415] tracking-[0.02em] whitespace-nowrap">
              Certificate ID:{data.certificateCode || 'PREVIEW'}
            </div>
          </div>

          {/* Center: Official Seal */}
          <div className="flex items-center justify-center pb-0.5">
            <img
              src={organization.customSealDataUrl || '/seal.png'}
              alt={`${organization.organizationName} Official Seal`}
              className="w-[106px] h-[106px] object-contain select-none"
              draggable={false}
            />
          </div>

          {/* Right: Authorized Signatory */}
          <div className="w-[270px] pb-5 flex flex-col items-end pr-2">
            <div className="w-[250px] flex flex-col items-start text-left">
              <div className="h-[68px] flex items-end justify-start pl-1 -mb-[13px] relative z-10">
                <img
                  src={organization.customSignatureDataUrl || '/signature.png'}
                  alt={organization.signatoryName}
                  className={
                    organization.customSignatureDataUrl
                      ? 'max-h-[54px] max-w-[205px] object-contain select-none mb-[14px]'
                      : 'h-[66px] w-auto max-w-[200px] object-contain select-none'
                  }
                  draggable={false}
                />
              </div>
              <div className="w-full h-[2.5px] bg-[#2a3438]" />
              <div className="text-[14px] font-extrabold text-[#0f171a] mt-2.5 leading-tight">
                {organization.signatoryTitle || 'Authorized Signatory'}
              </div>
              <div className="text-[12.5px] font-medium text-[#1f2c30] leading-tight mt-0.5 whitespace-nowrap">
                {organization.legalName}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom organization details */}
        {orgFooterText && (
          <div
            className="absolute bottom-[34px] left-1/2 -translate-x-1/2 text-center w-[940px] z-20"
            style={{ lineHeight: 1.38 }}
          >
            <div className="text-[10.5px] font-bold text-[#2b3436]">Organization Details:</div>
            <div className="text-[9.5px] font-medium text-[#313b3d] whitespace-nowrap mt-0.5">
              {orgFooterText}
            </div>
          </div>
        )}
      </div>
    </div>
  ),
);
CertificateSheet.displayName = 'CertificateSheet';
