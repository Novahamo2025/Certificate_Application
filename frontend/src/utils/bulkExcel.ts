import * as XLSX from 'xlsx';
import type { BulkStudentRow, StudentType } from '../types';

export const EXCEL_ACCEPT_ATTR =
  '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel';

export const TEMPLATE_HEADERS = [
  'studentName',
  'rollNumber',
  'studentEmail',
  'phone',
  'department',
  'projectTitle',
  'grade',
  'studentType',
  'institution',
] as const;

type StudentColumnKey = (typeof TEMPLATE_HEADERS)[number];

const HEADER_ALIASES: Record<StudentColumnKey, readonly string[]> = {
  studentName: ['studentname', 'name', 'fullname', 'candidatename', 'participantname'],
  rollNumber: ['rollnumber', 'rollno', 'roll', 'regno', 'registernumber', 'registrationnumber', 'htno', 'studentid'],
  studentEmail: ['studentemail', 'email', 'emailid', 'emailaddress', 'mail'],
  phone: ['phone', 'phonenumber', 'mobile', 'mobilenumber', 'contact', 'contactnumber'],
  department: ['department', 'dept', 'branch', 'stream'],
  projectTitle: ['projecttitle', 'project', 'projectname', 'title'],
  grade: ['grade', 'score', 'marks', 'result', 'remark', 'remarks'],
  studentType: ['studenttype', 'type', 'group', 'studentgroup', 'insideoutside', 'studentcategory', 'affiliation'],
  institution: [
    'institution',
    'institutionname',
    'college',
    'collegename',
    'institute',
    'institutename',
    'organization',
    'school',
    'university',
  ],
};

const EXACT_NAME_HEADERS = new Set(['studentname', 'name', 'fullname', 'candidatename', 'participantname']);

const SAMPLE_ROWS: string[][] = [
  [
    'PAVANI B',
    '24AK1A2584',
    'pavani.b@example.edu',
    '',
    'CSE',
    '',
    '',
    '',
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
  ],
  [
    'SAI KIRAN K',
    '24AK1A2585',
    'saikiran@example.edu',
    '',
    'CSE',
    '',
    'A+',
    '',
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
  ],
  [
    'MOUNIKA R',
    '24AK1A2586',
    'mounika@example.edu',
    '',
    'AI&DS',
    '',
    'Distinction',
    '',
    'ANNAMACHARYA INSTITUTE OF TECHNOLOGY AND SCIENCES, TIRUPATI (AUTONOMOUS)',
  ],
];

export interface ParsedExcelResult {
  students: BulkStudentRow[];
  skippedRows: number;
}

export function isSupportedExcelFile(fileName: string): boolean {
  const lower = fileName.trim().toLowerCase();
  return lower.endsWith('.xlsx') || lower.endsWith('.xls');
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseStudentType(raw: string): StudentType | undefined {
  const normalized = raw.trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (
    normalized === 'OUTSIDE_INSTITUTE' ||
    normalized === 'OUTSIDE' ||
    normalized === 'EXTERNAL' ||
    normalized === 'OUTSIDE_STUDENT'
  ) {
    return 'OUTSIDE_INSTITUTE';
  }
  if (
    normalized === 'INSIDE_INSTITUTE' ||
    normalized === 'INSIDE' ||
    normalized === 'INTERNAL' ||
    normalized === 'INSIDE_STUDENT'
  ) {
    return 'INSIDE_INSTITUTE';
  }
  return undefined;
}

function resolveHeaderMap(row: string[]): {
  isHeader: boolean;
  columnMap: Partial<Record<StudentColumnKey, number>>;
} {
  const columnMap: Partial<Record<StudentColumnKey, number>> = {};
  let matchedCount = 0;
  let hasExactNameHeader = false;

  for (let col = 0; col < row.length; col++) {
    const normalized = normalizeHeader(row[col] ?? '');
    if (!normalized) continue;

    for (const key of TEMPLATE_HEADERS) {
      if (columnMap[key] !== undefined) continue;
      if (HEADER_ALIASES[key].includes(normalized)) {
        columnMap[key] = col;
        matchedCount++;
        if (key === 'studentName' && EXACT_NAME_HEADERS.has(normalized)) {
          hasExactNameHeader = true;
        }
        break;
      }
    }
  }

  const isHeader = matchedCount >= 2 || (columnMap.studentName !== undefined && hasExactNameHeader);
  return { isHeader, columnMap };
}

function readCellText(cell: XLSX.CellObject | undefined): string {
  if (!cell || cell.t === 'z' || cell.v === undefined || cell.v === null) {
    return '';
  }
  if (cell.t === 'e') {
    return '';
  }
  const formatted = XLSX.utils.format_cell(cell).trim();
  if (
    cell.t === 'n' &&
    typeof cell.v === 'number' &&
    Number.isFinite(cell.v) &&
    /^[+-]?\d+(?:\.\d+)?e[+-]?\d+$/i.test(formatted)
  ) {
    return Number.isInteger(cell.v) ? cell.v.toFixed(0) : String(cell.v);
  }
  return formatted;
}

function sheetToRows(sheet: XLSX.WorkSheet): string[][] {
  const ref = sheet['!ref'];
  if (!ref) return [];
  const range = XLSX.utils.decode_range(ref);
  const rows: string[][] = [];

  for (let r = range.s.r; r <= range.e.r; r++) {
    const row: string[] = [];
    let hasValue = false;
    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const text = readCellText(sheet[addr] as XLSX.CellObject | undefined);
      if (text.length > 0) hasValue = true;
      row.push(text);
    }
    if (hasValue) {
      rows.push(row);
    }
  }
  return rows;
}

