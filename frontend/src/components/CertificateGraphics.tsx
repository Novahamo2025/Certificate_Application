import React from 'react';

export const OrganizationLogoMark: React.FC<{ className?: string; src?: string | null }> = ({
  className = 'w-14 h-14',
  src,
}) => (
  <img
    src={src || '/logo.png'}
    alt="Organization Logo"
    className={`object-contain select-none ${className}`}
    draggable={false}
  />
);

export const OrganizationSeal: React.FC<{
  organizationName: string;
  size?: number;
  logoSrc?: string | null;
}> = ({ organizationName, size = 104, logoSrc }) => {
  const uid = React.useId().replace(/:/g, '');
  const clean = organizationName.toUpperCase();
  const hasPvt = clean.includes('PVT') || clean.includes('PRIVATE');
  const topLabel = hasPvt
    ? clean.replace(/\s*(PVT\.?\s*LTD\.?|PRIVATE\s+LIMITED)\s*/g, '').trim()
    : clean.slice(0, 26);
  const bottomLabel = hasPvt ? 'PVT. LTD.' : 'CERTIFIED';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      aria-label={`${organizationName} official seal`}
    >
      <defs>
        {/* Full lower-to-lower arc for spacious top curved text */}
        <path id={`sealTop-${uid}`} d="M 19,76 A 51.5,51.5 0 1,1 121,76" />
        <path id={`sealBot-${uid}`} d="M 22,74 A 49,49 0 0,0 118,74" />
      </defs>
      <circle cx="70" cy="70" r="65" fill="rgba(255,255,255,0.96)" stroke="#1b7e3c" strokeWidth="3" />
      <circle cx="70" cy="70" r="60" fill="none" stroke="#1b7e3c" strokeWidth="0.9" strokeDasharray="2 1.5" />
      <circle cx="70" cy="70" r="39" fill="none" stroke="#1b7e3c" strokeWidth="1.5" />
      <text
        fill="#157034"
        fontSize="8.4"
        fontWeight="700"
        letterSpacing="0.55"
        fontFamily="'Plus Jakarta Sans', sans-serif"
      >
        <textPath href={`#sealTop-${uid}`} startOffset="50%" textAnchor="middle">
          {topLabel || 'ORGANIZATION'}
        </textPath>
      </text>
      <text
        fill="#157034"
        fontSize="8.8"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="'Plus Jakarta Sans', sans-serif"
      >
        <textPath href={`#sealBot-${uid}`} startOffset="50%" textAnchor="middle">
          ★ {bottomLabel} ★
        </textPath>
      </text>
      <image
        href={logoSrc || '/logo.png'}
        x="48"
        y="43"
        width="44"
        height="54"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};

export const BottomWaveArt: React.FC = () => {
  const uid = React.useId().replace(/:/g, '');
  const goldLeft = `goldRibbonLeft-${uid}`;
  const goldRight = `goldRibbonRight-${uid}`;
  const emeraldDark = `emeraldDark-${uid}`;

  return (
    <svg
      viewBox="0 0 1122 150"
      preserveAspectRatio="none"
      className="w-full h-full block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldLeft} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#aa8228" />
          <stop offset="40%" stopColor="#ecd383" />
          <stop offset="72%" stopColor="#c49a3a" />
          <stop offset="100%" stopColor="#946f1f" />
        </linearGradient>
        <linearGradient id={goldRight} x1="1" y1="0" x2="0" y2="0.4">
          <stop offset="0%" stopColor="#aa8228" />
          <stop offset="42%" stopColor="#ecd383" />
          <stop offset="75%" stopColor="#c49a3a" />
          <stop offset="100%" stopColor="#946f1f" />
        </linearGradient>
        <linearGradient id={emeraldDark} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#145345" />
          <stop offset="100%" stopColor="#082e26" />
        </linearGradient>
      </defs>

      {/* Left corner wave — leaves generous white center for Cert ID, Seal, Footer */}
      <polygon points="0,12 190,150 0,150" fill={`url(#${emeraldDark})`} />
      <polygon points="0,0 44,24 214,150 182,150 0,16" fill={`url(#${goldLeft})`} />
      <polygon points="0,42 128,120 176,150 0,150" fill="#072c24" opacity="0.88" />
      <polygon points="0,84 196,150 144,150 0,98" fill={`url(#${goldLeft})`} opacity="0.94" />
      <polygon points="0,104 134,150 0,150" fill="#0c3c32" />

      {/* Right corner wave — leaves generous white center for Signatory & Footer */}
      <polygon points="1122,12 932,150 1122,150" fill={`url(#${emeraldDark})`} />
      <polygon points="1122,0 1078,24 908,150 940,150 1122,16" fill={`url(#${goldRight})`} />
      <polygon points="1122,42 994,120 946,150 1122,150" fill="#072c24" opacity="0.88" />
      <polygon points="1122,84 926,150 978,150 1122,98" fill={`url(#${goldRight})`} opacity="0.94" />
      <polygon points="1122,104 988,150 1122,150" fill="#0c3c32" />

      {/* Bottom crisp gold baseline connecting both waves */}
      <rect x="0" y="146" width="1122" height="4" fill={`url(#${goldLeft})`} />
    </svg>
  );
};

export const HeaderRecognitionBadges: React.FC = () => (
  <div className="flex items-center justify-between w-full px-8 pt-1 select-none">
    {/* Left badge: DPIIT #startupindia */}
    <img
      src="/badge-dpiit.png"
      alt="DPIIT Startup India"
      className="h-[46px] w-auto object-contain select-none"
      draggable={false}
    />

    {/* Center badge: Ministry of Education — National Internship Portal */}
    <img
      src="/badge-nip.png"
      alt="Ministry of Education - National Internship Portal"
      className="h-[58px] w-auto object-contain select-none"
      draggable={false}
    />

    {/* Right badge: MSME */}
    <img
      src="/badge-msme.png"
      alt="MSME - Micro, Small & Medium Enterprises"
      className="h-[60px] w-auto object-contain select-none pr-1"
      draggable={false}
    />
  </div>
);
