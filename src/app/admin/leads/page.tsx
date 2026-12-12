'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  Download,
  Eye,
  Trash2,
  X,
  Phone,
  MessageCircle,
  Mail,
  Copy,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { exportLeadsCSV, type Lead, type LeadStatus } from '@/lib/storage';
import { useAdminTheme } from '@/components/admin/AdminThemeContext';
import {
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_OPTIONS,
  formatAdminDate,
  formatAdminDateTime,
  getLeadTypeLabel,
  getStatusBadgeStyle,
  normalizeWhatsAppDigits,
} from '@/components/admin/adminShared';

export default function AdminLeadsPage() {
  const { theme } = useAdminTheme();
  const isDark = theme === 'dark';

  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sort, setSort] = useState<'createdAt' | 'name' | 'status' | 'type'>('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');

  // Detail & delete state
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
        sort,
        order,
      });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);

      const res = await fetch(`/api/leads?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('The system is temporarily unavailable. Please try again or contact your technical administrator.');
      }
      const data = await res.json();
      setLeads(Array.isArray(data.leads) ? data.leads : []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setError('The system is temporarily unavailable. Please try again or contact your technical administrator.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, order, search, statusFilter, typeFilter, fromDate, toDate]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    try {
      const res = await fetch('/api/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      if (selectedLead?.id === id) {
        setSelectedLead({ ...selectedLead, status });
      }
      showToast(`Status updated to ${status}`);
      await loadLeads();
    } catch {
      showToast('Failed to update lead status');
    }
  };

  const handleDelete = async (id: string) => {
    if (deleteConfirmId !== id) {
      setDeleteConfirmId(id);
      setTimeout(() => setDeleteConfirmId((cur) => (cur === id ? null : cur)), 3500);
      return;
    }
    try {
      const res = await fetch('/api/leads', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error('Failed to delete lead');
      setDeleteConfirmId(null);
      if (selectedLead?.id === id) setSelectedLead(null);
      showToast('Lead deleted');
      await loadLeads();
    } catch {
      showToast('Failed to delete lead');
    }
  };

  const handleExportAllFiltered = async () => {
    try {
      const params = new URLSearchParams({ sort, order });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
      const res = await fetch(`/api/leads?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Export fetch failed');
      const data = await res.json();
      const rows = Array.isArray(data.leads) ? data.leads : [];
      exportLeadsCSV(rows);
      fetch('/api/admin/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType: 'csv_exported', targetType: 'lead', count: rows.length }),
      }).catch(() => {});
      showToast('CSV export started');
    } catch {
      showToast('Failed to export CSV');
    }
  };

  const copyText = async (val: string, label: string) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast(`${label} copied`);
    } catch {
      showToast('Clipboard unavailable');
    }
  };

  const toggleSort = (col: 'createdAt' | 'name' | 'status' | 'type') => {
    if (sort === col) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else {
      setSort(col);
      setOrder(col === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const cardBg = isDark ? '#0f1c30' : '#ffffff';
  const inputBg = isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc';
  const borderCol = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(11,31,58,0.1)';
  const textPrimary = isDark ? '#f8fafc' : '#0B1F3A';
  const textMuted = isDark ? 'rgba(255,255,255,0.58)' : '#64748b';

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg"
          style={{ background: '#0B1F3A', color: '#dfc07a', border: '1px solid rgba(200,167,93,0.4)' }}
        >
          {toast}
        </div>
      )}

      {/* Filter & Actions Bar */}
      <div className="p-4 rounded-2xl space-y-3" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: textMuted }} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, or email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm outline-none"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold outline-none"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            >
              <option value="all">All Statuses</option>
              {LEAD_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <select
              aria-label="Filter by service type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold outline-none"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            >
              <option value="all">All Services</option>
              {LEAD_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>

            <input
              type="date"
              aria-label="From date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 rounded-xl text-xs outline-none"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            />
            <input
              type="date"
              aria-label="To date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-2 rounded-xl text-xs outline-none"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            />

            <button
              type="button"
              onClick={loadLeads}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>

            <button
              type="button"
              onClick={handleExportAllFiltered}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ background: '#C8A75D', color: '#ffffff' }}
            >
              <Download size={13} /> Export CSV
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div
          className="p-4 rounded-xl flex items-center gap-2 text-sm"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}
        >
          <AlertCircle size={17} /> {error}
        </div>
      )}

      {/* Leads Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ borderBottom: `1px solid ${borderCol}`, background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc' }}>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                  <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 cursor-pointer">
                    Name <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Contact</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                  <button type="button" onClick={() => toggleSort('type')} className="inline-flex items-center gap-1 cursor-pointer">
                    Service <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Message</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                  <button type="button" onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 cursor-pointer">
                    Status <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                  <button type="button" onClick={() => toggleSort('createdAt')} className="inline-flex items-center gap-1 cursor-pointer">
                    Submitted <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-right" style={{ color: textMuted }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${borderCol}` }}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-5 rounded bg-gray-400/20 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm" style={{ color: textMuted }}>
                    No leads match your current filters.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const badge = getStatusBadgeStyle(lead.status);
                  const isConfirming = deleteConfirmId === lead.id;
                  return (
                    <tr key={lead.id} style={{ borderBottom: `1px solid ${borderCol}` }}>
                      <td className="px-4 py-3.5 text-sm font-semibold" style={{ color: textPrimary }}>
                        {lead.name}
                      </td>
                      <td className="px-4 py-3.5 text-xs space-y-0.5" style={{ color: textMuted }}>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", color: textPrimary }}>{lead.phone}</div>
                        {lead.email && <div className="truncate max-w-[180px]">{lead.email}</div>}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium" style={{ color: textPrimary }}>
                        {getLeadTypeLabel(lead.type)}
                      </td>
                      <td className="px-4 py-3.5 text-xs max-w-[220px] truncate" style={{ color: textMuted }}>
                        {lead.message || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Status for ${lead.name}`}
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                          className="text-xs font-semibold px-2.5 py-1 rounded-full outline-none cursor-pointer"
                          style={{ background: badge.bg, color: badge.color }}
                        >
                          {LEAD_STATUS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap" style={{ color: textMuted, fontFamily: "'IBM Plex Mono', monospace" }}>
                        {formatAdminDate(lead.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedLead(lead)}
                            aria-label={`View details for ${lead.name}`}
                            className="p-1.5 rounded-lg cursor-pointer"
                            style={{ background: inputBg, color: textPrimary, border: `1px solid ${borderCol}` }}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(lead.id)}
                            aria-label={`Delete ${lead.name}`}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                            style={{
                              background: isConfirming ? 'rgba(220,38,38,0.18)' : 'rgba(220,38,38,0.08)',
                              color: '#ef4444',
                            }}
                          >
                            <Trash2 size={13} />
                            {isConfirming && <span>Confirm?</span>}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{ borderTop: `1px solid ${borderCol}`, color: textMuted }}
        >
          <span>
            Showing {leads.length} of {total} total leads
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg disabled:opacity-40 cursor-pointer"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg disabled:opacity-40 cursor-pointer"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSelectedLead(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Lead Details"
            className="relative z-10 w-full max-w-md h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            style={{ background: cardBg, color: textPrimary, borderLeft: `1px solid ${borderCol}` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: '#C8A75D' }}>
                  {getLeadTypeLabel(selectedLead.type)}
                </div>
                <h2 className="text-xl font-bold mt-0.5" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {selectedLead.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close detail view"
                onClick={() => setSelectedLead(null)}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ background: inputBg, border: `1px solid ${borderCol}` }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 rounded-xl space-y-3 text-sm" style={{ background: inputBg, border: `1px solid ${borderCol}` }}>
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: textMuted }}>Phone</span>
                <div className="flex items-center gap-2">
                  <span style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{selectedLead.phone}</span>
                  <button type="button" onClick={() => copyText(selectedLead.phone, 'Phone')} aria-label="Copy phone" className="p-1 cursor-pointer">
                    <Copy size={13} />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: textMuted }}>Email</span>
                <div className="flex items-center gap-2">
                  <span className="truncate max-w-[200px]">{selectedLead.email || 'Not provided'}</span>
                  {selectedLead.email && (
                    <button type="button" onClick={() => copyText(selectedLead.email!, 'Email')} aria-label="Copy email" className="p-1 cursor-pointer">
                      <Copy size={13} />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span style={{ color: textMuted }}>Submitted</span>
                <span className="text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                  {formatAdminDateTime(selectedLead.createdAt)}
                </span>
              </div>
              {selectedLead.updatedAt && (
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: textMuted }}>Last Updated</span>
                  <span className="text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                    {formatAdminDateTime(selectedLead.updatedAt)}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: textMuted }}>
                Lead Status
              </label>
              <select
                value={selectedLead.status}
                onChange={(e) => handleStatusChange(selectedLead.id, e.target.value as LeadStatus)}
                className="w-full px-3 py-2.5 rounded-xl text-sm font-semibold outline-none"
                style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
              >
                {LEAD_STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: textMuted }}>
                Enquiry Message
              </div>
              <div className="p-3.5 rounded-xl text-sm leading-relaxed whitespace-pre-wrap" style={{ background: inputBg, border: `1px solid ${borderCol}` }}>
                {selectedLead.message || 'No additional message provided.'}
              </div>
            </div>

            {/* Manual Communication Actions */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                Manual Contact Actions
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold no-underline"
                  style={{ background: '#0B1F3A', color: 'white' }}
                >
                  <Phone size={13} /> Call
                </a>
                {normalizeWhatsAppDigits(selectedLead.phone) && (
                  <a
                    href={`https://wa.me/${normalizeWhatsAppDigits(selectedLead.phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold no-underline"
                    style={{ background: '#16a34a', color: 'white' }}
                  >
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                )}
                {selectedLead.email && (
                  <a
                    href={`mailto:${selectedLead.email}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold no-underline"
                    style={{ background: '#C8A75D', color: 'white' }}
                  >
                    <Mail size={13} /> Email
                  </a>
                )}
              </div>
            </div>

            <div className="pt-4" style={{ borderTop: `1px solid ${borderCol}` }}>
              <button
                type="button"
                onClick={() => handleDelete(selectedLead.id)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ background: 'rgba(220,38,38,0.12)', color: '#ef4444', border: '1px solid rgba(220,38,38,0.25)' }}
              >
                {deleteConfirmId === selectedLead.id ? 'Click again to permanently delete' : 'Delete Lead'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
