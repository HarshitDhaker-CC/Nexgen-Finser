'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, GripVertical, AlertCircle } from 'lucide-react';
import type { Lead, LeadStatus } from '@/lib/storage';
import { useAdminTheme } from '@/components/admin/AdminThemeContext';
import {
  LEAD_STATUS_OPTIONS,
  formatAdminDate,
  getLeadTypeLabel,
  getStatusBadgeStyle,
} from '@/components/admin/adminShared';

export default function AdminPipelinePage() {
  const { theme } = useAdminTheme();
  const isDark = theme === 'dark';

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<LeadStatus | null>(null);

  const showToast = (msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('The system is temporarily unavailable. Please try again or contact your technical administrator.');
      }
      const data = await res.json();
      const raw: Lead[] = Array.isArray(data.leads) ? data.leads : [];
      // Deduplicate by id
      const unique = Array.from(new Map(raw.map((l) => [l.id, l])).values());
      setLeads(unique);
    } catch {
      setError('The system is temporarily unavailable. Please try again or contact your technical administrator.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const moveLeadStatus = async (leadId: string, nextStatus: LeadStatus) => {
    const existing = leads.find((l) => l.id === leadId);
    if (!existing || existing.status === nextStatus) return;

    const snapshot = leads;
    // Optimistic update
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l))
    );

    try {
      const res = await fetch('/api/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leadId, status: nextStatus }),
      });
      if (!res.ok) {
        throw new Error('Failed to persist status change');
      }
      showToast(`Moved "${existing.name}" to ${nextStatus}`);
    } catch {
      // Roll back optimistic update
      setLeads(snapshot);
      showToast('Update failed — reverted lead to previous column', true);
    }
  };

  const cardBg = isDark ? '#0f1c30' : '#ffffff';
  const colBg = isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,31,58,0.08)';
  const textPrimary = isDark ? '#f8fafc' : '#0B1F3A';
  const textMuted = isDark ? 'rgba(255,255,255,0.58)' : '#64748b';

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg"
          style={{
            background: toast.isError ? '#991b1b' : '#0B1F3A',
            color: toast.isError ? '#fecaca' : '#dfc07a',
            border: '1px solid rgba(200,167,93,0.35)',
          }}
        >
          {toast.msg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm" style={{ color: textMuted }}>
          Drag cards between columns or use the status selector to update pipeline stage in Supabase.
        </p>
        <button
          type="button"
          onClick={loadLeads}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
          style={{ background: cardBg, color: textPrimary, border: `1px solid ${borderCol}` }}
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {error && (
        <div
          className="p-4 rounded-xl flex items-center gap-2 text-sm"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}
        >
          <AlertCircle size={17} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {LEAD_STATUS_OPTIONS.map((col) => {
          const colLeads = leads.filter((l) => l.status === col.value);
          const badge = getStatusBadgeStyle(col.value);
          const isDropTarget = dragOverCol === col.value;

          return (
            <div
              key={col.value}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCol(col.value);
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverCol(null);
                if (draggingId) {
                  moveLeadStatus(draggingId, col.value);
                  setDraggingId(null);
                }
              }}
              className="rounded-2xl p-3.5 flex flex-col min-h-[420px] transition-colors"
              style={{
                background: colBg,
                border: isDropTarget ? '1.5px dashed #C8A75D' : `1px solid ${borderCol}`,
              }}
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <span
                  className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                  style={{ background: badge.bg, color: badge.color }}
                >
                  {col.label}
                </span>
                <span
                  className="text-xs font-bold"
                  style={{ fontFamily: "'IBM Plex Mono', monospace", color: textMuted }}
                >
                  {colLeads.length}
                </span>
              </div>

              <div className="space-y-2.5 flex-1">
                {loading ? (
                  <div className="h-24 rounded-xl bg-gray-400/15 animate-pulse" />
                ) : colLeads.length === 0 ? (
                  <div className="py-10 text-center text-xs" style={{ color: textMuted }}>
                    No leads in {col.label}
                  </div>
                ) : (
                  colLeads.map((lead) => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={() => setDraggingId(lead.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverCol(null);
                      }}
                      className="p-3.5 rounded-xl space-y-2.5 cursor-grab active:cursor-grabbing"
                      style={{
                        background: cardBg,
                        border: `1px solid ${borderCol}`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate" style={{ color: textPrimary }}>
                            {lead.name}
                          </div>
                          <div className="text-xs" style={{ color: '#C8A75D' }}>
                            {getLeadTypeLabel(lead.type)}
                          </div>
                        </div>
                        <GripVertical size={14} style={{ color: textMuted, flexShrink: 0 }} />
                      </div>

                      <div className="text-xs space-y-0.5" style={{ color: textMuted }}>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace" }}>{lead.phone}</div>
                        <div>{formatAdminDate(lead.createdAt)}</div>
                      </div>

                      <div>
                        <select
                          aria-label={`Move ${lead.name} to status`}
                          value={lead.status}
                          onChange={(e) => moveLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="w-full text-xs font-semibold px-2.5 py-1.5 rounded-lg outline-none cursor-pointer"
                          style={{
                            background: isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
                            color: textPrimary,
                            border: `1px solid ${borderCol}`,
                          }}
                        >
                          {LEAD_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              Stage: {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
