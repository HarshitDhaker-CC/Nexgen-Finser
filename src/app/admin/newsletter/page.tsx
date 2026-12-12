'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  Download,
  Trash2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Mail,
} from 'lucide-react';
import { exportNewsletterCSV, type NewsletterSubscriberExport } from '@/lib/storage';
import { useAdminTheme } from '@/components/admin/AdminThemeContext';
import { formatAdminDateTime } from '@/components/admin/adminShared';

export default function AdminNewsletterPage() {
  const { theme } = useAdminTheme();
  const isDark = theme === 'dark';

  const [subscribers, setSubscribers] = useState<NewsletterSubscriberExport[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'subscribedAt' | 'email' | 'name'>('subscribedAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadSubscribers = useCallback(async () => {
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

      const res = await fetch(`/api/newsletter?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('The system is temporarily unavailable. Please try again or contact your technical administrator.');
      }
      const data = await res.json();
      setSubscribers(Array.isArray(data.subscribers) ? data.subscribers : []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } catch {
      setError('The system is temporarily unavailable. Please try again or contact your technical administrator.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, order, search]);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  const handleDelete = async (email: string) => {
    if (deleteConfirmEmail !== email) {
      setDeleteConfirmEmail(email);
      setTimeout(() => setDeleteConfirmEmail((cur) => (cur === email ? null : cur)), 3500);
      return;
    }
    try {
      const res = await fetch('/api/newsletter', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Failed to delete subscriber');
        setDeleteConfirmEmail(null);
        return;
      }
      setDeleteConfirmEmail(null);
      showToast('Subscriber deleted');
      await loadSubscribers();
    } catch {
      showToast('Network error while deleting subscriber');
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams({ sort, order });
      if (search.trim()) params.set('search', search.trim());
      const res = await fetch(`/api/newsletter?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Export failed');
      const data = await res.json();
      const rows = Array.isArray(data.subscribers) ? data.subscribers : [];
      exportNewsletterCSV(rows);
      fetch('/api/admin/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType: 'csv_exported', targetType: 'newsletter', count: rows.length }),
      }).catch(() => {});
      showToast('Newsletter CSV export started');
    } catch {
      showToast('Failed to export subscribers');
    }
  };

  const toggleSort = (col: 'subscribedAt' | 'email' | 'name') => {
    if (sort === col) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else {
      setSort(col);
      setOrder(col === 'subscribedAt' ? 'desc' : 'asc');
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
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg max-w-sm"
          style={{ background: '#0B1F3A', color: '#dfc07a', border: '1px solid rgba(200,167,93,0.4)' }}
        >
          {toast}
        </div>
      )}

      {/* Summary + Search */}
      <div className="p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(37,99,235,0.12)' }}>
            <Mail size={18} color="#2563eb" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: textMuted }}>
              Total Subscribers
            </div>
            <div className="text-xl font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace", color: textPrimary }}>
              {total}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 justify-end min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: textMuted }} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search email or name..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm outline-none"
              style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
            />
          </div>

          <button
            type="button"
            onClick={loadSubscribers}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ background: '#C8A75D', color: '#ffffff' }}
          >
            <Download size={13} /> Export CSV
          </button>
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

      <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ borderBottom: `1px solid ${borderCol}`, background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc' }}>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                  <button type="button" onClick={() => toggleSort('email')} className="inline-flex items-center gap-1 cursor-pointer">
                    Email <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                  <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 cursor-pointer">
                    Name <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
                  <button type="button" onClick={() => toggleSort('subscribedAt')} className="inline-flex items-center gap-1 cursor-pointer">
                    Subscribed At <ArrowUpDown size={12} />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-right" style={{ color: textMuted }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${borderCol}` }}>
                    <td colSpan={4} className="px-4 py-4">
                      <div className="h-5 rounded bg-gray-400/20 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : subscribers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-sm" style={{ color: textMuted }}>
                    No subscribers found.
                  </td>
                </tr>
              ) : (
                subscribers.map((sub) => {
                  const isConfirming = deleteConfirmEmail === sub.email;
                  return (
                    <tr key={sub.email} style={{ borderBottom: `1px solid ${borderCol}` }}>
                      <td className="px-4 py-3.5 text-sm font-medium" style={{ color: textPrimary }}>
                        {sub.email}
                      </td>
                      <td className="px-4 py-3.5 text-xs" style={{ color: textMuted }}>
                        {sub.name || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap" style={{ color: textMuted, fontFamily: "'IBM Plex Mono', monospace" }}>
                        {formatAdminDateTime(sub.subscribedAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(sub.email)}
                          aria-label={`Delete ${sub.email}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                          style={{
                            background: isConfirming ? 'rgba(220,38,38,0.18)' : 'rgba(220,38,38,0.08)',
                            color: '#ef4444',
                          }}
                        >
                          <Trash2 size={13} />
                          {isConfirming ? 'Confirm?' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div
          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{ borderTop: `1px solid ${borderCol}`, color: textMuted }}
        >
          <span>
            Showing {subscribers.length} of {total} subscribers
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
    </div>
  );
}
