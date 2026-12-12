import type { LeadStatus } from '@/lib/storage';

export const LEAD_STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'converted', label: 'Converted' },
];

export const LEAD_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'callback', label: 'Callback' },
  { value: 'portfolio_review', label: 'Portfolio Review' },
  { value: 'health_check', label: 'Goal Assessment' },
];

export function formatAdminDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatAdminDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function getStatusBadgeStyle(status: LeadStatus): {
  bg: string;
  color: string;
  label: string;
} {
  const map: Record<LeadStatus, { bg: string; color: string; label: string }> = {
    new: { bg: 'rgba(22,163,74,0.14)', color: '#16a34a', label: 'New' },
    contacted: { bg: 'rgba(37,99,235,0.14)', color: '#2563eb', label: 'Contacted' },
    qualified: { bg: 'rgba(180,83,9,0.14)', color: '#d97706', label: 'Qualified' },
    converted: { bg: 'rgba(15,118,110,0.15)', color: '#0F766E', label: 'Converted' },
  };
  return map[status] ?? { bg: 'rgba(100,116,139,0.14)', color: '#64748b', label: status };
}

export function getLeadTypeLabel(type: string): string {
  const map: Record<string, string> = {
    callback: 'Callback',
    portfolio_review: 'Portfolio Review',
    health_check: 'Goal Assessment',
  };
  return map[type] ?? type;
}

export function normalizeWhatsAppDigits(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return null;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}
