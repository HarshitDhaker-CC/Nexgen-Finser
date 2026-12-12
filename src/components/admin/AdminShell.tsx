'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Kanban,
  Mail,
  Settings,
  Activity,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Shield,
  Eye,
  EyeOff,
  Clock,
  Lock,
  KeyRound,
  Server,
} from 'lucide-react';
import { clearLegacyLocalLeads } from '@/lib/storage';
import { useAdminTheme } from './AdminThemeContext';

const SESSION_KEY = 'nexgen_admin_auth';

type AuthMode = 'supabase' | 'legacy_dev' | 'unconfigured';
type AdminRole = 'super_admin' | 'business_admin';

const BUSINESS_NAV_ITEMS = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Leads', href: '/admin/leads', icon: Users },
  { label: 'Sales Pipeline', href: '/admin/pipeline', icon: Kanban },
  { label: 'Newsletter', href: '/admin/newsletter', icon: Mail },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

const DEVELOPER_NAV_ITEMS = [
  { label: 'Activity Logs', href: '/admin/activity', icon: Activity },
  { label: 'System & Diagnostics', href: '/admin/system', icon: Server },
];

const PLANNED_MODULES = [
  'Clients',
  'Appointments',
  'Portfolio Reviews',
  'CAS Documents',
];

const PAGE_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/leads': 'Lead Management',
  '/admin/pipeline': 'Sales Pipeline',
  '/admin/newsletter': 'Newsletter Subscribers',
  '/admin/activity': 'Activity Logs',
  '/admin/system': 'System & Diagnostics',
  '/admin/settings': 'Account & Business Settings',
};

