import type {
  AuthUser,
  BulkIssuePayload,
  BulkIssueResponse,
  CategoryPayload,
  CertificateCategory,
  CertificatePayload,
  CertificateRecord,
  CertificateStatus,
  ChangePasswordPayload,
  DashboardStats,
  LoginPayload,
  LoginResponse,
  OrganizationSettings,
  PageResponse,
  PublicVerification,
  StudentType,
} from './types';

const BASE = '/api';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

async function request<T>(
  path: string,
  init?: RequestInit,
  options?: { notifyOnUnauthorized?: boolean },
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    if (res.status === 401 && options?.notifyOnUnauthorized !== false) {
      unauthorizedHandler?.();
    }
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as {
        message?: string;
        fieldErrors?: Record<string, string>;
      };
      if (data.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
        const first = Object.entries(data.fieldErrors)
          .map(([k, v]) => `${k}: ${v}`)
          .join(' • ');
        message = first;
      } else if (data.message) {
        message = data.message;
      }
    } catch {
      // keep default status text
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export const api = {
  getHealth: () =>
    request<{ status: string }>('/health', undefined, { notifyOnUnauthorized: false }),

  login: (payload: LoginPayload) =>
    request<LoginResponse>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      { notifyOnUnauthorized: false },
    ),

  logout: () =>
    request<void>(
      '/auth/logout',
      {
        method: 'POST',
      },
      { notifyOnUnauthorized: false },
    ),

  getMe: () => request<AuthUser>('/auth/me', undefined, { notifyOnUnauthorized: false }),

  changePassword: (payload: ChangePasswordPayload) =>
    request<void>(
      '/auth/change-password',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      { notifyOnUnauthorized: false },
    ),

  getDashboard: () => request<DashboardStats>('/dashboard/stats'),

  getCategories: (activeOnly = false) =>
    request<CertificateCategory[]>(`/categories?activeOnly=${activeOnly}`),

  createCategory: (payload: CategoryPayload) =>
    request<CertificateCategory>('/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCategory: (id: number, payload: CategoryPayload) =>
    request<CertificateCategory>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  listCertificates: (params: {
    q?: string;
    categoryId?: number | null;
    status?: CertificateStatus | '';
    studentType?: StudentType | '';
    page?: number;
    size?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params.q?.trim()) sp.set('q', params.q.trim());
    if (params.categoryId) sp.set('categoryId', String(params.categoryId));
    if (params.status) sp.set('status', params.status);
    if (params.studentType) sp.set('studentType', params.studentType);
    sp.set('page', String(params.page ?? 0));
    sp.set('size', String(params.size ?? 12));
    return request<PageResponse<CertificateRecord>>(`/certificates?${sp.toString()}`);
  },

  getCertificate: (id: number) => request<CertificateRecord>(`/certificates/${id}`),

  getCertificateByCode: (code: string) =>
    request<CertificateRecord>(`/certificates/code/${encodeURIComponent(code)}`),

  issueCertificate: (payload: CertificatePayload) =>
    request<CertificateRecord>('/certificates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  bulkIssue: (payload: BulkIssuePayload) =>
    request<BulkIssueResponse>('/certificates/bulk', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateCertificate: (id: number, payload: CertificatePayload) =>
    request<CertificateRecord>(`/certificates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  revokeCertificate: (id: number, reason: string) =>
    request<CertificateRecord>(`/certificates/${id}/revoke`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  restoreCertificate: (id: number) =>
    request<CertificateRecord>(`/certificates/${id}/restore`, {
      method: 'POST',
    }),

  deleteCertificate: (id: number) =>
    request<void>(`/certificates/${id}`, {
      method: 'DELETE',
    }),

  exportCsvUrl: (params: {
    q?: string;
    categoryId?: number | null;
    status?: CertificateStatus | '';
    studentType?: StudentType | '';
  }) => {
    const sp = new URLSearchParams();
    if (params.q?.trim()) sp.set('q', params.q.trim());
    if (params.categoryId) sp.set('categoryId', String(params.categoryId));
    if (params.status) sp.set('status', params.status);
    if (params.studentType) sp.set('studentType', params.studentType);
    const qs = sp.toString();
    return `${BASE}/certificates/export/csv${qs ? `?${qs}` : ''}`;
  },

  verifyPublic: (code: string, source: 'QR_SCAN' | 'MANUAL_LOOKUP' = 'QR_SCAN') =>
    request<PublicVerification>(
      `/public/verify/${encodeURIComponent(code.trim())}?source=${source}`,
    ),

  getPublicSettings: () => request<OrganizationSettings>('/public/settings'),

  getSettings: () => request<OrganizationSettings>('/settings'),

  updateSettings: (payload: OrganizationSettings) =>
    request<OrganizationSettings>('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
