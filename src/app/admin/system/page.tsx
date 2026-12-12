'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Database,
  Mail,
  Server,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Lock,
} from 'lucide-react';
import { useAdminTheme } from '@/components/admin/AdminThemeContext';

interface SystemInfo {
  appVersion: string;
  environment: string;
  authMode: string;
  supabaseAuthConfigured: boolean;
  databaseConfigured: boolean;
  databaseConnected: boolean;
  storageMode: string;
  emailStatus: string;
  rlsStatus: string;
  migrationsTracked: string[];
}

export default function AdminSystemPage() {
  const { theme } = useAdminTheme();
  const isDark = theme === 'dark';

  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/system', { cache: 'no-store' });
        if (res.status === 403) {
          setForbidden(true);
          return;
        }
        if (res.ok) {
          setInfo(await res.json());
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const cardBg = isDark ? '#0f1c30' : '#ffffff';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,31,58,0.08)';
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
          System diagnostics and infrastructure settings are managed by your technical administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="p-6 rounded-2xl space-y-4" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Database size={18} color="#C8A75D" />
            <h2 className="text-base font-bold" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
              System &amp; Infrastructure Diagnostics (Developer Only)
            </h2>
          </div>
          <Link
            href="/admin/activity"
            className="inline-flex items-center gap-1.5 text-xs font-semibold no-underline"
            style={{ color: '#C8A75D' }}
          >
            <Activity size={14} /> View Activity Logs
          </Link>
        </div>

        {loading || !info ? (
          <div className="h-32 rounded-xl bg-gray-400/15 animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Database Health</div>
              <div className="flex items-center gap-2 font-semibold" style={{ color: info.databaseConnected ? '#16a34a' : '#ef4444' }}>
                {info.databaseConnected ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                <span>{info.databaseConnected ? 'Connected (Supabase)' : 'Not Connected'}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Storage Mode</div>
              <div className="font-semibold text-xs sm:text-sm" style={{ color: textPrimary }}>{info.storageMode}</div>
            </div>

            <div className="p-4 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Application Version</div>
              <div className="font-semibold" style={{ fontFamily: "'IBM Plex Mono', monospace", color: textPrimary }}>
                v{info.appVersion} ({info.environment})
              </div>
            </div>

            <div className="p-4 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Email Provider (Resend)</div>
              <div className="flex items-center gap-2 font-semibold text-xs sm:text-sm" style={{ color: textPrimary }}>
                <Mail size={15} color="#C8A75D" /> {info.emailStatus}
              </div>
            </div>

            <div className="p-4 rounded-xl sm:col-span-2" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Authentication &amp; RLS</div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold" style={{ color: textPrimary }}>
                <Shield size={15} color="#16a34a" />
                <span>{info.rlsStatus} &bull; Supabase Auth: {info.supabaseAuthConfigured ? 'Active' : 'Pending User IDs'}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {info && (
        <div className="p-6 rounded-2xl space-y-3" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
          <div className="flex items-center gap-2">
            <Server size={17} color="#C8A75D" />
            <h3 className="text-sm font-bold" style={{ color: textPrimary }}>Tracked Migration Files</h3>
          </div>
          <ul className="space-y-1.5 text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace", color: textMuted }}>
            {info.migrationsTracked.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
