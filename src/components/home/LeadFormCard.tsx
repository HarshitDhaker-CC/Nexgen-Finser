'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { addLead } from '@/lib/storage';

interface LeadForm {
  name: string;
  phone: string;
  message: string;
}

interface LeadFormCardProps {
  type: 'callback' | 'portfolio_review' | 'health_check';
  title: string;
  description: string;
  icon: React.ReactNode;
}

export default function LeadFormCard({ type, title, description, icon }: LeadFormCardProps) {
  const [form, setForm] = useState<LeadForm>({ name: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = form.name.trim();
    const trimmedPhone = form.phone.trim();

    if (!trimmedName || !trimmedPhone) {
      setError('Please provide your name and phone number.');
      return;
    }

    if (trimmedPhone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, name: trimmedName, phone: trimmedPhone, message: form.message.trim() }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Unable to submit request. Please try again.');
      }

      setSubmitted(true);
      setError(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error';
      // Attempt local storage backup only on network failure
      try {
        addLead({ type, name: trimmedName, phone: trimmedPhone, message: form.message.trim() });
      } catch {
        // ignore
      }
      setError(message.includes('fetch') || message.includes('Network') 
        ? 'Network error. A local copy was saved, but please also WhatsApp or call us directly.' 
        : message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ background: 'white', borderRadius: '1.5rem', padding: '2.5rem', border: '1px solid rgba(200,167,93,0.15)', boxShadow: '0 4px 24px rgba(11,31,58,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '360px', textAlign: 'center', gap: '1rem' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'rgba(15,118,110,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckCircle2 size={36} color="var(--emerald)" />
        </div>
        <h3 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--navy)', fontSize: '1.5rem' }}>Thank You!</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          We&apos;ve received your request. Our representative will contact you within 24 business hours.
        </p>
        <button
          onClick={() => { setSubmitted(false); setForm({ name: '', phone: '', message: '' }); setError(null); }}
          className="btn-outline"
          style={{ marginTop: '0.5rem', fontSize: '0.875rem', padding: '0.625rem 1.5rem' }}
        >
          Submit Another
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: 'white', borderRadius: '1.5rem', padding: 'clamp(1.25rem, 4vw, 2.5rem)', border: '1px solid rgba(200,167,93,0.15)', boxShadow: '0 4px 24px rgba(11,31,58,0.07)', display: 'flex', flexDirection: 'column', gap: '1.25rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg, var(--gold-dark), var(--gold-light))' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
        <div style={{ width: '52px', height: '52px', borderRadius: '0.875rem', background: 'rgba(11,31,58,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--navy)' }}>
          {icon}
        </div>
        <div>
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--navy)', fontSize: '1.25rem', marginBottom: '0.125rem' }}>{title}</h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{description}</p>
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '0.75rem', color: '#dc2626', fontSize: '0.8125rem', lineHeight: 1.4 }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        <div>
          <label htmlFor={`name-${type}`} style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--navy)', marginBottom: '0.25rem' }}>
            Full Name *
          </label>
          <input
            id={`name-${type}`}
            type="text"
            required
            placeholder="Your Full Name"
            maxLength={100}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-premium"
            style={{ width: '100%', fontFamily: 'Inter, sans-serif', fontSize: '0.9375rem' }}
          />
        </div>

        <div>
          <label htmlFor={`phone-${type}`} style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--navy)', marginBottom: '0.25rem' }}>
            Phone Number *
          </label>
          <input
            id={`phone-${type}`}
            type="tel"
            required
            placeholder="10-digit mobile number"
            maxLength={15}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input-premium"
            style={{ width: '100%', fontFamily: 'Inter, sans-serif', fontSize: '0.9375rem' }}
          />
        </div>

        <div>
          <label htmlFor={`message-${type}`} style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--navy)', marginBottom: '0.25rem' }}>
            Message (optional)
          </label>
          <textarea
            id={`message-${type}`}
            placeholder="How can we assist you?"
            rows={3}
            maxLength={1000}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="input-premium"
            style={{ width: '100%', resize: 'none', fontFamily: 'Inter, sans-serif', fontSize: '0.9375rem' }}
          />
        </div>

        <button type="submit" className="btn-gold" style={{ justifyContent: 'center', opacity: loading ? 0.7 : 1 }} disabled={loading}>
          {loading ? 'Submitting…' : 'Submit Request'}
          {!loading && <ArrowRight size={16} />}
        </button>

        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.45, textAlign: 'center' }}>
          Your contact details are used solely to respond to your inquiry. Mutual Fund investments are subject to market risks.
        </p>
      </form>
    </div>
  );
}
