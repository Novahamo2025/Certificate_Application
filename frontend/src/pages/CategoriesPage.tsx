import React, { useEffect, useState } from 'react';
import { FolderPlus, Pencil, X } from 'lucide-react';
import { api } from '../api';
import type { CategoryPayload, CertificateCategory } from '../types';

const EMPTY_FORM: CategoryPayload = {
  code: '',
  name: '',
  certificateHeading: '',
  completionPhrase: '',
  descriptionTemplate:
    'In recognition of active participation and successful completion of the {programName} conducted by {organizationName}.',
  idPrefix: 'NHTX',
  accentColor: '#0d4a3e',
  active: true,
};

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<CertificateCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CertificateCategory | null>(null);
  const [form, setForm] = useState<CategoryPayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .getCategories(false)
      .then(setCategories)
      .catch((e) => setError(e instanceof Error ? e.message : 'Unable to load categories'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: CertificateCategory) => {
    setEditing(cat);
    setForm({
      code: cat.code,
      name: cat.name,
      certificateHeading: cat.certificateHeading,
      completionPhrase: cat.completionPhrase,
      descriptionTemplate: cat.descriptionTemplate,
      idPrefix: cat.idPrefix,
      accentColor: cat.accentColor,
      active: cat.active,
      displayOrder: cat.displayOrder,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: CategoryPayload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        idPrefix: form.idPrefix.trim().toUpperCase(),
        certificateHeading: form.certificateHeading.trim().toUpperCase(),
        completionPhrase: form.completionPhrase.trim().toUpperCase(),
      };
      if (editing) {
        await api.updateCategory(editing.id, payload);
      } else {
        await api.createCategory(payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0b3b32]">Certificate Categories</h1>
          <p className="text-sm text-[#576d66] mt-0.5">
            Customize headings, wording templates, and ID prefixes for Internship, Course Completion, Project Completion, or any new category.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] transition cursor-pointer self-start"
        >
          <FolderPlus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {error && !modalOpen && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white border border-[#e0e8e4] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-2xl bg-white border border-[#dfe7e3] p-5 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg text-white"
                      style={{ backgroundColor: cat.accentColor || '#0d4a3e' }}
                    >
                      {cat.idPrefix}
                    </span>
                    <div>
                      <h2 className="font-bold text-[#0f2c24]">{cat.name}</h2>
                      <div className="text-[11px] font-mono text-[#647871]">{cat.code}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        cat.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {cat.active ? 'Active' : 'Hidden'}
                    </span>
                    <button
                      onClick={() => openEdit(cat)}
                      className="p-1.5 rounded-lg border border-[#d5dfdb] text-[#0b3b32] hover:bg-[#edf3f0] cursor-pointer"
                      aria-label={`Edit ${cat.name}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-[#f7faf8] border border-[#e4ece8] p-3 space-y-1">
                  <div className="text-[11px] font-bold text-[#9c7822] tracking-wider">
                    {cat.certificateHeading}
                  </div>
                  <div className="text-[11px] font-semibold text-[#1b3530]">
                    {cat.completionPhrase}
                  </div>
                  <div className="text-xs text-[#546b64] leading-relaxed">
                    {cat.descriptionTemplate}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#ebf0ee] text-xs text-[#5a7069] flex items-center justify-between">
                <span>
                  Certificates issued: <strong className="text-[#0b3b32]">{cat.certificateCount}</strong>
                </span>
                <span className="font-mono text-[11px]">
                  Example ID: {cat.idPrefix}26102
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#0b3b32]">
                {editing ? `Edit Category: ${editing.name}` : 'Create Certificate Category'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#5c726b] hover:bg-[#edf3f0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Display Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Hackathon Winner"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Code (UPPER_SNAKE) *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. HACKATHON"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">ID Prefix *</label>
                <input
                  required
                  value={form.idPrefix}
                  onChange={(e) => setForm((f) => ({ ...f, idPrefix: e.target.value.toUpperCase() }))}
                  placeholder="e.g. NHTH"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Badge Accent Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={form.accentColor}
                    onChange={(e) => setForm((f) => ({ ...f, accentColor: e.target.value }))}
                    className="w-11 h-9 rounded-lg border border-[#cfd9d4] cursor-pointer"
                  />
                  <input
                    value={form.accentColor}
                    onChange={(e) => setForm((f) => ({ ...f, accentColor: e.target.value }))}
                    className="flex-1 rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Certificate Heading *</label>
              <input
                required
                value={form.certificateHeading}
                onChange={(e) => setForm((f) => ({ ...f, certificateHeading: e.target.value }))}
                placeholder="e.g. CERTIFICATE OF ACHIEVEMENT"
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Completion Phrase *</label>
              <input
                required
                value={form.completionPhrase}
                onChange={(e) => setForm((f) => ({ ...f, completionPhrase: e.target.value }))}
                placeholder="e.g. FOR SUCCESSFULLY PARTICIPATING {DURATION} WORKSHOP ON"
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm"
              />
              <p className="text-[11px] text-[#5e746d] mt-1">
                Optional placeholder: <code>{'{DURATION}'}</code> (replaced by each certificate&apos;s Duration field).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Description Template *
              </label>
              <textarea
                required
                rows={3}
                value={form.descriptionTemplate}
                onChange={(e) => setForm((f) => ({ ...f, descriptionTemplate: e.target.value }))}
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-xs"
              />
              <p className="text-[11px] text-[#5e746d] mt-1">
                Placeholders: <code>{'{programName}'}</code>, <code>{'{programTitle}'}</code>, <code>{'{organizationName}'}</code>, <code>{'{studentName}'}</code>, <code>{'{duration}'}</code>, <code>{'{grade}'}</code>, <code>{'{projectName}'}</code>
              </p>
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#213e36] cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                className="rounded"
              />
              Active in issuance form
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#cfd9d4] text-sm font-semibold text-[#334f47] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving…' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
