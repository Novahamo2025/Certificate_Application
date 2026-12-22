export type CertificateStatus = 'ACTIVE' | 'REVOKED';
export type StudentType = 'INSIDE_INSTITUTE' | 'OUTSIDE_INSTITUTE';

export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  email: string | null;
  role: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  expiresAt: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface OrganizationSettings {
  organizationName: string;
  legalName: string;
  subtitleText: string;
  cin: string | null;
  recognitionInfo: string | null;
  establishmentDate: string | null;
  portalStatus: string | null;
  signatoryName: string;
  signatoryTitle: string;
  publicBaseUrl: string;
  showTopBadges: boolean;
  customLogoDataUrl: string | null;
  customSignatureDataUrl: string | null;
  customSealDataUrl: string | null;
  updatedAt?: string;
}

export interface CertificateCategory {
  id: number;
  code: string;
  name: string;
  certificateHeading: string;
  completionPhrase: string;
  descriptionTemplate: string;
  idPrefix: string;
  accentColor: string;
  active: boolean;
  displayOrder: number;
  certificateCount: number;
}

export interface CategoryPayload {
  code: string;
  name: string;
  certificateHeading: string;
  completionPhrase: string;
  descriptionTemplate: string;
  idPrefix: string;
  accentColor: string;
  active: boolean;
  displayOrder?: number;
}

export interface CertificateRecord {
  id: number;
  certificateCode: string;
  verificationToken: string;
  verifyUrl: string;
  qrImageUrl: string;
  categoryId: number;
  categoryCode: string;
  categoryName: string;
  certificateHeading: string;
  completionPhrase: string;
  accentColor: string;
  studentName: string;
  rollNumber: string | null;
  studentEmail: string | null;
  phone: string | null;
  institution: string | null;
  studentType: StudentType;
  department: string | null;
  programTitle: string;
  shortProgramName: string | null;
  projectTitle: string | null;
  mentorName: string | null;
  durationLabel: string | null;
  grade: string | null;
  startDate: string;
  endDate: string;
  issueDate: string;
  descriptionText: string;
  descriptionOverride: string | null;
  status: CertificateStatus;
  revokedReason: string | null;
  revokedAt: string | null;
  scanCount: number;
  lastVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CertificatePayload {
  categoryId: number;
  studentName: string;
  rollNumber?: string;
  studentEmail?: string;
  phone?: string;
  institution?: string;
  studentType: StudentType;
  department?: string;
  programTitle: string;
  shortProgramName?: string;
  projectTitle?: string;
  mentorName?: string;
  durationLabel?: string;
  grade?: string;
  startDate: string;
  endDate: string;
  issueDate?: string;
  descriptionOverride?: string;
  customCertificateCode?: string;
}

export interface BulkStudentRow {
  studentName: string;
  rollNumber?: string;
  studentEmail?: string;
  phone?: string;
  department?: string;
  projectTitle?: string;
  grade?: string;
  studentType?: StudentType;
  institution?: string;
}

export interface BulkIssuePayload {
  categoryId: number;
  institution?: string;
  studentType: StudentType;
  programTitle: string;
  shortProgramName?: string;
  mentorName?: string;
  durationLabel?: string;
  startDate: string;
  endDate: string;
  issueDate?: string;
  descriptionOverride?: string;
  students: BulkStudentRow[];
}

export interface BulkIssueResponse {
  totalIssued: number;
  certificates: CertificateRecord[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PublicVerification {
  valid: boolean;
  status: CertificateStatus;
  revokedReason: string | null;
  revokedAt: string | null;
  certificateCode: string;
  verifyUrl: string;
  qrImageUrl: string;
  categoryCode: string;
  categoryName: string;
  certificateHeading: string;
  completionPhrase: string;
  accentColor: string;
  studentName: string;
  rollNumber: string | null;
  institution: string | null;
  studentType: StudentType;
  department: string | null;
  programTitle: string;
  shortProgramName: string | null;
  projectTitle: string | null;
  mentorName: string | null;
  durationLabel: string | null;
  grade: string | null;
  startDate: string;
  endDate: string;
  issueDate: string;
  descriptionText: string;
  scanCount: number;
  lastVerifiedAt: string | null;
  organization: OrganizationSettings;
}

export interface CategoryCount {
  categoryId: number;
  code: string;
  name: string;
  idPrefix: string;
  accentColor: string;
  count: number;
}

export interface DashboardStats {
  totalCertificates: number;
  activeCertificates: number;
  revokedCertificates: number;
  insideInstituteCount: number;
  outsideInstituteCount: number;
  totalCategories: number;
  totalQrScans: number;
  byCategory: CategoryCount[];
  recentCertificates: CertificateRecord[];
}

export interface CertificatePreviewData {
  certificateCode: string;
  verifyUrl: string;
  certificateHeading: string;
  completionPhrase: string;
  studentName: string;
  rollNumber?: string | null;
  programTitle: string;
  descriptionText: string;
  institution?: string | null;
  startDate: string;
  endDate: string;
  projectTitle?: string | null;
  grade?: string | null;
  mentorName?: string | null;
  status?: CertificateStatus;
}
