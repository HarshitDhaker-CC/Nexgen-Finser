'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

function formatINR(v: number): string {
  if (v >= 1e7) return `₹${(v / 1e7).toFixed(2)} Cr`;
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(2)} L`;
  if (v >= 1e3) return `₹${(v / 1e3).toFixed(1)}K`;
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

function calcSIP(sip: number, years: number, rate: number, stepUp: number) {
  const safeSip = Math.max(0, isNaN(sip) ? 0 : sip);
  const safeYears = Math.max(1, Math.min(isNaN(years) ? 1 : years, 50));
  const safeRate = Math.max(0, Math.min(isNaN(rate) ? 0 : rate, 100));
  const safeStepUp = Math.max(0, Math.min(isNaN(stepUp) ? 0 : stepUp, 100));

  const monthlyRate = safeRate > 0 ? Math.pow(1 + safeRate / 100, 1 / 12) - 1 : 0;
  let corpus = 0;
  let totalInvested = 0;
  let currentSIP = safeSip;
  const yearlyData: { year: number; corpus: number; invested: number }[] = [];

  for (let y = 1; y <= safeYears; y++) {
    if (y > 1 && safeStepUp > 0) currentSIP = currentSIP * (1 + safeStepUp / 100);
    for (let m = 0; m < 12; m++) {
      corpus = (corpus + currentSIP) * (1 + monthlyRate);
      totalInvested += currentSIP;
    }
    yearlyData.push({ year: y, corpus: Math.round(corpus), invested: Math.round(totalInvested) });
  }
  return { corpus: Math.round(corpus), totalInvested: Math.round(totalInvested), yearlyData };
}

export default function SIPCalculatorPage() {
  const [sip, setSip] = useState(10000);
  const [years, setYears] = useState(15);
  const [rate, setRate] = useState(12);
  const [stepUp, setStepUp] = useState(0);

  const result = useMemo(() => calcSIP(sip, years, rate, stepUp), [sip, years, rate, stepUp]);
  const returns = result.corpus - result.totalInvested;
  const multiplier = result.totalInvested > 0 ? result.corpus / result.totalInvested : 1;

  const sliders = [
    { label: 'Monthly SIP Amount', value: sip, min: 500, max: 200000, step: 500, format: (v: number) => formatINR(v), onChange: setSip },
    { label: 'Investment Duration', value: years, min: 1, max: 40, step: 1, format: (v: number) => `${v} Yrs`, onChange: setYears },
    { label: 'Illustrative Annual Return (Assumed)', value: rate, min: 4, max: 18, step: 0.5, format: (v: number) => `${v}%`, onChange: setRate },
    { label: 'Annual SIP Step-Up', value: stepUp, min: 0, max: 20, step: 1, format: (v: number) => `${v}%`, onChange: setStepUp },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-light)' }}>
      {/* Hero */}
      <section style={{ background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 55%, #132d54 100%)', padding: '5rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 60% at 80% 20%, rgba(200,167,93,0.07) 0%, transparent 60%)', pointerEvents: 'none' }} />
        <div className="container-custom" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <span className="section-label" style={{ background: 'rgba(200,167,93,0.12)', borderColor: 'rgba(200,167,93,0.3)', color: 'var(--gold)', display: 'inline-flex', margin: '0 auto 1rem' }}>
            Free Calculator
          </span>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2.25rem, 5vw, 3.25rem)', color: 'white', marginBottom: '1rem', lineHeight: 1.15 }}>
            SIP Growth{' '}
            <span style={{ color: 'var(--gold)' }}>Calculator</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: '520px', margin: '0 auto', lineHeight: 1.7, fontFamily: "'Work Sans', sans-serif" }}>
            Estimate your SIP maturity value in seconds. Adjust amount, duration, return rate, and annual step-up to model your wealth journey.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            <Link href="/tools/wealth-studio" style={{ fontFamily: "'Work Sans', sans-serif", fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              → Try Advanced: Wealth Projection Studio
            </Link>
          </div>
        </div>
      </section>

      {/* Calculator Body */}
      <section style={{ padding: '3rem 0 5rem' }}>
        <div className="container-custom">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '2rem', alignItems: 'start' }}>

            {/* Sliders Panel */}
            <div style={{ background: 'var(--navy)', borderRadius: '1.5rem', padding: 'clamp(1.25rem, 4vw, 2rem)', boxShadow: '0 8px 40px rgba(11,31,58,0.25)' }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'white', fontSize: '1.375rem', marginBottom: '1.75rem', fontWeight: 600 }}>
                Adjust Parameters
              </h2>
              {sliders.map((s) => (
                <div key={s.label} style={{ marginBottom: '1.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600, fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {s.label}
                    </span>
                    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, color: 'var(--gold)', fontSize: '1.0625rem' }}>
                      {s.format(s.value)}
                    </span>
                  </div>
                  <input
                    type="range"
                    aria-label={s.label}
                    aria-valuenow={s.value}
                    aria-valuemin={s.min}
                    aria-valuemax={s.max}
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={s.value}
                    onChange={(e) => s.onChange(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--gold)', height: '8px', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                    <span style={{ fontSize: '0.675rem', color: 'rgba(255,255,255,0.3)', fontFamily: 'Inter, sans-serif' }}>{s.format(s.min)}</span>
                    <span style={{ fontSize: '0.675rem', color: 'rgba(255,255,255,0.3)', fontFamily: 'Inter, sans-serif' }}>{s.format(s.max)}</span>
                  </div>
                </div>
              ))}

              {/* Quick reset */}
              <button
                onClick={() => { setSip(10000); setYears(15); setRate(12); setStepUp(0); }}
                style={{ width: '100%', minHeight: '44px', padding: '0.625rem', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.625rem', color: 'rgba(255,255,255,0.5)', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer', letterSpacing: '0.04em', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(200,167,93,0.1)'; (e.currentTarget as HTMLElement).style.color = 'var(--gold)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)'; }}
              >
                Reset to Defaults
              </button>
            </div>

            {/* Results Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* Metric Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))', gap: '1rem' }}>
                {[
                  { label: 'Total Invested', value: formatINR(result.totalInvested), color: 'var(--navy)' },
                  { label: 'Estimated Returns', value: formatINR(returns), color: '#0f766e' },
                  { label: 'Maturity Value', value: formatINR(result.corpus), color: 'var(--gold-dark, #b8862a)', large: true },
                  { label: 'Wealth Multiplier', value: `${multiplier.toFixed(2)}×`, color: '#7c3aed' },
                ].map((m) => (
                  <div
                    key={m.label}
                    style={{
                      background: 'white',
                      borderRadius: '1rem',
                      padding: '1.25rem',
                      border: '1px solid rgba(200,167,93,0.1)',
                      boxShadow: '0 4px 20px rgba(11,31,58,0.06)',
                      gridColumn: m.large ? 'span 2' : 'span 1',
                    }}
                  >
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: "'Work Sans', sans-serif", letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.375rem' }}>
                      {m.label}
                    </div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: m.large ? 'clamp(1.5rem, 4vw, 2rem)' : 'clamp(1.125rem, 3vw, 1.375rem)', fontWeight: 700, color: m.color }}>
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div style={{ background: 'white', borderRadius: '1rem', padding: 'clamp(1rem, 3vw, 1.5rem)', border: '1px solid rgba(200,167,93,0.1)', boxShadow: '0 4px 20px rgba(11,31,58,0.06)' }}>
                <div style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 700, color: 'var(--navy)', fontSize: '0.8rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Growth Projection
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={result.yearlyData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="sipCorpusGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C8A75D" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#C8A75D" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="sipInvestedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0B1F3A" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#0B1F3A" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(11,31,58,0.06)" />
                    <XAxis
                      dataKey="year"
                      tick={{ fontSize: 10, fill: '#9CA3AF', fontFamily: 'IBM Plex Mono, monospace' }}
                      tickFormatter={(v) => `Y${v}`}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#9CA3AF', fontFamily: 'IBM Plex Mono, monospace' }}
                      tickFormatter={(v) =>
                        v >= 1e7 ? `${(v / 1e7).toFixed(0)}Cr` :
                        v >= 1e5 ? `${(v / 1e5).toFixed(0)}L` :
                        `${(v / 1e3).toFixed(0)}K`
                      }
                      width={40}
                    />
                    <Tooltip
                      formatter={(value, name) => [typeof value === 'number' ? formatINR(value) : String(value), name === 'corpus' ? 'Corpus' : 'Invested']}
                      labelFormatter={(l) => `Year ${l}`}
                      contentStyle={{ background: 'white', border: '1px solid rgba(200,167,93,0.2)', borderRadius: '0.5rem', fontSize: '0.75rem', fontFamily: 'Inter, sans-serif' }}
                    />
                    <Area type="monotone" dataKey="invested" stroke="#0B1F3A" strokeWidth={1.5} fill="url(#sipInvestedGrad)" name="invested" />
                    <Area type="monotone" dataKey="corpus" stroke="#C8A75D" strokeWidth={2} fill="url(#sipCorpusGrad)" name="corpus" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* CTA */}
              <div style={{ background: 'linear-gradient(135deg, #070f1e, var(--navy))', borderRadius: '1rem', padding: '1.5rem', textAlign: 'center' }}>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontFamily: "'Work Sans', sans-serif", fontSize: '0.9375rem', marginBottom: '1rem', lineHeight: 1.6 }}>
                  Ready to start this SIP? Connect with our team to explore suitable mutual fund schemes.
                </p>
                <Link
                  href="/contact"
                  className="btn-gold"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  Start This SIP With Us <ArrowRight size={16} />
                </Link>
              </div>

              {/* Disclaimer */}
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', fontFamily: 'Inter, sans-serif', lineHeight: 1.7 }}>
                Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Projections shown are purely illustrative based on user-entered mathematical assumptions and do not constitute an assurance, guarantee, or forecast of actual future returns. Nexgen Finser is an AMFI-registered Mutual Fund Distributor (ARN-351221).
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
