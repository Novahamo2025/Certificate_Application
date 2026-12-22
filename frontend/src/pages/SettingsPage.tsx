import React, { useState } from 'react';
import { CheckCircle2, Globe, ImagePlus, KeyRound, Save, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { OrganizationSettings } from '../types';
import { readImageFileAsDataUrl } from '../utils/exportCertificate';

interface SettingsPageProps {
  organization: OrganizationSettings;
  onSaved: (next: OrganizationSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ organization, onSaved }) => {
  const [form, setForm] = useState<OrganizationSettings>(organization);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwMsg(null);
    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwMsg('Password updated. Other active sessions have been signed out.');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const setField = <K extends keyof OrganizationSettings>(
    key: K,
    value: OrganizationSettings[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedMsg(null);
  };

  const handleUpload =
    (field: 'customLogoDataUrl' | 'customSignatureDataUrl' | 'customSealDataUrl') =>
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await readImageFileAsDataUrl(file);
        setField(field, dataUrl);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Invalid image file');
      }
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const updated = await api.updateSettings(form);
      setForm(updated);
      onSaved(updated);
      setSavedMsg('Organization & QR verification settings saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings');
    } finally {
      setSaving(false);
    }
  };

  const uploadCards: Array<{
    field: 'customLogoDataUrl' | 'customSealDataUrl' | 'customSignatureDataUrl';
    label: string;
    hint: string;
  }> = [
    {
      field: 'customLogoDataUrl',
      label: 'Organization Logo',
      hint: 'Replaces the center green emblem (PNG/WebP with transparent background works best).',
    },
    {
      field: 'customSealDataUrl',
      label: 'Official Seal Stamp',
      hint: 'Replaces the circular emerald seal at bottom center.',
    },
    {
      field: 'customSignatureDataUrl',
      label: 'Authorized Signature',
      hint: 'Replaces cursive signature text above “Authorized Signatory”.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0b3b32]">Organization & QR Settings</h1>
        <p className="text-sm text-[#576d66] mt-0.5">
          Configure issuer branding, signatory details, legal footer metadata, and the public URL encoded inside every QR code.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-2xl bg-white border border-[#dfe7e3] p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4b625a]">
            Issuer Identity & Legal Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Display Organization Name *
              </label>
              <input
                required
                value={form.organizationName}
                onChange={(e) => setField('organizationName', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Full Legal Name (under signature) *
              </label>
              <input
                required
                value={form.legalName}
                onChange={(e) => setField('legalName', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Presented-By Subtitle *
              </label>
              <input
                required
                value={form.subtitleText}
                onChange={(e) => setField('subtitleText', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">CIN</label>
              <input
                value={form.cin ?? ''}
                onChange={(e) => setField('cin', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Startup India Recognition ID
              </label>
              <input
                value={form.recognitionInfo ?? ''}
                onChange={(e) => setField('recognitionInfo', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Date of Establishment
              </label>
              <input
                value={form.establishmentDate ?? ''}
                onChange={(e) => setField('establishmentDate', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                AICTE / Portal Registration Status
              </label>
              <input
                value={form.portalStatus ?? ''}
                onChange={(e) => setField('portalStatus', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Signatory Name *
              </label>
              <input
                required
                value={form.signatoryName}
                onChange={(e) => setField('signatoryName', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Signatory Title *
              </label>
              <input
                required
                value={form.signatoryTitle}
                onChange={(e) => setField('signatoryTitle', e.target.value)}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-[#213e36] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.showTopBadges}
              onChange={(e) => setField('showTopBadges', e.target.checked)}
              className="rounded"
            />
            Display top recognition badges row on certificates
          </label>
        </div>

        {/* Public QR Base URL */}
        <div className="rounded-2xl bg-white border border-[#dfe7e3] p-6 space-y-3 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4b625a] flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#c59b38]" />
            QR Code Public Verification Base URL
          </h2>
          <input
            required
            value={form.publicBaseUrl}
            onChange={(e) => setField('publicBaseUrl', e.target.value)}
            placeholder="https://verify.yourcompany.com"
            className="w-full rounded-xl border border-[#cfd9d4] px-3.5 py-2.5 text-sm font-mono"
          />
          <p className="text-xs text-[#597069] leading-relaxed">
            Every QR code encodes <code>{form.publicBaseUrl.replace(/\/+$/, '')}/verify/&lt;CERT_ID&gt;</code>. When testing from a <strong>phone camera on the same Wi-Fi</strong>, set this to your computer&apos;s LAN IP (for example <code>http://192.168.1.10:5173</code>) instead of <code>localhost</code>. In production, use your HTTPS domain.
          </p>
        </div>

        {/* Brand Asset Uploads */}
        <div className="rounded-2xl bg-white border border-[#dfe7e3] p-6 space-y-4 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4b625a]">
            Optional Custom Graphics (Logo, Seal, Signature)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {uploadCards.map(({ field, label, hint }) => {
              const current = form[field];
              return (
                <div
                  key={field}
                  className="rounded-xl border border-[#dce5e1] bg-[#f8fbfa] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#0b3b32]">{label}</div>
                    <p className="text-[11px] text-[#5e746d] mt-1">{hint}</p>
                    {current && (
                      <div className="mt-3 rounded-lg bg-white border border-[#e0e8e4] p-2 flex items-center justify-center h-20">
                        <img src={current} alt={label} className="max-h-16 object-contain" />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#c8d4cf] text-xs font-semibold text-[#0b3b32] hover:bg-[#edf3f0] cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5" />
                      {current ? 'Replace' : 'Upload'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handleUpload(field)}
                      />
                    </label>
                    {current && (
                      <button
                        type="button"
                        onClick={() => setField(field, null)}
                        className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                        title="Reset to default vector artwork"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] disabled:opacity-60 transition cursor-pointer shadow-xs"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving Settings…' : 'Save Organization Settings'}
        </button>
      </form>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl bg-white border border-[#dfe7e3] p-6 space-y-4 shadow-xs"
      >
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#4b625a] flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#c59b38]" />
          Admin Account Password
        </h2>
        {pwError && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            {pwError}
          </div>
        )}
        {pwMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {pwMsg}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
              Current Password *
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
              New Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={pwSaving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] disabled:opacity-60 transition cursor-pointer"
        >
          <KeyRound className="w-4 h-4" />
          {pwSaving ? 'Updating…' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};
