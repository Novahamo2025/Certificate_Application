import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

async function captureCertificateDataUrl(node: HTMLElement): Promise<string> {
  node.classList.add('exporting-certificate');
  try {
    if ('fonts' in document) {
      await document.fonts.ready;
    }
    return await toPng(node, {
      cacheBust: true,
      pixelRatio: 2.5,
      backgroundColor: '#ffffff',
      width: node.offsetWidth,
      height: node.offsetHeight,
    });
  } finally {
    node.classList.remove('exporting-certificate');
  }
}

export async function downloadCertificatePng(node: HTMLElement, certificateCode: string) {
  const dataUrl = await captureCertificateDataUrl(node);
  const link = document.createElement('a');
  link.download = `${certificateCode || 'certificate'}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadCertificatePdf(node: HTMLElement, certificateCode: string) {
  const dataUrl = await captureCertificateDataUrl(node);
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
  pdf.save(`${certificateCode || 'certificate'}.pdf`);
}

export async function downloadQrPng(certificateCode: string) {
  const res = await fetch(`/api/certificates/${encodeURIComponent(certificateCode)}/qr?size=512`);
  if (!res.ok) {
    throw new Error('Could not download QR code image.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `${certificateCode}-qr.png`;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatDateIndian(isoDate?: string | null): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatDateRange(startDate?: string | null, endDate?: string | null): string {
  const start = formatDateIndian(startDate);
  const end = formatDateIndian(endDate);
  if (!start && !end) return '';
  if (!end || start === end) return start || end;
  return `${start} TO ${end}`;
}

export function resolveCompletionPhrase(
  template: string,
  duration?: string | null,
): string {
  const normalizedDuration = (duration ?? '').trim().toUpperCase();
  return template
    .replace(/\{duration\}/gi, normalizedDuration)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function resolveTemplateDescription(
  template: string,
  values: {
    programName: string;
    programTitle: string;
    organizationName: string;
    studentName: string;
    duration?: string;
    categoryName: string;
    grade?: string;
    projectName?: string;
  },
): string {
  return template
    .replaceAll('{programName}', values.programName || values.programTitle)
    .replaceAll('{programTitle}', values.programTitle)
    .replaceAll('{organizationName}', values.organizationName)
    .replaceAll('{studentName}', values.studentName)
    .replaceAll('{duration}', values.duration ?? '')
    .replaceAll('{categoryName}', values.categoryName)
    .replaceAll('{grade}', values.grade ?? '')
    .replaceAll('{projectName}', values.projectName || values.programName || values.programTitle)
    .replace(/\.{2,}/g, '.');
}

export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      reject(new Error('Please choose a PNG, JPEG, or WebP image file.'));
      return;
    }
    if (file.size > 1.8 * 1024 * 1024) {
      reject(new Error('Image must be smaller than 1.8 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
