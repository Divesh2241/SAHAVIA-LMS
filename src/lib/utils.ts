import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatTime12(time24: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr || '00'} ${suffix}`;
}

export function formatRelativeTime(iso: string): string {
  const now = Date.now();
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return iso;
  const diffMin = Math.floor((now - ts) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDateShort(iso);
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function computeGrade(percentage: number): {
  grade: string;
  label: string;
  passed: boolean;
} {
  if (percentage >= 91) return { grade: 'A1', label: 'Outstanding', passed: true };
  if (percentage >= 81) return { grade: 'A2', label: 'Excellent', passed: true };
  if (percentage >= 71) return { grade: 'B1', label: 'Very Good', passed: true };
  if (percentage >= 61) return { grade: 'B2', label: 'Good', passed: true };
  if (percentage >= 51) return { grade: 'C1', label: 'Above Average', passed: true };
  if (percentage >= 41) return { grade: 'C2', label: 'Average', passed: true };
  if (percentage >= 33) return { grade: 'D', label: 'Pass', passed: true };
  return { grade: 'E', label: 'Needs Improvement', passed: false };
}

export function getInvoiceNet(inv: {
  amount: number;
  discount: number;
  scholarship: number;
  lateFee: number;
}): number {
  return Math.max(0, inv.amount - inv.discount - inv.scholarship + inv.lateFee);
}

export function getInvoiceBalance(inv: {
  amount: number;
  discount: number;
  scholarship: number;
  lateFee: number;
  paidAmount: number;
}): number {
  return Math.max(0, getInvoiceNet(inv) - inv.paidAmount);
}

export function exportToCsv(filename: string, rows: Record<string, string | number | boolean | null | undefined>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

export const TODAY_ISO = '2026-12-26';
export const TODAY_DOW: 1 | 2 | 3 | 4 | 5 | 6 = 6; // Saturday (2026-12-26) — we map full classes on Mon-Sat!
export const DAY_NAMES: Record<number, string> = {
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};