function AdminLoginGate({
  authMode,
  onAuthenticated,
}: {
  authMode: AuthMode;
  onAuthenticated: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload =
        authMode === 'supabase' ? { email, password } : { password };
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onAuthenticated();
      } else if (res.status === 429) {
        setError('Too many login attempts. Please wait before trying again.');
        setPassword('');
      } else if (res.status === 503) {
        setError('Admin authentication is not configured on this server.');
      } else {
        setError('Invalid credentials. Please try again.');
        setPassword('');
      }
    } catch {
      setError('Unable to verify. Please check your connection.');
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 60%, #132d54 100%)',
      }}
    >
      <div
        className="w-full max-w-md relative z-10 p-8 rounded-2xl"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(200,167,93,0.25)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="text-center mb-7">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: 'rgba(200,167,93,0.15)', border: '1px solid rgba(200,167,93,0.3)' }}
          >
            <Shield size={26} color="#C8A75D" />
          </div>
          <h1
            className="text-2xl font-bold text-white mb-1"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Nexgen Finser Portal
          </h1>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.62)', fontFamily: "'Work Sans', sans-serif" }}>
            {authMode === 'supabase'
              ? 'Authorized Administrator Sign-In'
              : authMode === 'legacy_dev'
                ? 'Development Migration Fallback Sign-In'
                : 'Authentication Configuration Required'}
          </p>
        </div>

        {authMode === 'unconfigured' ? (
          <div
            className="p-4 rounded-xl text-xs leading-relaxed"
            style={{
              background: 'rgba(239,68,68,0.12)',
              border: '1px solid rgba(239,68,68,0.3)',
              color: '#fecaca',
            }}
          >
            Administrator authentication is not configured on this server. Configure Supabase Auth (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPER_ADMIN_USER_ID`, `BUSINESS_ADMIN_USER_ID`) before accessing `/admin`.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === 'supabase' && (
              <div>
                <label
                  htmlFor="admin-email-input"
                  className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                  style={{ color: 'rgba(255,255,255,0.62)', fontFamily: "'Work Sans', sans-serif" }}
                >
                  Administrator Email
                </label>
                <input
                  id="admin-email-input"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@nexgenfinser.com"
                  autoFocus
                  required
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1.5px solid rgba(255,255,255,0.15)',
                    color: 'white',
                  }}
                />
              </div>
            )}

            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: 'rgba(255,255,255,0.62)', fontFamily: "'Work Sans', sans-serif" }}
              >
                {authMode === 'supabase' ? 'Password' : 'Admin Password'}
              </label>
              <div className="relative">
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  autoFocus={authMode !== 'supabase'}
                  required
                  className="w-full px-4 py-3 pr-12 rounded-xl text-sm outline-none transition-all duration-200"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: error ? '1.5px solid rgba(239,68,68,0.7)' : '1.5px solid rgba(255,255,255,0.15)',
                    color: 'white',
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                  style={{ color: 'rgba(255,255,255,0.6)' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs" style={{ color: '#fca5a5' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-60 cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #C8A75D 0%, #a8873d 100%)',
                color: 'white',
                fontFamily: "'Work Sans', sans-serif",
              }}
            >
              {loading ? 'Verifying…' : 'Sign In to Admin Portal'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function MfaChallengeGate({
  onVerified,
  onLogout,
}: {
  onVerified: () => void;
  onLogout: () => void;
}) {
  const [factorId, setFactorId] = useState<string>('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadFactor() {
      try {
        const res = await fetch('/api/admin/mfa', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const verified = (data.factors || []).find(
          (f: { id: string; status: string }) => f.status === 'verified'
        );
        if (verified) setFactorId(verified.id);
      } catch {
        setError('Unable to load authenticator factor.');
      }
    }
    loadFactor();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/mfa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'challenge_verify',
          factorId,
          code: code.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid verification code.');
        setCode('');
      } else {
        onVerified();
      }
    } catch {
      setError('Network error while verifying code.');
    }
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 60%, #132d54 100%)',
      }}
    >
      <div
        className="w-full max-w-md p-8 rounded-2xl"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(200,167,93,0.25)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: 'rgba(200,167,93,0.15)', border: '1px solid rgba(200,167,93,0.3)' }}
          >
            <KeyRound size={26} color="#C8A75D" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
            Two-Factor Verification
          </h1>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.62)' }}>
            Enter the 6-digit code from your authenticator app to unlock the admin portal.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            autoFocus
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="w-full px-4 py-3.5 rounded-xl text-center text-xl tracking-[0.35em] outline-none"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1.5px solid rgba(200,167,93,0.35)',
              color: 'white',
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          />

          {error && <p className="text-xs text-center" style={{ color: '#fca5a5' }}>{error}</p>}

          <button
            type="submit"
            disabled={loading || !factorId || code.length !== 6}
            className="w-full py-3 rounded-xl font-semibold text-sm disabled:opacity-50 cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #C8A75D 0%, #a8873d 100%)',
              color: 'white',
            }}
          >
            {loading ? 'Verifying…' : 'Verify Code'}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{
              background: 'rgba(255,255,255,0.06)',
              color: 'rgba(255,255,255,0.75)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/admin';
  const { theme, toggleTheme } = useAdminTheme();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('unconfigured');
  const [role, setRole] = useState<AdminRole | null>(null);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaEnrolled, setMfaEnrolled] = useState(false);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/verify', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (data.authMode) setAuthMode(data.authMode);

      if (res.ok && data.authenticated) {
        setAuthenticated(true);
        setRole(data.role ?? null);
        setMfaRequired(Boolean(data.mfaRequired));
        setMfaEnrolled(Boolean(data.mfaEnrolled));
        setExpiresAt(data.expiresAt || null);
      } else {
        setAuthenticated(false);
        setRole(null);
        setMfaRequired(false);
      }
    } catch {
      setAuthenticated(false);
      setRole(null);
    }
  }, []);

  useEffect(() => {
    clearLegacyLocalLeads();
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearLegacyLocalLeads();
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    setAuthenticated(false);
    setMfaRequired(false);
    setExpiresAt(null);
  };

  if (authenticated === null) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 100%)' }}
      >
        <div
          className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
          style={{ borderColor: '#C8A75D', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLoginGate authMode={authMode} onAuthenticated={checkSession} />;
  }

  if (mfaRequired) {
    return <MfaChallengeGate onVerified={checkSession} onLogout={handleLogout} />;
  }

  const isDark = theme === 'dark';
  const bgMain = isDark ? '#09111e' : '#f1f5f9';
  const bgSurface = isDark ? '#0f1c30' : '#ffffff';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,31,58,0.08)';
  const textPrimary = isDark ? '#f8fafc' : '#0B1F3A';
  const textSecondary = isDark ? 'rgba(255,255,255,0.62)' : '#64748b';
  const pageTitle = PAGE_TITLES[pathname] || 'Admin Portal';

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      <div
        className="flex items-center justify-between px-4 h-16 shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <Link href="/admin" className="flex items-center gap-2.5 no-underline overflow-hidden">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(200,167,93,0.16)', border: '1px solid rgba(200,167,93,0.35)' }}
          >
            <Shield size={18} color="#C8A75D" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate" style={{ fontFamily: "'Playfair Display', serif" }}>
                Nexgen Finser
              </div>
              <div className="text-[11px] truncate" style={{ color: '#C8A75D', fontFamily: "'IBM Plex Mono', monospace" }}>
                Admin CRM
              </div>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-white/70 hover:text-white"
          >
            <X size={18} />
          </button>
        ) : (
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {BUSINESS_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed && !isMobile ? item.label : undefined}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all no-underline"
              style={{
                background: active ? 'rgba(200,167,93,0.16)' : 'transparent',
                color: active ? '#dfc07a' : 'rgba(255,255,255,0.72)',
                border: active ? '1px solid rgba(200,167,93,0.3)' : '1px solid transparent',
                fontFamily: "'Work Sans', sans-serif",
              }}
            >
              <Icon size={18} className="shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}

        {role === 'super_admin' && (
          <div className="pt-4 mt-4 space-y-1" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            {(!collapsed || isMobile) && (
              <div
                className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: 'rgba(200,167,93,0.75)', fontFamily: "'Work Sans', sans-serif" }}
              >
                Developer Tools
              </div>
            )}
            {DEVELOPER_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all no-underline"
                  style={{
                    background: active ? 'rgba(200,167,93,0.16)' : 'transparent',
                    color: active ? '#dfc07a' : 'rgba(255,255,255,0.72)',
                    border: active ? '1px solid rgba(200,167,93,0.3)' : '1px solid transparent',
                    fontFamily: "'Work Sans', sans-serif",
                  }}
                >
                  <Icon size={18} className="shrink-0" />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        )}

        {(!collapsed || isMobile) && (
          <div className="pt-6 mt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <div
              className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: 'rgba(255,255,255,0.38)', fontFamily: "'Work Sans', sans-serif" }}
            >
              Planned Modules
            </div>
            <div className="space-y-1">
              {PLANNED_MODULES.map((mod) => (
                <div
                  key={mod}
                  aria-disabled="true"
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs"
                  style={{ color: 'rgba(255,255,255,0.38)', fontFamily: "'Work Sans', sans-serif" }}
                >
                  <span className="flex items-center gap-2">
                    <Lock size={12} /> {mod}
                  </span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded"
                    style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.45)' }}
                  >
                    Planned
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>

      <div className="p-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          style={{
            background: 'rgba(239,68,68,0.12)',
            color: '#fca5a5',
            border: '1px solid rgba(239,68,68,0.22)',
            fontFamily: "'Work Sans', sans-serif",
          }}
        >
          <LogOut size={15} />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: bgMain, color: textPrimary }}>
      <aside
        className="hidden lg:flex flex-col shrink-0 transition-all duration-200"
        style={{
          width: collapsed ? '76px' : '264px',
          background: 'linear-gradient(180deg, #070f1e 0%, #0B1F3A 100%)',
          borderRight: '1px solid rgba(200,167,93,0.16)',
        }}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside
            className="relative z-10 w-64 max-w-[80vw] h-full flex flex-col"
            style={{
              background: 'linear-gradient(180deg, #070f1e 0%, #0B1F3A 100%)',
              borderRight: '1px solid rgba(200,167,93,0.2)',
            }}
          >
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header
          className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30"
          style={{ background: bgSurface, borderBottom: `1px solid ${borderCol}` }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg"
              style={{ color: textPrimary, border: `1px solid ${borderCol}` }}
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-wider truncate" style={{ color: textSecondary, fontFamily: "'Work Sans', sans-serif" }}>
                Admin {pathname !== '/admin' ? `/ ${pageTitle}` : '/ Dashboard'}
              </div>
              <h1 className="text-base sm:text-lg font-bold truncate" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {role && (
              <span
                className="hidden md:inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-lg"
                style={{
                  background: role === 'super_admin' ? 'rgba(200,167,93,0.14)' : 'rgba(15,118,110,0.12)',
                  color: role === 'super_admin' ? '#C8A75D' : '#0F766E',
                }}
              >
                {role === 'super_admin' ? 'Developer · Super Admin' : 'Business Owner'}
              </span>
            )}

            {authMode === 'supabase' && (
              <Link
                href="/admin/settings"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg no-underline font-semibold"
                style={{
                  background: mfaEnrolled ? 'rgba(22,163,74,0.12)' : 'rgba(217,119,6,0.12)',
                  color: mfaEnrolled ? '#16a34a' : '#d97706',
                }}
              >
                <KeyRound size={12} />
                <span>{mfaEnrolled ? '2FA Active' : 'Enroll 2FA'}</span>
              </Link>
            )}

            {expiresAt && (
              <div
                className="hidden md:flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg"
                style={{
                  background: isDark ? 'rgba(255,255,255,0.05)' : '#f8fafc',
                  border: `1px solid ${borderCol}`,
                  color: textSecondary,
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
              >
                <Clock size={13} color="#C8A75D" />
                <span>Dev Session</span>
              </div>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              className="p-2 rounded-lg transition-colors cursor-pointer"
              style={{
                background: isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc',
                border: `1px solid ${borderCol}`,
                color: textPrimary,
              }}
            >
              {isDark ? <Sun size={17} color="#dfc07a" /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
              style={{
                background: isDark ? 'rgba(239,68,68,0.14)' : 'rgba(220,38,38,0.08)',
                color: isDark ? '#fca5a5' : '#dc2626',
                border: `1px solid ${isDark ? 'rgba(239,68,68,0.25)' : 'rgba(220,38,38,0.18)'}`,
                fontFamily: "'Work Sans', sans-serif",
              }}
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="admin-main flex-1 p-5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
