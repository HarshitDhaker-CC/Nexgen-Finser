'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Sun,
  Moon,
  KeyRound,
  Trash2,
  Shield,
} from 'lucide-react';
import { useAdminTheme } from '@/components/admin/AdminThemeContext';
import { formatAdminDateTime } from '@/components/admin/adminShared';

interface SettingsInfo {
  role: 'super_admin' | 'business_admin' | null;
  authMode: 'supabase' | 'legacy_dev' | 'unconfigured';
  adminEmail: string | null;
  mfaEnrolled: boolean;
  aal: string | null;
  sessionExpiresAt: string | null;
  businessProfile: {
    firmName: string;
    tagline: string;
    arn: string;
    email: string;
    phone: string;
    address: string;
  };
}

interface MfaFactor {
  id: string;
  friendlyName: string;
  status: string;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const { theme, setTheme } = useAdminTheme();
  const isDark = theme === 'dark';

  const [info, setInfo] = useState<SettingsInfo | null>(null);
  const [factors, setFactors] = useState<MfaFactor[]>([]);
  const [loading, setLoading] = useState(true);

  const [enrollData, setEnrollData] = useState<{ factorId: string; qrCode: string; uri: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [mfaMessage, setMfaMessage] = useState<string | null>(null);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      const [sRes, mRes] = await Promise.all([
        fetch('/api/admin/settings', { cache: 'no-store' }),
        fetch('/api/admin/mfa', { cache: 'no-store' }),
      ]);
      if (sRes.ok) setInfo(await sRes.json());
      if (mRes.ok) {
        const mData = await mRes.json();
        setFactors(Array.isArray(mData.factors) ? mData.factors : []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const startEnroll = async () => {
    setMfaError(null);
    setMfaMessage(null);
    const res = await fetch('/api/admin/mfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'enroll' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMfaError(data.error || 'Unable to start two-factor setup.');
      return;
    }
    setEnrollData({ factorId: data.factorId, qrCode: data.qrCode, uri: data.uri });
  };

  const confirmEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollData) return;
    setMfaError(null);
    const res = await fetch('/api/admin/mfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'challenge_verify',
        factorId: enrollData.factorId,
        code: verifyCode.trim(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMfaError(data.error || 'Invalid verification code.');
      return;
    }
    setEnrollData(null);
    setVerifyCode('');
    setMfaMessage('Two-factor authentication is now active for your account.');
    await loadSettings();
  };

  const removeFactor = async (factorId: string) => {
    if (confirmRemoveId !== factorId) {
      setConfirmRemoveId(factorId);
      setTimeout(() => setConfirmRemoveId((cur) => (cur === factorId ? null : cur)), 3500);
      return;
    }
    setMfaError(null);
    const res = await fetch('/api/admin/mfa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'unenroll', factorId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMfaError(data.error || 'Unable to remove authenticator app.');
      return;
    }
    setConfirmRemoveId(null);
    setMfaMessage('Authenticator app removed.');
    await loadSettings();
  };

  const cardBg = isDark ? '#0f1c30' : '#ffffff';
  const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,31,58,0.08)';
  const textPrimary = isDark ? '#f8fafc' : '#0B1F3A';
  const textMuted = isDark ? 'rgba(255,255,255,0.58)' : '#64748b';

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Business Profile */}
      <div className="p-6 rounded-2xl space-y-4 shadow-sm" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="flex items-center gap-2.5">
          <Building2 size={18} color="#C8A75D" />
          <h2 className="text-base font-bold" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
            Business Profile
          </h2>
        </div>

        {loading || !info ? (
          <div className="h-24 rounded-xl bg-gray-400/15 animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-3.5 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Firm Name</div>
              <div className="font-semibold" style={{ color: textPrimary }}>{info.businessProfile.firmName}</div>
            </div>
            <div className="p-3.5 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>AMFI Registration</div>
              <div className="font-semibold" style={{ color: textPrimary }}>
                {info.businessProfile.arn} ({info.businessProfile.tagline})
              </div>
            </div>
            <div className="p-3.5 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Business Contact</div>
              <div style={{ color: textPrimary }}>
                {info.businessProfile.phone} &bull; {info.businessProfile.email}
              </div>
            </div>
            <div className="p-3.5 rounded-xl" style={{ border: `1px solid ${borderCol}` }}>
              <div className="text-xs uppercase tracking-wider mb-1" style={{ color: textMuted }}>Office Address</div>
              <div style={{ color: textPrimary }}>{info.businessProfile.address}</div>
            </div>
          </div>
        )}
      </div>

