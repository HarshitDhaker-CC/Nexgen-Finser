'use client';

import { useState } from 'react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } catch {
      setError('Unable to subscribe. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, #070f1e 0%, var(--navy) 60%, #132d54 100%)',
        borderRadius: '1.5rem',
        padding: 'clamp(2rem, 5vw, 3rem)',
        textAlign: 'center',
        margin: '4rem 0 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow overlay */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 50% 0%, rgba(200,167,93,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div
          className="section-label"
          style={{ background: 'rgba(200,167,93,0.12)', borderColor: 'rgba(200,167,93,0.3)', color: 'var(--gold)', display: 'inline-flex', margin: '0 auto 1rem' }}
        >
          Weekly Newsletter
        </div>
        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            color: 'white',
            fontSize: 'clamp(1.5rem, 4vw, 1.875rem)',
            marginBottom: '0.75rem',
            fontWeight: 700,
          }}
        >
          Weekly Financial Insights
        </h3>
        <p
          style={{
            color: 'rgba(255,255,255,0.6)',
            marginBottom: '1.75rem',
            fontFamily: "'Work Sans', sans-serif",
            maxWidth: '480px',
            margin: '0 auto 1.75rem',
            lineHeight: 1.7,
          }}
        >
          Receive weekly mutual fund education updates, SIP insights, and tax-awareness notes every Monday.
        </p>

        {submitted ? (
          <div
            style={{
              padding: '1rem 2rem',
              background: 'rgba(74,222,128,0.1)',
              border: '1px solid rgba(74,222,128,0.3)',
              borderRadius: '1rem',
              display: 'inline-block',
            }}
          >
            <span style={{ color: '#4ade80', fontWeight: 600, fontFamily: "'Work Sans', sans-serif" }}>
              ✓ You&apos;re subscribed! Welcome to the community.
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', gap: '0.75rem', maxWidth: '420px', margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="input-premium"
              style={{ flex: '1 1 200px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)', color: 'white', minWidth: 0 }}
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-gold"
              style={{ flexShrink: 0, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? 'Subscribing…' : 'Subscribe Free'}
            </button>
          </form>
        )}

        {error && (
          <p style={{ color: '#f87171', fontSize: '0.875rem', marginTop: '0.75rem', fontFamily: 'Inter, sans-serif' }}>{error}</p>
        )}
        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', marginTop: '1rem', fontFamily: 'Inter, sans-serif' }}>
          No spam. Unsubscribe anytime.
        </p>
      </div>
    </div>
  );
}
