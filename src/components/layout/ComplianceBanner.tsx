'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { AMFI_ARN } from '@/lib/constants';

export default function ComplianceBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show unless dismissed this session
    const dismissed = sessionStorage.getItem('compliance-banner-dismissed');
    if (!dismissed) setVisible(true);
  }, []);

  const dismiss = () => {
    sessionStorage.setItem('compliance-banner-dismissed', '1');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #070f1e, #0B1F3A)',
        padding: '6px var(--container-px, 1rem)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        zIndex: 200,
        position: 'relative',
        width: '100%',
        maxWidth: '100%',
      }}
    >
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.375rem 0.75rem', flexWrap: 'wrap', minWidth: 0 }}>
        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.75)', fontFamily: "'Work Sans', sans-serif", lineHeight: 1.45 }}>
          ⚠️ Mutual Fund investments are subject to market risks, read all scheme related documents carefully.
        </span>
        <span style={{ fontSize: '11px', color: 'var(--gold)', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, letterSpacing: '0.03em', lineHeight: 1.45 }}>
          {AMFI_ARN} · AMFI-registered Mutual Fund Distributor
        </span>
      </div>
      <button
        onClick={dismiss}
        aria-label="Close compliance banner"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'rgba(255,255,255,0.5)',
          minWidth: '44px',
          minHeight: '44px',
          padding: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          transition: 'color 0.2s',
          borderRadius: '4px',
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.9)'; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)'; }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