export function parseSheetMatrix(rows: string[][]): ParsedExcelResult {
  if (rows.length === 0) {
    return { students: [], skippedRows: 0 };
  }

  const { isHeader, columnMap: headerMap } = resolveHeaderMap(rows[0]);
  const columnMap: Partial<Record<StudentColumnKey, number>> = isHeader
    ? headerMap
    : {
        studentName: 0,
        rollNumber: 1,
        studentEmail: 2,
        phone: 3,
        department: 4,
        projectTitle: 5,
        grade: 6,
        studentType: 7,
        institution: 8,
      };

  const dataRows = isHeader ? rows.slice(1) : rows;
  const students: BulkStudentRow[] = [];
  let skippedRows = 0;

  const getCell = (row: string[], key: StudentColumnKey): string => {
    const idx = columnMap[key];
    return idx === undefined ? '' : (row[idx] ?? '').trim();
  };

  for (const row of dataRows) {
    const studentName = getCell(row, 'studentName');
    if (!studentName) {
      skippedRows++;
      continue;
    }

    const rawType = getCell(row, 'studentType');
    students.push({
      studentName,
      rollNumber: getCell(row, 'rollNumber') || undefined,
      studentEmail: getCell(row, 'studentEmail') || undefined,
      phone: getCell(row, 'phone') || undefined,
      department: getCell(row, 'department') || undefined,
      projectTitle: getCell(row, 'projectTitle') || undefined,
      grade: getCell(row, 'grade') || undefined,
      studentType: rawType ? parseStudentType(rawType) : undefined,
      institution: getCell(row, 'institution') || undefined,
    });
  }

  return { students, skippedRows };
}

function hasExcelMagicBytes(data: ArrayBuffer): boolean {
  const bytes = new Uint8Array(data);
  if (bytes.length < 4) return false;
  const isZip =
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    ((bytes[2] === 0x03 && bytes[3] === 0x04) ||
      (bytes[2] === 0x05 && bytes[3] === 0x06) ||
      (bytes[2] === 0x07 && bytes[3] === 0x08));
  if (isZip) return true;
  if (bytes.length < 8) return false;
  return (
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1
  );
}

export function readExcelWorkbook(data: ArrayBuffer): XLSX.WorkBook {
  if (!hasExcelMagicBytes(data)) {
    throw new Error('The uploaded file is not a valid Excel (.xlsx or .xls) workbook.');
  }
  const workbook = XLSX.read(data, { type: 'array', cellDates: false });
  if (workbook.SheetNames.length === 0) {
    throw new Error('The uploaded Excel file does not contain any worksheets.');
  }
  return workbook;
}

export function parseExcelSheet(workbook: XLSX.WorkBook, sheetName: string): ParsedExcelResult {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    throw new Error(`Worksheet "${sheetName}" was not found in the Excel file.`);
  }
  const rows = sheetToRows(sheet);
  return parseSheetMatrix(rows);
}

export function downloadSampleExcelTemplate(): void {
  const sheetData = [[...TEMPLATE_HEADERS], ...SAMPLE_ROWS];
  const sheet = XLSX.utils.aoa_to_sheet(sheetData);
  sheet['!cols'] = [
    { wch: 20 },
    { wch: 15 },
    { wch: 26 },
    { wch: 15 },
    { wch: 12 },
    { wch: 24 },
    { wch: 14 },
    { wch: 18 },
    { wch: 48 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Students');
  XLSX.writeFile(workbook, 'bulk-certificates-template.xlsx');
}
