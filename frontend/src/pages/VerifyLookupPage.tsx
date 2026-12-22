import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, Search, ShieldCheck } from 'lucide-react';

const SAMPLE_IDS = ['NHTW26249', 'NHTI26101', 'NHTC26101', 'NHTP26101'];

export const VerifyLookupPage: React.FC = () => {
  const [code, setCode] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim();
    if (!cleaned) return;
    navigate(`/verify/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 rounded-2xl bg-[#0b3b32] text-[#e6cd7c] flex items-center justify-center mx-auto shadow-md">
          <QrCode className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b3b32]">
          Verify Student Certificate
        </h1>
        <p className="text-sm text-[#576d66] max-w-md mx-auto">
          Enter a Certificate ID or verification token below — or scan the QR code on any issued certificate with your phone camera.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#dfe7e3] p-6 shadow-sm space-y-4"
      >
        <div className="relative">
          <Search className="w-5 h-5 text-[#647871] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter Certificate ID (e.g. NHTW26249)"
            className="w-full rounded-xl border border-[#c8d4cf] pl-12 pr-4 py-3.5 text-base font-mono focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
          />
        </div>
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] transition cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          Verify Certificate Authenticity
        </button>

        <div className="pt-2 border-t border-[#ebf0ee]">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#647871] mb-2">
            Try sample seeded certificates
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(`/verify/${id}`)}
                className="px-3 py-1.5 rounded-lg bg-[#eef4f1] hover:bg-[#dce8e3] text-xs font-mono font-semibold text-[#0b3b32] transition cursor-pointer"
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
};
