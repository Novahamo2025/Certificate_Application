import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Ban,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { api } from '../api';
import { CertificateModal } from '../components/CertificateModal';
import type {
  CertificateCategory,
  CertificateRecord,
  CertificateStatus,
  OrganizationSettings,
  PageResponse,
  StudentType,
} from '../types';
import { formatDateIndian } from '../utils/exportCertificate';

interface CertificatesListPageProps {
  organization: OrganizationSettings;
}

export const CertificatesListPage: React.FC<CertificatesListPageProps> = ({
  organization,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<CertificateCategory[]>([]);
  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [categoryId, setCategoryId] = useState<number | null>(
    searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : null,
  );
  const [studentType, setStudentType] = useState<StudentType | ''>(
    (searchParams.get('studentType') === 'INSIDE_INSTITUTE' ||
      searchParams.get('studentType') === 'OUTSIDE_INSTITUTE')
      ? (searchParams.get('studentType') as StudentType)
      : '',
  );
  const [status, setStatus] = useState<CertificateStatus | ''>('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<CertificateRecord> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<CertificateRecord | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<CertificateRecord | null>(null);
  const [revokeReason, setRevokeReason] = useState('');

  useEffect(() => {
    api.getCategories(false).then(setCategories).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listCertificates({
        q,
        categoryId,
        status,
        studentType,
        page,
        size: 12,
      });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load certificates');
    } finally {
      setLoading(false);
    }
  }, [q, categoryId, status, studentType, page]);

  useEffect(() => {
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [load]);

  const handleStudentTypeFilter = (next: StudentType | '') => {
    setStudentType(next);
    setPage(0);
    const sp = new URLSearchParams(searchParams);
    if (next) sp.set('studentType', next);
    else sp.delete('studentType');
    setSearchParams(sp, { replace: true });
  };

  const handleCategoryFilter = (next: number | null) => {
    setCategoryId(next);
    setPage(0);
    const sp = new URLSearchParams(searchParams);
    if (next) sp.set('categoryId', String(next));
    else sp.delete('categoryId');
    setSearchParams(sp, { replace: true });
  };

  const handleRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revokeTarget || !revokeReason.trim()) return;
    try {
      await api.revokeCertificate(revokeTarget.id, revokeReason.trim());
      setRevokeTarget(null);
      setRevokeReason('');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke certificate');
    }
  };

  const handleRestore = async (cert: CertificateRecord) => {
    try {
      await api.restoreCertificate(cert.id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restore certificate');
    }
  };

  const handleDelete = async (cert: CertificateRecord) => {
    if (!window.confirm(`Permanently delete certificate ${cert.certificateCode} for ${cert.studentName}?`)) {
      return;
    }
    try {
      await api.deleteCertificate(cert.id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete certificate');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0b3b32]">Certificates Directory</h1>
          <p className="text-sm text-[#576d66] mt-0.5">
            Search, preview, print, download QR codes, revoke, or export issued student credentials.
          </p>
        </div>
        <div className="flex gap-2.5">
          <a
            href={api.exportCsvUrl({ q, categoryId, status, studentType })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#c8d4cf] bg-white text-xs font-bold text-[#143d33] hover:bg-[#edf3f0] transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </a>
          <Link
            to="/issue"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b3b32] text-white text-xs font-bold hover:bg-[#135043] transition"
          >
            + Issue New
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-[#dfe7e3] p-4 space-y-3 shadow-xs">
        {/* Student Group Tabs */}
        <div className="inline-flex rounded-xl bg-[#eef3f1] p-1 gap-1">
          {[
            { value: '' as const, label: 'All Students' },
            { value: 'INSIDE_INSTITUTE' as const, label: 'Inside Institute' },
            { value: 'OUTSIDE_INSTITUTE' as const, label: 'Outside Institute' },
          ].map((tab) => (
            <button
              key={tab.value || 'ALL'}
              onClick={() => handleStudentTypeFilter(tab.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                studentType === tab.value
                  ? 'bg-white text-[#0b3b32] shadow-xs'
                  : 'text-[#4d665e] hover:text-[#0b3b32]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6d827b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
              placeholder="Search student name, roll number, cert ID, program, or college…"
              className="w-full rounded-xl border border-[#cfd9d4] pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25 focus:border-[#0b3b32]"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as CertificateStatus | '');
              setPage(0);
            }}
            className="rounded-xl border border-[#cfd9d4] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0b3b32]/25"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active / Valid</option>
            <option value="REVOKED">Revoked</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleCategoryFilter(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              categoryId === null
                ? 'bg-[#0b3b32] text-white'
                : 'bg-[#eef3f1] text-[#35544b] hover:bg-[#dfe9e5]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                categoryId === cat.id
                  ? 'text-white shadow-xs'
                  : 'bg-[#eef3f1] text-[#35544b] hover:bg-[#dfe9e5]'
              }`}
              style={categoryId === cat.id ? { backgroundColor: cat.accentColor || '#0b3b32' } : undefined}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl bg-white border border-[#dfe7e3] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#f5f8f6] text-[11px] uppercase tracking-wider text-[#556b65]">
              <tr>
                <th className="px-3 py-3 font-semibold">Cert ID</th>
                <th className="px-3 py-3 font-semibold">Student</th>
                <th className="px-3 py-3 font-semibold">Group</th>
                <th className="px-3 py-3 font-semibold">Category</th>
                <th className="px-3 py-3 font-semibold">Program</th>
                <th className="px-3 py-3 font-semibold hidden 2xl:table-cell">Period</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-2.5 py-3 font-semibold text-center">Scans</th>
                <th className="px-3 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebf0ee]">
              {loading && (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-[#647871]">
                    Loading certificates…
                  </td>
                </tr>
              )}
              {!loading &&
                data?.content.map((cert) => (
                  <tr key={cert.id} className="hover:bg-[#f9fbfa] transition">
                    <td className="px-3 py-3 font-mono text-xs font-semibold text-[#0b3b32] whitespace-nowrap">
                      {cert.certificateCode}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#112721]">{cert.studentName}</div>
                      {cert.rollNumber && (
                        <div className="text-xs text-[#647871] font-mono">{cert.rollNumber}</div>
                      )}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {cert.studentType === 'OUTSIDE_INSTITUTE' ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#f6ecd0] text-[#7c5910]">
                          Outside
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#e5efec] text-[#0b3b32]">
                          Inside
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: cert.accentColor || '#0d4a3e' }}
                      >
                        {cert.categoryName}
                      </span>
                    </td>
                    <td className="px-3 py-3 max-w-[165px]">
                      <div className="truncate font-medium text-[#213a33]" title={cert.programTitle}>
                        {cert.programTitle}
                      </div>
                      {cert.projectTitle && (
                        <div className="truncate text-[11px] text-[#647871]">
                          Project: {cert.projectTitle}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-[#556b65] whitespace-nowrap hidden 2xl:table-cell">
                      {formatDateIndian(cert.startDate)} – {formatDateIndian(cert.endDate)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {cert.status === 'ACTIVE' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full">
                          <Ban className="w-3 h-3" /> Revoked
                        </span>
                      )}
                    </td>
                    <td className="px-2.5 py-3 text-center font-semibold text-[#0b3b32] tabular-nums">
                      {cert.scanCount}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelected(cert)}
                          title="Preview & QR Code"
                          className="p-1.5 rounded-lg border border-[#d5dfdb] text-[#0b3b32] hover:bg-[#edf3f0] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/verify/${encodeURIComponent(cert.certificateCode)}`}
                          target="_blank"
                          title="Open Public Verification Page"
                          className="p-1.5 rounded-lg border border-[#d5dfdb] text-[#0b3b32] hover:bg-[#edf3f0]"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/certificates/${cert.id}/edit`}
                          title="Edit"
                          className="p-1.5 rounded-lg border border-[#d5dfdb] text-[#294c43] hover:bg-[#edf3f0]"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        {cert.status === 'ACTIVE' ? (
                          <button
                            onClick={() => {
                              setRevokeTarget(cert);
                              setRevokeReason('');
                            }}
                            title="Revoke"
                            className="p-1.5 rounded-lg border border-amber-200 text-amber-700 hover:bg-amber-50 cursor-pointer"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleRestore(cert)}
                            title="Restore"
                            className="p-1.5 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(cert)}
                          title="Delete"
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && data?.content.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-[#647871]">
                    No certificates match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-[#e6ece9] flex items-center justify-between text-xs text-[#556b65]">
            <span>
              Showing page {data.page + 1} of {data.totalPages} ({data.totalElements} total)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[#cfd9d4] disabled:opacity-40 hover:bg-[#f2f6f4] cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={page + 1 >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-[#cfd9d4] disabled:opacity-40 hover:bg-[#f2f6f4] cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <CertificateModal
          certificate={selected}
          organization={organization}
          onClose={() => setSelected(null)}
        />
      )}

      {revokeTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleRevoke}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-[#0b3b32]">Revoke Certificate</h3>
            <p className="text-xs text-[#576d66]">
              Scanning the QR code for{' '}
              <strong className="font-mono">{revokeTarget.certificateCode}</strong> ({revokeTarget.studentName}) will display a REVOKED notice with the reason below.
            </p>
            <textarea
              required
              rows={3}
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              placeholder="e.g. Issued in error / duplicate entry"
              className="w-full rounded-xl border border-[#cfd9d4] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#cfd9d4] text-sm font-semibold text-[#334f47] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 cursor-pointer"
              >
                Confirm Revoke
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
