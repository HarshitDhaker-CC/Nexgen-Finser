'use client';

import { useState, useEffect } from 'react';
import { BUSINESS_PHONE_RAW } from '@/lib/constants';

const QUICK_MESSAGES = [
  { label: '📊 Portfolio Review', msg: 'Hi! I would like assistance with my mutual fund portfolio.' },
  { label: '💰 Start SIP', msg: 'Hi! I want to start a SIP. Please guide me.' },
  { label: '🏖️ Retirement Plan', msg: 'Hi! I need help with retirement planning.' },
  { label: '📞 Request Callback', msg: 'Hi! Please call me back at your earliest.' },
];

const PHONE = BUSINESS_PHONE_RAW;

export default function WhatsAppFloat() {
  const [open, setOpen] = useState(false);

  // Close panel on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      {/* Backdrop — close panel when clicking outside */}
      {open && (
        <div
          className="whatsapp-float-backdrop"
          onClick={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 998 }}
        />
      )}

      {/* Floating container */}
      <div
        className="whatsapp-float-widget"
        style={{
          position: 'fixed',
          zIndex: 999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '0.75rem',
        }}
      >

        {/* Quick message panel */}
        <div
          id="whatsapp-quick-messages"
          inert={!open}
          style={{
            background: 'white',
            borderRadius: '1rem',
            boxShadow: '0 8px 40px rgba(11,31,58,0.18)',
            border: '1px solid rgba(11,31,58,0.08)',
            overflow: 'hidden',
            width: 'min(240px, calc(100vw - 32px))',
            maxWidth: '240px',
            transformOrigin: 'bottom right',
            transform: open ? 'scale(1) translateY(0)' : 'scale(0.92) translateY(8px)',
            opacity: open ? 1 : 0,
            pointerEvents: open ? 'auto' : 'none',
            transition: 'transform 0.22s cubic-bezier(0.22,1,0.36,1), opacity 0.18s ease',
          }}
        >
          {/* Panel header */}
          <div style={{ background: '#25D366', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 700, fontSize: '0.875rem', color: 'white' }}>Nexgen Finser</div>
              <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.7rem', color: 'rgba(255,255,255,0.8)' }}>Typically replies instantly</div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp options"
              style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.875rem', lineHeight: 1 }}
            >
              ×
            </button>
          </div>

          {/* Quick messages */}
          <div style={{ padding: '0.75rem' }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.625rem', paddingLeft: '0.25rem' }}>Choose a quick message:</p>
            {QUICK_MESSAGES.map((qm) => (
              <a
                key={qm.label}
                href={`https://wa.me/${PHONE}?text=${encodeURIComponent(qm.msg)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.625rem 0.75rem',
                  borderRadius: '0.625rem',
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  color: 'var(--navy)',
                  textDecoration: 'none',
                  transition: 'background 0.15s ease',
                  marginBottom: '0.25rem',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(37,211,102,0.08)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {qm.label}
              </a>
            ))}
          </div>
        </div>

        {/* Main WhatsApp button */}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Chat on WhatsApp"
          aria-expanded={open}
          aria-controls="whatsapp-quick-messages"
          data-testid="whatsapp-float"
          className="whatsapp-main-btn"
          style={{
            borderRadius: '50%',
            background: '#25D366',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(37,211,102,0.4)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 28px rgba(37,211,102,0.55)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'scale(1)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(37,211,102,0.4)'; }}
        >
          {open ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
              <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
          )}
        </button>
      </div>
    </>
  );
}
