'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  Sparkles,
  CheckCircle2,
  Mail,
  Calendar,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { Lead } from '@/lib/storage';
import { useAdminTheme } from '@/components/admin/AdminThemeContext';
import {
  formatAdminDate,
  getLeadTypeLabel,
  getStatusBadgeStyle,
} from '@/components/admin/adminShared';

interface OverviewResponse {
  metrics: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    qualifiedLeads: number;
    convertedLeads: number;
    totalSubscribers: number;
    todayCount: number;
    monthCount: number;
  };
  statusDistribution: { name: string; key: string; value: number }[];
  serviceDistribution: { name: string; key: string; value: number }[];
  timeline: { date: string; enquiries: number; subscribers: number }[];
  recentLeads: Lead[];
}

export default function AdminOverviewPage() {
  const { theme } = useAdminTheme();
  const isDark = theme === 'dark';

  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/overview?range=${range}`, { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('The system is temporarily unavailable. Please try again or contact your technical administrator.');
      }
      const json = (await res.json()) as OverviewResponse;
      setData(json);
    } catch {
      setError('The system is temporarily unavailable. Please try again or contact your technical administrator.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const cardBg = isDark ? '#0f1c30' : '#ffffff';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,31,58,0.08)';
  const textPrimary = isDark ? '#f8fafc' : '#0B1F3A';
  const textMuted = isDark ? 'rgba(255,255,255,0.58)' : '#64748b';
  const gridStroke = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,31,58,0.08)';

  const metrics = data?.metrics;

  const statCards = [
    { label: 'Total Enquiries', value: metrics?.totalLeads ?? 0, icon: Users, accent: '#C8A75D' },
    { label: 'New Enquiries', value: metrics?.newLeads ?? 0, icon: Sparkles, accent: '#16a34a' },
    { label: 'Qualified Leads', value: metrics?.qualifiedLeads ?? 0, icon: TrendingUp, accent: '#d97706' },
    { label: 'Converted Leads', value: metrics?.convertedLeads ?? 0, icon: CheckCircle2, accent: '#0F766E' },
    { label: 'Newsletter Subscribers', value: metrics?.totalSubscribers ?? 0, icon: Mail, accent: '#2563eb' },
    { label: 'Received Today / Month', value: `${metrics?.todayCount ?? 0} / ${metrics?.monthCount ?? 0}`, icon: Calendar, accent: '#8b5cf6' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm" style={{ color: textMuted }}>
            Live metrics backed by Supabase PostgreSQL
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['7d', '30d', '90d', 'all'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              style={{
                background: range === r ? '#C8A75D' : cardBg,
                color: range === r ? '#ffffff' : textMuted,
                border: `1px solid ${range === r ? '#C8A75D' : borderCol}`,
                fontFamily: "'Work Sans', sans-serif",
              }}
            >
              {r === 'all' ? 'All Time' : r.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            style={{
              background: cardBg,
              color: textPrimary,
              border: `1px solid ${borderCol}`,
              fontFamily: "'Work Sans', sans-serif",
            }}
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          className="p-4 rounded-xl flex items-center gap-2.5 text-sm"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-5 rounded-2xl transition-transform"
              style={{
                background: cardBg,
                border: `1px solid ${borderCol}`,
                borderTop: `3px solid ${card.accent}`,
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: textMuted, fontFamily: "'Work Sans', sans-serif" }}>
                  {card.label}
                </span>
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${card.accent}1a` }}
                >
                  <Icon size={17} color={card.accent} />
                </div>
              </div>
              {loading && !data ? (
                <div className="h-8 w-20 rounded bg-gray-400/20 animate-pulse" />
              ) : (
                <div className="text-2xl font-bold" style={{ fontFamily: "'IBM Plex Mono', monospace", color: textPrimary }}>
                  {card.value}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enquiries & Subscribers Over Time */}
        <div className="p-5 rounded-2xl" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
          <h2 className="text-base font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
            Enquiries &amp; Subscribers Over Time
          </h2>
          <p className="text-xs mb-4" style={{ color: textMuted }}>
            Daily submissions within selected range
          </p>

          {!data || data.timeline.length < 2 ? (
            <div className="h-56 flex items-center justify-center text-center px-4">
              <p className="text-xs leading-relaxed" style={{ color: textMuted }}>
                {data && data.timeline.length === 1
                  ? `Only 1 active date (${data.timeline[0].date}) in this range — at least 2 dates are needed to display a trend chart.`
                  : 'No activity recorded in the selected date range yet.'}
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: textMuted }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: textMuted }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="enquiries" name="Enquiries" stroke="#C8A75D" fill="rgba(200,167,93,0.2)" strokeWidth={2} />
                  <Area type="monotone" dataKey="subscribers" name="Subscribers" stroke="#2563eb" fill="rgba(37,99,235,0.15)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Lead Status Distribution */}
        <div className="p-5 rounded-2xl" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
          <h2 className="text-base font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
            Lead Status Distribution
          </h2>
          <p className="text-xs mb-4" style={{ color: textMuted }}>
            Current pipeline breakdown across all leads
          </p>

          {!data || data.metrics.totalLeads === 0 ? (
            <div className="h-56 flex items-center justify-center text-center px-4">
              <p className="text-xs" style={{ color: textMuted }}>
                No leads in database yet.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: textMuted }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: textMuted }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Leads" fill="#C8A75D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Service Distribution + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
          <h2 className="text-base font-bold mb-1" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
            Enquiries by Service Type
          </h2>
          <p className="text-xs mb-4" style={{ color: textMuted }}>
            Callback, Portfolio Review, and Goal Assessment
          </p>

          {!data || data.metrics.totalLeads === 0 ? (
            <div className="h-52 flex items-center justify-center">
              <p className="text-xs" style={{ color: textMuted }}>No service breakdown available yet.</p>
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.serviceDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: textMuted }} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: textMuted }} />
                  <Tooltip />
                  <Bar dataKey="value" name="Enquiries" fill="#0F766E" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Enquiry Activity */}
        <div className="p-5 rounded-2xl flex flex-col justify-between" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
                  Recent Enquiry Activity
                </h2>
                <p className="text-xs" style={{ color: textMuted }}>Latest 5 submissions from Supabase</p>
              </div>
              <Link
                href="/admin/leads"
                className="inline-flex items-center gap-1 text-xs font-semibold no-underline"
                style={{ color: '#C8A75D' }}
              >
                View All <ArrowRight size={13} />
              </Link>
            </div>

            {!data || data.recentLeads.length === 0 ? (
              <div className="py-12 text-center text-xs" style={{ color: textMuted }}>
                No enquiries recorded yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.recentLeads.map((lead) => {
                  const badge = getStatusBadgeStyle(lead.status);
                  return (
                    <div
                      key={lead.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl"
                      style={{
                        background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                        border: `1px solid ${borderCol}`,
                      }}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate" style={{ color: textPrimary }}>
                          {lead.name}
                        </div>
                        <div className="text-xs truncate" style={{ color: textMuted }}>
                          {getLeadTypeLabel(lead.type)} &bull; {formatAdminDate(lead.createdAt)}
                        </div>
                      </div>
                      <span
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0"
                        style={{ background: badge.bg, color: badge.color }}
                      >
                        {badge.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
