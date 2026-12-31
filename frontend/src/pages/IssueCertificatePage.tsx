import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Building2,
  Code2,
  Globe2,
  GraduationCap,
  Save,
  Sparkles,
} from 'lucide-react';
import { api } from '../api';
import { CertificateCanvas } from '../components/CertificateCanvas';
import { CertificateModal } from '../components/CertificateModal';
import type {
  CertificateCategory,
  CertificatePayload,
  CertificateRecord,
  OrganizationSettings,
  StudentType,
} from '../types';
import { resolveCompletionPhrase, resolveTemplateDescription } from '../utils/exportCertificate';

interface IssueCertificatePageProps {
  organization: OrganizationSettings;
}

const DEFAULT_INSTITUTION =
  'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)';

const todayIso = () => new Date().toISOString().slice(0, 10);

function categoryIcon(code: string) {
  switch (code) {
    case 'INTERNSHIP':
      return Briefcase;
    case 'COURSE_COMPLETION':
      return GraduationCap;
    case 'PROJECT_COMPLETION':
      return Code2;
    default:
      return Award;
  }
}

export const IssueCertificatePage: React.FC<IssueCertificatePageProps> = ({
  organization,
}) => {
  const { id } = useParams();
  const editingId = id ? Number(id) : null;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [categories, setCategories] = useState<CertificateCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issuedCert, setIssuedCert] = useState<CertificateRecord | null>(null);
  const [existingCode, setExistingCode] = useState<string | null>(null);

  const [form, setForm] = useState({
    categoryId: 0,
    studentType: (searchParams.get('studentType') === 'OUTSIDE_INSTITUTE'
      ? 'OUTSIDE_INSTITUTE'
      : 'INSIDE_INSTITUTE') as StudentType,
    studentName: '',
    rollNumber: '',
    studentEmail: '',
    phone: '',
    institution:
      searchParams.get('studentType') === 'OUTSIDE_INSTITUTE'
        ? ''
        : DEFAULT_INSTITUTION,
    department: '',
    programTitle: '',
    shortProgramName: '',
    projectTitle: '',
    mentorName: organization.signatoryName || '',
    durationLabel: 'One Week',
    grade: '',
    startDate: todayIso(),
    endDate: todayIso(),
    issueDate: todayIso(),
    descriptionOverride: '',
    customCertificateCode: '',
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const cats = await api.getCategories(!editingId);
        if (!active) return;
        setCategories(cats);

        if (editingId) {
          const existing = await api.getCertificate(editingId);
          if (!active) return;
          setExistingCode(existing.certificateCode);
          setForm({
            categoryId: existing.categoryId,
            studentType: existing.studentType ?? 'INSIDE_INSTITUTE',
            studentName: existing.studentName,
            rollNumber: existing.rollNumber ?? '',
            studentEmail: existing.studentEmail ?? '',
            phone: existing.phone ?? '',
            institution: existing.institution ?? '',
            department: existing.department ?? '',
            programTitle: existing.programTitle,
            shortProgramName: existing.shortProgramName ?? '',
            projectTitle: existing.projectTitle ?? '',
            mentorName: existing.mentorName ?? '',
            durationLabel: existing.durationLabel ?? '',
            grade: existing.grade ?? '',
            startDate: existing.startDate,
            endDate: existing.endDate,
            issueDate: existing.issueDate,
            descriptionOverride: existing.descriptionOverride ?? '',
            customCertificateCode: '',
          });
        } else {
          const paramCat = Number(searchParams.get('categoryId'));
          const chosen =
            cats.find((c) => c.id === paramCat) ?? cats[0] ?? null;
          if (chosen) {
            setForm((prev) => ({
              ...prev,
              categoryId: chosen.id,
              durationLabel:
                chosen.code === 'INTERNSHIP'
                  ? '8 Weeks'
                  : chosen.code === 'COURSE_COMPLETION'
                    ? '6 Weeks'
                    : chosen.code === 'PROJECT_COMPLETION'
                      ? '12 Weeks'
                      : 'One Week',
            }));
          }
        }
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Failed to load form');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [editingId, searchParams]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === form.categoryId) ?? categories[0] ?? null,
    [categories, form.categoryId],
  );

  const previewDescription = useMemo(() => {
    if (form.descriptionOverride.trim()) return form.descriptionOverride.trim();
    if (!activeCategory) return '';
    return resolveTemplateDescription(activeCategory.descriptionTemplate, {
      programName: form.shortProgramName.trim() || form.programTitle.trim() || 'Program Name',
      programTitle: form.programTitle.trim() || 'Program Title',
      organizationName: organization.organizationName,
      studentName: form.studentName.trim() || 'Student Name',
      duration: form.durationLabel.trim(),
      categoryName: activeCategory.name,
      grade: form.grade.trim(),
      projectName: form.projectTitle.trim(),
    });
  }, [activeCategory, form, organization.organizationName]);

  const previewCode =
    existingCode ||
    form.customCertificateCode.trim().toUpperCase() ||
    `${activeCategory?.idPrefix ?? 'NHT'}${new Date().getFullYear().toString().slice(-2)}XXX`;

  const previewVerifyUrl = `${(organization.publicBaseUrl || window.location.origin).replace(/\/+$/, '')}/verify/${previewCode}`;

  const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleStudentTypePick = (nextType: StudentType) => {
    setForm((prev) => ({
      ...prev,
      studentType: nextType,
      institution:
        nextType === 'OUTSIDE_INSTITUTE'
          ? prev.institution === DEFAULT_INSTITUTION
            ? ''
            : prev.institution
          : prev.institution || DEFAULT_INSTITUTION,
    }));
  };

  const handleCategoryPick = (cat: CertificateCategory) => {
    setForm((prev) => ({
      ...prev,
      categoryId: cat.id,
      durationLabel:
        prev.durationLabel ||
        (cat.code === 'INTERNSHIP'
          ? '8 Weeks'
          : cat.code === 'COURSE_COMPLETION'
            ? '6 Weeks'
            : cat.code === 'PROJECT_COMPLETION'
              ? '12 Weeks'
              : 'One Week'),
    }));
  };

  const fillSample = () => {
    const cat = activeCategory;
    if (cat?.code === 'INTERNSHIP') {
      setForm((p) => ({
        ...p,
        studentName: 'KARTHIK REDDY M',
        rollNumber: '23AK1A0542',
        studentEmail: 'karthik.m@example.edu',
        department: 'Computer Science & Engineering',
        programTitle: 'FULL STACK JAVA & REACT DEVELOPMENT',
        shortProgramName: 'Full Stack Java & React',
        projectTitle: 'Smart Campus Analytics Portal',
        durationLabel: '8 Weeks',
        grade: 'A+',
      }));
    } else if (cat?.code === 'PROJECT_COMPLETION') {
      setForm((p) => ({
        ...p,
        studentName: 'ARJUN KUMAR N',
        rollNumber: '23AK1A0511',
        studentEmail: 'arjun.n@example.edu',
        department: 'AI & Data Science',
        programTitle: 'QR-SIGNED ACADEMIC CREDENTIAL VAULT',
        shortProgramName: 'Academic Credential Vault',
        projectTitle: 'End-to-End Spring Boot & React Verification System',
        durationLabel: '12 Weeks',
        grade: 'O (Outstanding)',
      }));
    } else {
      setForm((p) => ({
        ...p,
        studentName: 'PAVANI B',
        rollNumber: '24AK1A2584',
        studentEmail: 'pavani.b@example.edu',
        department: 'Computer Science & Engineering',
        programTitle: 'ARTIFICIAL INTELLIGENCE (AI & DEVOPS)',
        shortProgramName: 'AI & DevOps',
        durationLabel: 'One Week',
        grade: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.categoryId) {
      setError('Please select a certificate category.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const payload: CertificatePayload = {
        categoryId: form.categoryId,
        studentType: form.studentType,
        studentName: form.studentName.trim(),
        rollNumber: form.rollNumber.trim() || undefined,
        studentEmail: form.studentEmail.trim() || undefined,
        phone: form.phone.trim() || undefined,
        institution: form.institution.trim() || undefined,
        department: form.department.trim() || undefined,
        programTitle: form.programTitle.trim(),
        shortProgramName: form.shortProgramName.trim() || undefined,
        projectTitle: form.projectTitle.trim() || undefined,
        mentorName: form.mentorName.trim() || undefined,
        durationLabel: form.durationLabel.trim() || undefined,
        grade: form.grade.trim() || undefined,
        startDate: form.startDate,
        endDate: form.endDate,
        issueDate: form.issueDate || undefined,
        descriptionOverride: form.descriptionOverride.trim() || undefined,
        customCertificateCode: !editingId && form.customCertificateCode.trim()
          ? form.customCertificateCode.trim()
          : undefined,
      };
      const result = editingId
        ? await api.updateCertificate(editingId, payload)
        : await api.issueCertificate(payload);
      setIssuedCert(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save certificate.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="h-96 rounded-2xl bg-white border border-[#e0e8e4] animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0b3b32]">
            {editingId ? `Edit Certificate (${existingCode ?? ''})` : 'Issue New Certificate'}
          </h1>
          <p className="text-sm text-[#576d66] mt-0.5">
            Choose a category and enter student details. A unique ID and scannable QR code are generated automatically.
          </p>
        </div>
        {!editingId && (
          <button
            type="button"
            onClick={fillSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#c59b38] bg-[#fcf8ec] text-[#755512] text-xs font-bold hover:bg-[#f4ebd0] transition cursor-pointer self-start"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Fill Sample Details
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 2xl:grid-cols-[440px_1fr] gap-6 items-start">
        {/* Form column */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-[#dfe7e3] p-5 space-y-5 shadow-xs min-w-0"
        >
          {/* Student group selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4b625a] mb-2">
              1. Student Group
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleStudentTypePick('INSIDE_INSTITUTE')}
                className={`rounded-xl px-3 py-2.5 border text-left transition flex items-center gap-2.5 cursor-pointer ${
                  form.studentType === 'INSIDE_INSTITUTE'
                    ? 'border-[#0b3b32] bg-[#0b3b32] text-white shadow-xs'
                    : 'border-[#d8e2dd] bg-[#f9fbfa] text-[#173a31] hover:border-[#b58c32]'
                }`}
              >
                <Building2
                  className={`w-4 h-4 shrink-0 ${
                    form.studentType === 'INSIDE_INSTITUTE' ? 'text-[#e6cd7c]' : 'text-[#0b3b32]'
                  }`}
                />
                <span className="text-xs font-bold leading-tight">Inside Institute</span>
              </button>
              <button
                type="button"
                onClick={() => handleStudentTypePick('OUTSIDE_INSTITUTE')}
                className={`rounded-xl px-3 py-2.5 border text-left transition flex items-center gap-2.5 cursor-pointer ${
                  form.studentType === 'OUTSIDE_INSTITUTE'
                    ? 'border-[#8c6416] bg-[#8c6416] text-white shadow-xs'
                    : 'border-[#d8e2dd] bg-[#f9fbfa] text-[#173a31] hover:border-[#b58c32]'
                }`}
              >
                <Globe2
                  className={`w-4 h-4 shrink-0 ${
                    form.studentType === 'OUTSIDE_INSTITUTE' ? 'text-[#f8e7ac]' : 'text-[#8c6416]'
                  }`}
                />
                <span className="text-xs font-bold leading-tight">Outside Institute</span>
              </button>
            </div>
          </div>

          {/* Category selector */}
          <div className="pt-2 border-t border-[#ebf0ee]">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4b625a] mb-2">
              2. Certificate Category
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {categories.map((cat) => {
                const Icon = categoryIcon(cat.code);
                const active = cat.id === form.categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryPick(cat)}
                    className={`rounded-xl p-3 border text-left transition cursor-pointer ${
                      active
                        ? 'border-[#0b3b32] bg-[#0b3b32] text-white shadow-xs'
                        : 'border-[#d8e2dd] bg-[#f9fbfa] text-[#173a31] hover:border-[#b58c32]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-4 h-4 ${active ? 'text-[#e6cd7c]' : 'text-[#0b3b32]'}`} />
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          active ? 'bg-white/15 text-[#e6cd7c]' : 'bg-[#e7efec] text-[#3f5b52]'
                        }`}
                      >
                        {cat.idPrefix}
                      </span>
                    </div>
                    <div className="text-xs font-bold mt-2 leading-tight">{cat.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Student details */}
          <div className="space-y-3 pt-2 border-t border-[#ebf0ee]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#4b625a]">
              3. Student Details
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Student Full Name *
                </label>
                <input
                  required
                  value={form.studentName}
                  onChange={(e) => setField('studentName', e.target.value)}
                  placeholder="e.g. PAVANI B"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Roll / Reg Number
                </label>
                <input
                  value={form.rollNumber}
                  onChange={(e) => setField('rollNumber', e.target.value)}
                  placeholder="e.g. 24AK1A2584"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Department
                </label>
                <input
                  value={form.department}
                  onChange={(e) => setField('department', e.target.value)}
                  placeholder="e.g. CSE"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Student Email
                </label>
                <input
                  type="email"
                  value={form.studentEmail}
                  onChange={(e) => setField('studentEmail', e.target.value)}
                  placeholder="student@college.edu"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Phone (Optional)
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+91 ..."
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
            </div>
          </div>

          {/* Program details */}
          <div className="space-y-3 pt-2 border-t border-[#ebf0ee]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#4b625a]">
              4. Program & Institution
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Course / Internship / Project Title *
              </label>
              <input
                required
                value={form.programTitle}
                onChange={(e) => setField('programTitle', e.target.value)}
                placeholder="e.g. ARTIFICIAL INTELLIGENCE (AI & DEVOPS)"
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Short Name (in body text)
                </label>
                <input
                  value={form.shortProgramName}
                  onChange={(e) => setField('shortProgramName', e.target.value)}
                  placeholder="e.g. AI & DevOps"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Duration
                </label>
                <input
                  value={form.durationLabel}
                  onChange={(e) => setField('durationLabel', e.target.value)}
                  placeholder="e.g. 8 Weeks / One Week"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Project Title (Optional)
                </label>
                <input
                  value={form.projectTitle}
                  onChange={(e) => setField('projectTitle', e.target.value)}
                  placeholder="Shown on certificate & QR page"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Grade / Score (Optional)
                </label>
                <input
                  value={form.grade}
                  onChange={(e) => setField('grade', e.target.value)}
                  placeholder="e.g. A+ / Distinction"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Institution / College Name (Optional)
              </label>
              <input
                value={form.institution}
                onChange={(e) => setField('institution', e.target.value)}
                placeholder={
                  form.studentType === 'OUTSIDE_INSTITUTE'
                    ? 'Optional — enter external college or organization'
                    : 'Optional — leave blank to omit from certificate'
                }
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) => setField('startDate', e.target.value)}
                  className="w-full rounded-xl border border-[#cfd9d4] px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  End Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.endDate}
                  onChange={(e) => setField('endDate', e.target.value)}
                  className="w-full rounded-xl border border-[#cfd9d4] px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Issue Date
                </label>
                <input
                  type="date"
                  value={form.issueDate}
                  onChange={(e) => setField('issueDate', e.target.value)}
                  className="w-full rounded-xl border border-[#cfd9d4] px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                  Mentor / Guide Name
                </label>
                <input
                  value={form.mentorName}
                  onChange={(e) => setField('mentorName', e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                />
              </div>
              {!editingId && (
                <div>
                  <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                    Custom Cert ID (Optional)
                  </label>
                  <input
                    value={form.customCertificateCode}
                    onChange={(e) => setField('customCertificateCode', e.target.value)}
                    placeholder="Auto-generated if blank"
                    className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
                Custom Body Text Override (Optional)
              </label>
              <textarea
                rows={2}
                value={form.descriptionOverride}
                onChange={(e) => setField('descriptionOverride', e.target.value)}
                placeholder="Leave blank to use category template wording automatically."
                className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
              />
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] disabled:opacity-60 transition cursor-pointer shadow-xs"
            >
              <Save className="w-4 h-4" />
              {submitting
                ? 'Saving Certificate…'
                : editingId
                  ? 'Save Changes'
                  : 'Issue Certificate & Generate QR'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => navigate('/certificates')}
                className="px-4 py-3 rounded-xl border border-[#cfd9d4] text-sm font-semibold text-[#24453c] hover:bg-[#f2f6f4] cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Live Preview column */}
        <div className="2xl:sticky 2xl:top-6 space-y-3 min-w-0">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold uppercase tracking-wider text-[#4b625a]">
              Live Certificate Preview (A4 Landscape)
            </div>
            <span className="text-xs font-mono text-[#0b3b32] bg-white border border-[#d6e0dc] px-2.5 py-1 rounded-full">
              ID: {previewCode}
            </span>
          </div>
          <div className="rounded-2xl overflow-hidden border border-[#d4ddd9] cert-shadow bg-white">
            <CertificateCanvas
              organization={organization}
              data={{
                certificateCode: previewCode,
                verifyUrl: previewVerifyUrl,
                certificateHeading: activeCategory?.certificateHeading ?? 'CERTIFICATE OF PARTICIPATION',
                completionPhrase:
                  resolveCompletionPhrase(activeCategory?.completionPhrase ?? 'FOR SUCCESSFULLY COMPLETING COURSE ON', form.durationLabel),
                studentName: form.studentName || 'STUDENT NAME',
                rollNumber: form.rollNumber || undefined,
                programTitle: form.programTitle || 'PROGRAM / COURSE TITLE',
                descriptionText: previewDescription,
                institution: form.institution.trim() || null,
                startDate: form.startDate,
                endDate: form.endDate,
                projectTitle: form.projectTitle || undefined,
                grade: form.grade || undefined,
                mentorName: form.mentorName || undefined,
              }}
            />
          </div>
          <p className="text-xs text-[#5d736c]">
            Tip: After clicking <strong>Issue Certificate &amp; Generate QR</strong>, the live QR code updates to link directly to the student&apos;s verified details page at <code className="bg-white px-1.5 py-0.5 rounded border border-[#dce4e0]">/verify/&lt;CERT_ID&gt;</code>.
          </p>
        </div>
      </div>

      {issuedCert && (
        <CertificateModal
          certificate={issuedCert}
          organization={organization}
          title={editingId ? 'Certificate Updated Successfully' : 'Certificate Issued — QR Code Ready!'}
          onClose={() => {
            setIssuedCert(null);
            if (editingId) navigate('/certificates');
          }}
        />
      )}
    </div>
  );
};