      {/* Display Preferences */}
      <div className="p-6 rounded-2xl space-y-4 shadow-sm" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="flex items-center gap-2.5">
          <Sun size={18} color="#C8A75D" />
          <h2 className="text-base font-bold" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
            Display Preferences
          </h2>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{
              background: theme === 'light' ? '#C8A75D' : 'transparent',
              color: theme === 'light' ? '#ffffff' : textPrimary,
              border: `1px solid ${theme === 'light' ? '#C8A75D' : borderCol}`,
            }}
          >
            <Sun size={14} /> Light Theme
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{
              background: theme === 'dark' ? '#C8A75D' : 'transparent',
              color: theme === 'dark' ? '#ffffff' : textPrimary,
              border: `1px solid ${theme === 'dark' ? '#C8A75D' : borderCol}`,
            }}
          >
            <Moon size={14} /> Dark Theme
          </button>
        </div>
      </div>

      {/* Personal Account Security & MFA */}
      <div className="p-6 rounded-2xl space-y-4 shadow-sm" style={{ background: cardBg, border: `1px solid ${borderCol}` }}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <KeyRound size={18} color="#C8A75D" />
            <h2 className="text-base font-bold" style={{ fontFamily: "'Playfair Display', serif", color: textPrimary }}>
              Account Security &amp; Two-Factor Authentication
            </h2>
          </div>
          {info?.authMode === 'supabase' && (
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{
                background: info.mfaEnrolled ? 'rgba(22,163,74,0.12)' : 'rgba(217,119,6,0.12)',
                color: info.mfaEnrolled ? '#16a34a' : '#d97706',
              }}
            >
              {info.mfaEnrolled ? '2FA Enabled' : '2FA Not Enrolled'}
            </span>
          )}
        </div>

        {info && (
          <div className="space-y-2 text-xs sm:text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-2" style={{ borderBottom: `1px solid ${borderCol}` }}>
              <span style={{ color: textMuted }}>Account Role</span>
              <span className="font-semibold" style={{ color: textPrimary }}>
                {info.role === 'super_admin' ? 'Developer (Super Admin)' : 'Website Owner (Business Admin)'}
              </span>
            </div>
            {info.adminEmail && (
              <div className="flex flex-wrap justify-between gap-2 py-2" style={{ borderBottom: `1px solid ${borderCol}` }}>
                <span style={{ color: textMuted }}>Signed-In Email</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: textPrimary }}>{info.adminEmail}</span>
              </div>
            )}
            {info.sessionExpiresAt && (
              <div className="flex flex-wrap justify-between gap-2 py-2" style={{ borderBottom: `1px solid ${borderCol}` }}>
                <span style={{ color: textMuted }}>Session Expires</span>
                <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: textPrimary }}>
                  {formatAdminDateTime(info.sessionExpiresAt)}
                </span>
              </div>
            )}
          </div>
        )}

        {mfaMessage && (
          <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(22,163,74,0.12)', color: '#16a34a' }}>
            {mfaMessage}
          </div>
        )}
        {mfaError && (
          <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
            {mfaError}
          </div>
        )}

        {info?.authMode !== 'supabase' ? (
          <p className="text-xs leading-relaxed" style={{ color: textMuted }}>
            Two-factor authentication will be available here once your account login is activated by your technical administrator.
          </p>
        ) : (
          <div className="space-y-4">
            {factors.length > 0 && (
              <div className="space-y-2">
                {factors.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl text-xs"
                    style={{ border: `1px solid ${borderCol}` }}
                  >
                    <div>
                      <div className="font-semibold" style={{ color: textPrimary }}>{f.friendlyName}</div>
                      <div style={{ color: textMuted }}>Status: {f.status}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFactor(f.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer"
                      style={{ background: 'rgba(220,38,38,0.1)', color: '#ef4444' }}
                    >
                      <Trash2 size={12} />
                      {confirmRemoveId === f.id ? 'Confirm Remove?' : 'Remove'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {!enrollData && factors.length === 0 && (
              <button
                type="button"
                onClick={startEnroll}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ background: '#C8A75D', color: '#ffffff' }}
              >
                Set Up Authenticator App (Google / Microsoft Authenticator)
              </button>
            )}

            {enrollData && (
              <form onSubmit={confirmEnroll} className="p-4 rounded-xl space-y-4" style={{ border: `1px solid ${borderCol}` }}>
                <div className="text-xs leading-relaxed" style={{ color: textPrimary }}>
                  1. Scan this QR code with Google Authenticator or Microsoft Authenticator, then enter the 6-digit code below.
                </div>
                <div className="bg-white p-3 rounded-xl inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={enrollData.qrCode} alt="TOTP QR Code" width={180} height={180} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    className="px-3 py-2 rounded-xl text-sm outline-none"
                    style={{ border: `1px solid ${borderCol}`, color: textPrimary, fontFamily: "'IBM Plex Mono', monospace" }}
                  />
                  <button
                    type="submit"
                    disabled={verifyCode.length !== 6}
                    className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
                    style={{ background: '#0F766E', color: 'white' }}
                  >
                    Verify &amp; Activate
                  </button>
                </div>
              </form>
            )}

            <div className="flex items-start gap-2 pt-2 text-xs leading-relaxed" style={{ color: textMuted }}>
              <Shield size={14} className="shrink-0 mt-0.5" color="#C8A75D" />
              <span>
                {info.role === 'business_admin'
                  ? 'Need to reset your password or recover a lost authenticator device? Please contact your technical administrator for secure account recovery.'
                  : 'Account Recovery: Automated email is disabled. Recover access via your authorized Supabase project owner account in Supabase Dashboard → Authentication → Users.'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
