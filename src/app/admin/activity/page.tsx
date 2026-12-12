'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Activity, ChevronLeft, ChevronRight, AlertTriangle, Lock } from 'lucide-react';
import { useAdminTheme } from '@/components/admin/AdminThemeContext';
import { formatAdminDateTime } from '@/components/admin/adminShared';

interface LogRow {
  id: string;
  event_type: string;
  actor_id: string;
  actor_role: string;
  target_type: string | null;
  target_id: string | null;
  ip_address: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

const EVENT_FILTERS = [
  { value: 'all', label: 'All Events' },
  { value: 'admin_login_success', label: 'Login Success' },
  { value: 'admin_login_failed', label: 'Login Failed' },
  { value: 'admin_logout', label: 'Logout' },
  { value: 'mfa_enrolled', label: 'MFA Enrolled' },
  { value: 'mfa_verified', label: 'MFA Verified' },
  { value: 'mfa_unenrolled', label: 'MFA Removed' },
  { value: 'lead_status_updated', label: 'Lead Status Updated' },
  { value: 'lead_deleted', label: 'Lead Deleted' },
  { value: 'newsletter_subscriber_deleted', label: 'Subscriber Deleted' },
  { value: 'csv_exported', label: 'CSV Exported' },
];

export default function AdminActivityPage() {
  const { theme } = useAdminTheme();
  const isDark = theme === 'dark';

  const [logs, setLogs] = useState<LogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [migrationPending, setMigrationPending] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [eventType, setEventType] = useState('all');
  const [actorRole, setActorRole] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        eventType,
        actorRole,
        page: String(page),
        limit: '25',
      });
      const res = await fetch(`/api/admin/activity?${params.toString()}`, { cache: 'no-store' });
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setLogs(Array.isArray(data.logs) ? data.logs : []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
        setMigrationPending(Boolean(data.migrationPending));
      }
    } finally {
      setLoading(false);
    }
  }, [eventType, actorRole, page]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const cardBg = isDark ? '#0f1c30' : '#ffffff';
  const inputBg = isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc';
  const borderCol = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(11,31,58,0.1)';
  const textPrimary = isDark ? '#f8fafc' : '#0B1F3A';
  const textMuted = isDark ? 'rgba(255,255,255,0.58)' : '#64748b';

  if (forbidden) {
    return (
      <div className="p-8 rounded-2xl text-center max-w-lg mx-auto mt-8 space-y-3" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <Lock size={28} color="#C8A75D" className="mx-auto" />
        <h2 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
          Access Restricted
        </h2>
        <p className="text-sm" style={{ color: textMuted }}>
          Technical activity logs are available only to your technical administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {migrationPending && (
        <div
          className="p-4 rounded-xl flex items-start gap-3 text-xs sm:text-sm"
          style={{ background: 'rgba(217,119,6,0.12)', border: '1px solid rgba(217,119,6,0.3)', color: '#d97706' }}
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div>
            <strong>Activity Log Migration Pending:</strong> Apply{' '}
            <code>supabase/migrations/202612120002_create_activity_logs.sql</code> in Supabase SQL Editor to enable persistent administrative activity logs.
          </div>
        </div>
      )}

      <div className="p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(200,167,93,0.14)' }}>
            <Activity size={18} color="#C8A75D" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: textMuted }}>
              Administrative Audit Trail
            </div>
            <div className="text-sm font-bold" style={{ color: textPrimary }}>
              {total} recorded events
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter by actor role"
            value={actorRole}
            onChange={(e) => {
              setActorRole(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl text-xs font-semibold outline-none"
            style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
          >
            <option value="all">All Roles</option>
            <option value="super_admin">Developer (super_admin)</option>
            <option value="business_admin">Business Owner (business_admin)</option>
          </select>

          <select
            aria-label="Filter by event type"
            value={eventType}
            onChange={(e) => {
              setEventType(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl text-xs font-semibold outline-none"
            style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
          >
            {EVENT_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ background: inputBg, border: `1px solid ${borderCol}`, color: textPrimary }}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ borderBottom: `1px solid ${borderCol}`, background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc' }}>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Timestamp</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Actor Role</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Event</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Target</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted }}>IP</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs" style={{ color: textMuted }}>
                    Loading activity logs…
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm" style={{ color: textMuted }}>
                    No activity events recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: `1px solid ${borderCol}` }}>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ fontFamily: "'IBM Plex Mono', monospace", color: textMuted }}>
                      {formatAdminDateTime(log.created_at)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: log.actor_role === 'super_admin' ? '#C8A75D' : '#0F766E' }}>
                      {log.actor_role}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: textPrimary }}>
                      {log.event_type}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: textMuted }}>
                      {log.target_type || '—'} {log.target_id ? `(${log.target_id})` : ''}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace", color: textMuted }}>
                      {log.ip_address || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 flex items-center justify-between text-xs" style={{ borderTop: `1px solid ${borderCol}`, color: textMuted }}>
          <span>Page {page} / {totalPages}</span>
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
