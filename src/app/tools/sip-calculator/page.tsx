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
import { formatCurrency } from '@/lib/formatters';

const formatINR = (value: number) => formatCurrency(value, 'INR', true);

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


type SIPInputProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  format: (value: number) => string;
  onChange: (value: number) => void;
};

function SIPInput({ id, label, value, min, max, step, unit, format, onChange }: SIPInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft?.trim()) {
      const typed = Number(draft);
      if (Number.isFinite(typed)) {
        const clamped = Math.min(max, Math.max(min, typed));
        const rounded = Number((Math.round((clamped - min) / step) * step + min).toFixed(2));
        onChange(rounded);
      }
    }
    setDraft(null);
  };

  return (
    <div className="sip-field">
      <div className="sip-field-header">
        <label htmlFor={id}>{label}</label>
        <div className="calculator-number-wrap">
          <input
            id={id}
            type="number"
            inputMode={step < 1 ? 'decimal' : 'numeric'}
            min={min}
            max={max}
            step={step}
            value={draft ?? value}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
            }}
            className="calculator-number"
          />
          <span aria-hidden="true">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={format(value)}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        className="sip-slider"
      />
      <div className="sip-range-limits" aria-hidden="true">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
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
    { id: 'sip-amount', label: 'Monthly SIP amount', value: sip, min: 500, max: 200000, step: 1, unit: '₹', format: formatINR, onChange: setSip },
    { id: 'sip-years', label: 'Investment duration', value: years, min: 1, max: 40, step: 1, unit: 'yr', format: (v: number) => v + (v === 1 ? ' year' : ' years'), onChange: setYears },
    { id: 'sip-return', label: 'Assumed annual return', value: rate, min: 4, max: 18, step: 0.1, unit: '%', format: (v: number) => v + '%', onChange: setRate },
    { id: 'sip-step-up', label: 'Annual SIP step-up', value: stepUp, min: 0, max: 20, step: 1, unit: '%', format: (v: number) => v + '%', onChange: setStepUp },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-light)' }}>

      <section className="calculator-intro">
        <div className="container-custom calculator-intro-inner">
          <div>
            <h1>SIP Growth Calculator</h1>
            <p>Estimate how monthly contributions and annual increases could grow over time.</p>
          </div>
          <Link href="/tools/wealth-studio" className="calculator-intro-link">
            Open Wealth Studio <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="calculator-workspace">
        <div className="container-custom sip-layout">
          <section className="sip-summary" aria-labelledby="sip-estimate-heading">
            <h2 id="sip-estimate-heading">Estimated maturity value</h2>
            <output data-testid="sip-maturity-value">{formatCurrency(result.corpus, 'INR')}</output>
            <p>After {years} {years === 1 ? 'year' : 'years'} with an assumed annual return of {rate}%. This is an illustration.</p>
          </section>

          <section className="sip-controls" aria-labelledby="sip-controls-heading">
            <div className="sip-controls-heading">
              <h2 id="sip-controls-heading">Your assumptions</h2>
              <button
                type="button"
                onClick={() => { setSip(10000); setYears(15); setRate(12); setStepUp(0); }}
              >
                Reset
              </button>
            </div>
            <p>Type a value or adjust the slider.</p>
            {sliders.map((slider) => <SIPInput key={slider.id} {...slider} />)}
          </section>

          <div className="sip-details">
            <dl className="sip-metrics">
              <div><dt>Total invested</dt><dd>{formatCurrency(result.totalInvested, 'INR')}</dd></div>
              <div><dt>Estimated growth</dt><dd>{formatCurrency(returns, 'INR')}</dd></div>
              <div><dt>Wealth multiplier</dt><dd>{multiplier.toFixed(2)}×</dd></div>
            </dl>

            {/* Growth chart */}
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
                href="/contact#send-message"
                className="btn-gold"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                Talk to us about starting a SIP <ArrowRight size={16} />
              </Link>
            </div>

            {/* Disclaimer */}
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', fontFamily: 'Inter, sans-serif', lineHeight: 1.7 }}>
              Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Projections shown are purely illustrative based on user-entered mathematical assumptions and do not constitute an assurance, guarantee, or forecast of actual future returns. Nexgen Finser is an AMFI-registered Mutual Fund Distributor (ARN-351221).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
