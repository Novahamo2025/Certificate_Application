import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Eye, FileSpreadsheet, Files, Printer, Upload, X } from 'lucide-react';
import type { WorkBook } from 'xlsx';
import { api } from '../api';
import { CertificateSheet } from '../components/CertificateCanvas';
import { CertificateModal } from '../components/CertificateModal';
import type {
  BulkStudentRow,
  CertificateCategory,
  CertificateRecord,
  OrganizationSettings,
  StudentType,
} from '../types';
import {
  EXCEL_ACCEPT_ATTR,
  downloadSampleExcelTemplate,
  isSupportedExcelFile,
  parseExcelSheet,
  readExcelWorkbook,
} from '../utils/bulkExcel';
import { formatDateRange } from '../utils/exportCertificate';

interface BulkIssuePageProps {
  organization: OrganizationSettings;
}

const PREVIEW_LIMIT = 50;

const todayIso = () => new Date().toISOString().slice(0, 10);

export const BulkIssuePage: React.FC<BulkIssuePageProps> = ({ organization }) => {
  const [categories, setCategories] = useState<CertificateCategory[]>([]);
  const [categoryId, setCategoryId] = useState(0);
  const [studentType, setStudentType] = useState<StudentType>('INSIDE_INSTITUTE');
  const [institution, setInstitution] = useState(
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
  );
  const [programTitle, setProgramTitle] = useState('ARTIFICIAL INTELLIGENCE (AI & DEVOPS)');
  const [shortProgramName, setShortProgramName] = useState('AI & DevOps');
  const [mentorName, setMentorName] = useState(organization.signatoryName || '');
  const [durationLabel, setDurationLabel] = useState('One Week');
  const [startDate, setStartDate] = useState(todayIso());
  const [endDate, setEndDate] = useState(todayIso());
  const [workbook, setWorkbook] = useState<WorkBook | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [parsedRows, setParsedRows] = useState<BulkStudentRow[]>([]);
  const [skippedRows, setSkippedRows] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issued, setIssued] = useState<CertificateRecord[]>([]);
  const [selected, setSelected] = useState<CertificateRecord | null>(null);

  useEffect(() => {
    api.getCategories(true).then((cats) => {
      setCategories(cats);
      if (cats[0]) setCategoryId(cats[0].id);
    });
  }, []);

  const clearUploadedFile = () => {
    setWorkbook(null);
    setUploadedFileName(null);
    setSelectedSheet('');
    setParsedRows([]);
    setSkippedRows(0);
  };

  const loadExcelFile = async (file: File) => {
    if (!isSupportedExcelFile(file.name)) {
      clearUploadedFile();
      setError('Please upload a valid Excel file (.xlsx or .xls).');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const wb = readExcelWorkbook(buffer);
      const firstSheet = wb.SheetNames[0];
      const result = parseExcelSheet(wb, firstSheet);

      setWorkbook(wb);
      setUploadedFileName(file.name);
      setSelectedSheet(firstSheet);
      setParsedRows(result.students);
      setSkippedRows(result.skippedRows);
      setError(
        result.students.length === 0
          ? 'No valid student rows were found in the selected worksheet. Ensure studentName is filled.'
          : null,
      );
    } catch (err) {
      clearUploadedFile();
      setError(
        err instanceof Error
          ? err.message
          : 'Could not read the Excel file. Please verify it is a valid .xlsx or .xls workbook.',
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await loadExcelFile(file);
  };

  const handleSheetChange = (sheetName: string) => {
    if (!workbook) return;
    try {
      const result = parseExcelSheet(workbook, sheetName);
      setSelectedSheet(sheetName);
      setParsedRows(result.students);
      setSkippedRows(result.skippedRows);
      setError(
        result.students.length === 0
          ? `No valid student rows were found in worksheet "${sheetName}".`
          : null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read worksheet.');
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await loadExcelFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedRows.length === 0) {
      setError('Upload an Excel file (.xlsx or .xls) with at least one valid student row.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.bulkIssue({
        categoryId,
        studentType,
        institution: institution.trim() || undefined,
        programTitle: programTitle.trim(),
        shortProgramName: shortProgramName.trim() || undefined,
        mentorName: mentorName.trim() || undefined,
        durationLabel: durationLabel.trim() || undefined,
        startDate,
        endDate,
        students: parsedRows,
      });
      setIssued(res.certificates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk issuance failed');
    } finally {
      setSubmitting(false);
    }
  };

  const orgFooterText = [
    organization.cin ? `CIN: ${organization.cin}` : null,
    organization.recognitionInfo ? `Startup India Recognition: ${organization.recognitionInfo}` : null,
    organization.establishmentDate ? `Date of Establishment: ${organization.establishmentDate}` : null,
    organization.portalStatus ? `AICTE Internship Portal: ${organization.portalStatus}` : null,
  ]
    .filter(Boolean)
    .join(' | ');

  const previewRows = parsedRows.slice(0, PREVIEW_LIMIT);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0b3b32]">Bulk Certificate Issuance</h1>
        <p className="text-sm text-[#576d66] mt-0.5">
          Issue certificates for an entire workshop batch, internship cohort, or course class from an
          Excel (.xlsx or .xls) file.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#dfe7e3] p-6 space-y-5 shadow-xs"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Category *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.idPrefix})
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
              Program / Course / Workshop Title *
            </label>
            <input
              required
              value={programTitle}
              onChange={(e) => setProgramTitle(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Student Group *</label>
            <select
              value={studentType}
              onChange={(e) => {
                const next = e.target.value as StudentType;
                setStudentType(next);
                if (next === 'OUTSIDE_INSTITUTE') {
                  setInstitution('');
                }
              }}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm bg-white"
            >
              <option value="INSIDE_INSTITUTE">Inside Institute Students</option>
              <option value="OUTSIDE_INSTITUTE">Outside Institute Students</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">
              Institution (Optional)
            </label>
            <input
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Optional — leave blank to omit"
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Short Name</label>
            <input
              value={shortProgramName}
              onChange={(e) => setShortProgramName(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Duration</label>
            <input
              value={durationLabel}
              onChange={(e) => setDurationLabel(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Start Date *</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">End Date *</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-[#2d4a42] mb-1">Mentor / Guide</label>
            <input
              value={mentorName}
              onChange={(e) => setMentorName(e.target.value)}
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#4b625a]">
              Student Rows (Excel: student Name, roll Number, email, phone, department, project Title,
              grade, INSIDE/OUTSIDE, institution)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={downloadSampleExcelTemplate}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c8d4cf] bg-white text-xs font-semibold text-[#0b3b32] hover:bg-[#edf3f0] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download sample .xlsx
              </button>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0b3b32] bg-[#0b3b32] text-xs font-semibold text-white hover:bg-[#135043] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Excel file
                <input
                  type="file"
                  accept={EXCEL_ACCEPT_ATTR}
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-5 transition ${
              isDragging
                ? 'border-[#0b3b32] bg-[#edf3f0]'
                : 'border-[#cfd9d4] bg-[#f7faf8]'
            }`}
          >
            {uploadedFileName ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-[#0b3b32] flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#112721] truncate">
                      {uploadedFileName}
                    </div>
                    <div className="text-xs text-[#576d66]">
                      {selectedSheet ? `Worksheet: "${selectedSheet}"` : 'Workbook loaded'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {workbook && workbook.SheetNames.length > 1 && (
                    <select
                      aria-label="Select worksheet"
                      value={selectedSheet}
                      onChange={(e) => handleSheetChange(e.target.value)}
                      className="rounded-lg border border-[#cfd9d4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#112721]"
                    >
                      {workbook.SheetNames.map((name) => (
                        <option key={name} value={name}>
                          Sheet: {name}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      clearUploadedFile();
                      setError(null);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#cfd9d4] bg-white text-xs font-semibold text-[#4b625a] hover:bg-red-50 hover:text-red-700 hover:border-red-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-3">
                <FileSpreadsheet className="w-8 h-8 text-[#0b3b32]/65 mx-auto mb-2" />
                <div className="text-sm font-semibold text-[#112721]">
                  Drag and drop an Excel file here, or click “Upload Excel file”
                </div>
                <p className="text-xs text-[#576d66] mt-1">
                  Accepted formats: <strong>.xlsx</strong>, <strong>.xls</strong>. Header row is
                  optional if columns follow the standard order above.
                </p>
              </div>
            )}
          </div>

          {skippedRows > 0 && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
              Skipped <strong>{skippedRows}</strong> row(s) missing a student name.
            </div>
          )}

          {parsedRows.length > 0 && (
            <div className="rounded-xl border border-[#dfe7e3] overflow-hidden">
              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-[#f2f6f4] text-[#3e564e] uppercase tracking-wider sticky top-0">
                    <tr>
                      <th className="px-3 py-2 font-semibold">#</th>
                      <th className="px-3 py-2 font-semibold">Student Name</th>
                      <th className="px-3 py-2 font-semibold">Roll No.</th>
                      <th className="px-3 py-2 font-semibold">Email</th>
                      <th className="px-3 py-2 font-semibold">Phone</th>
                      <th className="px-3 py-2 font-semibold">Department</th>
                      <th className="px-3 py-2 font-semibold">Institution</th>
                      <th className="px-3 py-2 font-semibold">Project Title</th>
                      <th className="px-3 py-2 font-semibold">Grade</th>
                      <th className="px-3 py-2 font-semibold">Group</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ebf0ee] bg-white">
                    {previewRows.map((row, idx) => (
                      <tr key={`${row.studentName}-${row.rollNumber ?? ''}-${idx}`}>
                        <td className="px-3 py-2 text-[#647871] font-mono">{idx + 1}</td>
                        <td className="px-3 py-2 font-semibold text-[#112721]">
                          {row.studentName}
                        </td>
                        <td className="px-3 py-2 font-mono text-[#3e564e]">
                          {row.rollNumber || '—'}
                        </td>
                        <td className="px-3 py-2 text-[#3e564e]">{row.studentEmail || '—'}</td>
                        <td className="px-3 py-2 font-mono text-[#3e564e]">{row.phone || '—'}</td>
                        <td className="px-3 py-2 text-[#3e564e]">{row.department || '—'}</td>
                        <td
                          className="px-3 py-2 text-[#3e564e] max-w-[220px] truncate"
                          title={row.institution || institution.trim() || undefined}
                        >
                          {row.institution ? (
                            row.institution
                          ) : institution.trim() ? (
                            <span className="text-[#80958e]">{institution.trim()} (default)</span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-3 py-2 text-[#3e564e]">{row.projectTitle || '—'}</td>
                        <td className="px-3 py-2 text-[#3e564e]">{row.grade || '—'}</td>
                        <td className="px-3 py-2 text-[#3e564e]">
                          {(row.studentType ?? studentType) === 'OUTSIDE_INSTITUTE'
                            ? 'Outside'
                            : 'Inside'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsedRows.length > PREVIEW_LIMIT && (
                <div className="px-3 py-2 bg-[#f7faf8] border-t border-[#dfe7e3] text-xs text-[#576d66]">
                  Showing first {PREVIEW_LIMIT} of {parsedRows.length} rows in preview. All{' '}
                  <strong>{parsedRows.length}</strong> rows will be issued.
                </div>
              )}
            </div>
          )}

          <div className="text-xs text-[#576d66]">
            Parsed <strong>{parsedRows.length}</strong> valid student row(s).
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || parsedRows.length === 0}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0b3b32] text-white text-sm font-bold hover:bg-[#135043] disabled:opacity-60 transition cursor-pointer"
        >
          <Files className="w-4 h-4" />
          {submitting
            ? 'Issuing Batch…'
            : `Issue ${parsedRows.length} Certificate(s) with QR Codes`}
        </button>
      </form>

      {issued.length > 0 && (
        <div className="rounded-2xl bg-white border border-emerald-200 overflow-hidden shadow-xs">
          <div className="px-5 py-4 bg-emerald-50 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-emerald-900">
                Issued {issued.length} Certificate(s) Successfully!
              </h2>
              <p className="text-xs text-emerald-800 mt-0.5">
                Every certificate has its own unique ID and scannable QR verification page.
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b3b32] text-white text-xs font-bold hover:bg-[#135043] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print All ({issued.length})
            </button>
          </div>
          <div className="divide-y divide-[#ebf0ee]">
            {issued.map((c) => (
              <div key={c.id} className="px-5 py-3 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold text-[#0b3b32] mr-3">
                    {c.certificateCode}
                  </span>
                  <span className="font-semibold text-[#112721]">{c.studentName}</span>
                  {c.rollNumber && (
                    <span className="text-xs text-[#647871] ml-2 font-mono">({c.rollNumber})</span>
                  )}
                </div>
                <button
                  onClick={() => setSelected(c)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cfd9d4] text-xs font-semibold text-[#0b3b32] hover:bg-[#edf3f0] cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View & QR
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <CertificateModal
          certificate={selected}
          organization={organization}
          onClose={() => setSelected(null)}
        />
      )}

      {issued.length > 0 &&
        createPortal(
          <div className="hidden print:block">
            {issued.map((cert) => {
              const heading = cert.certificateHeading.toUpperCase();
              const headingSize = heading.length > 31 ? 30 : heading.length > 26 ? 33 : 37;
              const studentDisplay = cert.rollNumber?.trim()
                ? `${cert.studentName.toUpperCase()} (${cert.rollNumber.trim().toUpperCase()})`
                : cert.studentName.toUpperCase();
              return (
                <div key={cert.id} className="print-batch-page">
                  <CertificateSheet
                    organization={organization}
                    data={{
                      certificateCode: cert.certificateCode,
                      verifyUrl: cert.verifyUrl,
                      certificateHeading: cert.certificateHeading,
                      completionPhrase: cert.completionPhrase,
                      studentName: cert.studentName,
                      rollNumber: cert.rollNumber,
                      programTitle: cert.programTitle,
                      descriptionText: cert.descriptionText,
                      institution: cert.institution,
                      startDate: cert.startDate,
                      endDate: cert.endDate,
                      projectTitle: cert.projectTitle,
                      grade: cert.grade,
                      mentorName: cert.mentorName,
                      status: cert.status,
                    }}
                    heading={heading}
                    headingSize={headingSize}
                    studentDisplay={studentDisplay}
                    dateRange={formatDateRange(cert.startDate, cert.endDate)}
                    orgFooterText={orgFooterText}
                  />
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
};
