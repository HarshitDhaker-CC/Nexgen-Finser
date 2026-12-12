'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, Info } from 'lucide-react';
import { formatIndianCurrency } from '@/lib/calculations';
import { MF_STANDARD_WARNING } from '@/lib/constants';
import {
  calculateSIP,
  calculateStepUpSIP,
  calculateLumpSum,
  calculateRetirement,
  calculateGoalPlanning,
  calculateInflation,
  calculateSWP,
} from '@/lib/calculatorFormulas';

type CalcTab =
  | 'sip'
  | 'stepup'
  | 'lumpsum'
  | 'retirement'
  | 'goal'
  | 'inflation'
  | 'swp';

const TABS: { id: CalcTab; label: string }[] = [
  { id: 'sip', label: 'SIP' },
  { id: 'stepup', label: 'Step-Up SIP' },
  { id: 'lumpsum', label: 'Lump Sum' },
  { id: 'retirement', label: 'Retirement' },
  { id: 'goal', label: 'Goal Planning' },
  { id: 'inflation', label: 'Inflation' },
  { id: 'swp', label: 'SWP' },
];

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (val: number) => void;
}

function SliderControl({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: SliderControlProps) {
  return (
    <div style={{ marginBottom: '1.25rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.4rem',
          gap: '0.5rem',
        }}
      >
        <label
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontWeight: 600,
            fontSize: '0.78rem',
            color: 'rgba(255, 255, 255, 0.72)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </label>
        <span
          style={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontWeight: 600,
            fontSize: '0.95rem',
            color: 'var(--gold-light)',
          }}
        >
          {displayValue}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider-gold"
        style={{ width: '100%' }}
      />
    </div>
  );
}

export default function InteractiveCalculatorsSection() {
  const [activeTab, setActiveTab] = useState<CalcTab>('sip');

  // Shared & specific parameters (user-adjustable)
  const [monthlySip, setMonthlySip] = useState(10000);
  const [years, setYears] = useState(15);
  const [assumedRate, setAssumedRate] = useState(10);
  const [stepUpPct, setStepUpPct] = useState(10);
  const [lumpSumAmount, setLumpSumAmount] = useState(500000);
  const [inflationPct, setInflationPct] = useState(6);
  const [goalToday, setGoalToday] = useState(2500000);

  // Retirement inputs
  const [currentAge, setCurrentAge] = useState(30);
  const [retirementAge, setRetirementAge] = useState(60);
  const [monthlyExpense, setMonthlyExpense] = useState(50000);
  const [postRetireRate, setPostRetireRate] = useState(7);

  // SWP inputs
  const [swpCorpus, setSwpCorpus] = useState(5000000);
  const [swpMonthly, setSwpMonthly] = useState(30000);

  const output = useMemo(() => {
    switch (activeTab) {
      case 'sip': {
        const res = calculateSIP(monthlySip, years, assumedRate);
        return {
          primaryLabel: 'Illustrative Future Value',
          primaryValue: formatIndianCurrency(res.estimatedValue),
          secondaryA: { label: 'Total Invested', value: formatIndianCurrency(res.invested) },
          secondaryB: { label: 'Illustrative Gain', value: formatIndianCurrency(res.estimatedGain) },
          investedRatio: res.estimatedValue > 0 ? (res.invested / res.estimatedValue) * 100 : 100,
          assumptionNote: `Assumes monthly investment of ${formatIndianCurrency(monthlySip)} for ${years} years compounded monthly at an illustrative ${assumedRate}% p.a.`,
        };
      }
      case 'stepup': {
        const res = calculateStepUpSIP(monthlySip, years, assumedRate, stepUpPct);
        return {
          primaryLabel: 'Illustrative Step-Up Value',
          primaryValue: formatIndianCurrency(res.estimatedValue),
          secondaryA: { label: 'Total Invested', value: formatIndianCurrency(res.invested) },
          secondaryB: { label: 'Illustrative Gain', value: formatIndianCurrency(res.estimatedGain) },
          investedRatio: res.estimatedValue > 0 ? (res.invested / res.estimatedValue) * 100 : 100,
          assumptionNote: `Assumes starting SIP of ${formatIndianCurrency(monthlySip)}/month increasing by ${stepUpPct}% annually for ${years} years at ${assumedRate}% p.a.`,
        };
      }
      case 'lumpsum': {
        const res = calculateLumpSum(lumpSumAmount, years, assumedRate);
        return {
          primaryLabel: 'Illustrative Maturity Value',
          primaryValue: formatIndianCurrency(res.estimatedValue),
          secondaryA: { label: 'Initial Investment', value: formatIndianCurrency(res.invested) },
          secondaryB: { label: 'Illustrative Gain', value: formatIndianCurrency(res.estimatedGain) },
          investedRatio: res.estimatedValue > 0 ? (res.invested / res.estimatedValue) * 100 : 100,
          assumptionNote: `Assumes a one-time investment of ${formatIndianCurrency(lumpSumAmount)} compounded annually for ${years} years at ${assumedRate}% p.a.`,
        };
      }
      case 'retirement': {
        const safeRetireAge = Math.max(currentAge + 1, retirementAge);
        const res = calculateRetirement(
          currentAge,
          safeRetireAge,
          monthlyExpense,
          inflationPct,
          assumedRate,
          postRetireRate,
          85
        );
        return {
          primaryLabel: 'Illustrative Retirement Corpus',
          primaryValue: formatIndianCurrency(res.estimatedCorpusNeeded),
          secondaryA: {
            label: `Monthly Expense at Age ${safeRetireAge}`,
            value: formatIndianCurrency(res.monthlyExpenseAtRetirement),
          },
          secondaryB: {
            label: 'Illustrative Monthly SIP',
            value: formatIndianCurrency(res.illustrativeMonthlySip),
          },
          investedRatio: 45,
          assumptionNote: `Assumes ${inflationPct}% inflation, ${assumedRate}% p.a. pre-retirement, ${postRetireRate}% p.a. post-retirement, and life expectancy of 85 years.`,
        };
      }
      case 'goal': {
        const res = calculateGoalPlanning(goalToday, years, inflationPct, assumedRate);
        return {
          primaryLabel: 'Inflation-Adjusted Goal',
          primaryValue: formatIndianCurrency(res.inflationAdjustedGoal),
          secondaryA: {
            label: 'Illustrative Monthly SIP',
            value: formatIndianCurrency(res.illustrativeMonthlySip),
          },
          secondaryB: {
            label: 'Total Contributions',
            value: formatIndianCurrency(res.totalEstimatedContribution),
          },
          investedRatio:
            res.inflationAdjustedGoal > 0
              ? (res.totalEstimatedContribution / res.inflationAdjustedGoal) * 100
              : 100,
          assumptionNote: `Adjusts today's cost (${formatIndianCurrency(goalToday)}) for ${inflationPct}% annual inflation over ${years} years at ${assumedRate}% p.a. assumed return.`,
        };
      }
      case 'inflation': {
        const res = calculateInflation(goalToday, years, inflationPct);
        return {
          primaryLabel: `Estimated Cost in ${years} Years`,
          primaryValue: formatIndianCurrency(res.futureCost),
          secondaryA: { label: 'Cost Today', value: formatIndianCurrency(res.currentCost) },
          secondaryB: {
            label: 'Inflation Impact',
            value: formatIndianCurrency(res.purchasingPowerLoss),
          },
          investedRatio: res.futureCost > 0 ? (res.currentCost / res.futureCost) * 100 : 100,
          assumptionNote: `Compounds today's cost at ${inflationPct}% annual inflation over ${years} years.`,
        };
      }
      case 'swp': {
        const res = calculateSWP(swpCorpus, swpMonthly, years, assumedRate);
        const total = res.totalWithdrawn + res.remainingCorpus;
        return {
          primaryLabel: 'Illustrative Remaining Corpus',
          primaryValue: formatIndianCurrency(res.remainingCorpus),
          secondaryA: {
            label: 'Total Withdrawn',
            value: formatIndianCurrency(res.totalWithdrawn),
          },
          secondaryB: {
            label: 'Starting Corpus',
            value: formatIndianCurrency(res.initialCorpus),
          },
          investedRatio: total > 0 ? (res.totalWithdrawn / total) * 100 : 50,
          assumptionNote: `Assumes monthly withdrawal of ${formatIndianCurrency(swpMonthly)} for ${years} years with remaining balance compounding at ${assumedRate}% p.a.`,
        };
      }
    }
  }, [
    activeTab,
    monthlySip,
    years,
    assumedRate,
    stepUpPct,
    lumpSumAmount,
    inflationPct,
    goalToday,
    currentAge,
    retirementAge,
    monthlyExpense,
    postRetireRate,
    swpCorpus,
    swpMonthly,
  ]);

  const ratioClamped = Math.max(5, Math.min(95, output.investedRatio));

  return (
    <section
      id="calculators-suite"
      style={{
        background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy) 55%, #132d54 100%)',
        padding: 'clamp(3.5rem, 6vw, 5.5rem) 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container-custom" style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span
            className="section-label"
            style={{
              background: 'rgba(200, 167, 93, 0.12)',
              borderColor: 'rgba(200, 167, 93, 0.3)',
              color: 'var(--gold)',
            }}
          >
            Illustrative Calculators
          </span>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(1.875rem, 4vw, 2.75rem)',
              color: 'white',
              marginTop: '0.5rem',
            }}
          >
            Model Your <span style={{ color: 'var(--gold)' }}>Financial Assumptions</span>
          </h2>
          <p
            style={{
              color: 'rgba(255, 255, 255, 0.65)',
              maxWidth: '580px',
              margin: '0.875rem auto 0',
              lineHeight: 1.7,
              fontSize: '0.975rem',
            }}
          >
            Adjust the sliders below to explore hypothetical mathematical illustrations across SIP, lump sum, retirement, inflation, and SWP scenarios.
          </p>
        </div>

        {/* Calculator Tabs */}
        <div
          role="tablist"
          aria-label="Financial Calculators"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.5rem',
            marginBottom: '2rem',
          }}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '0.6rem 1.125rem',
                  borderRadius: '2rem',
                  border: isActive
                    ? '1px solid var(--gold)'
                    : '1px solid rgba(255, 255, 255, 0.16)',
                  background: isActive
                    ? 'linear-gradient(135deg, var(--gold) 0%, var(--gold-dark) 100%)'
                    : 'rgba(255, 255, 255, 0.05)',
                  color: isActive ? 'white' : 'rgba(255, 255, 255, 0.78)',
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 600,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Main Calculator Card */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            border: '1px solid rgba(200, 167, 93, 0.22)',
            borderRadius: '1.5rem',
            padding: 'clamp(1.25rem, 4vw, 2.5rem)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '2rem',
              alignItems: 'center',
            }}
          >
            {/* Left: Sliders */}
            <div>
              {(activeTab === 'sip' || activeTab === 'stepup') && (
                <>
                  <SliderControl
                    label="Monthly SIP Amount"
                    value={monthlySip}
                    min={500}
                    max={200000}
                    step={500}
                    displayValue={formatIndianCurrency(monthlySip)}
                    onChange={setMonthlySip}
                  />
                  {activeTab === 'stepup' && (
                    <SliderControl
                      label="Annual Step-Up"
                      value={stepUpPct}
                      min={0}
                      max={25}
                      step={1}
                      displayValue={`${stepUpPct}%`}
                      onChange={setStepUpPct}
                    />
                  )}
                  <SliderControl
                    label="Investment Horizon"
                    value={years}
                    min={1}
                    max={40}
                    step={1}
                    displayValue={`${years} Yrs`}
                    onChange={setYears}
                  />
                  <SliderControl
                    label="Assumed Annual Return (Illustrative)"
                    value={assumedRate}
                    min={2}
                    max={15}
                    step={0.5}
                    displayValue={`${assumedRate}%`}
                    onChange={setAssumedRate}
                  />
                </>
              )}

              {activeTab === 'lumpsum' && (
                <>
                  <SliderControl
                    label="One-Time Investment"
                    value={lumpSumAmount}
                    min={10000}
                    max={10000000}
                    step={10000}
                    displayValue={formatIndianCurrency(lumpSumAmount)}
                    onChange={setLumpSumAmount}
                  />
                  <SliderControl
                    label="Investment Horizon"
                    value={years}
                    min={1}
                    max={40}
                    step={1}
                    displayValue={`${years} Yrs`}
                    onChange={setYears}
                  />
                  <SliderControl
                    label="Assumed Annual Return (Illustrative)"
                    value={assumedRate}
                    min={2}
                    max={15}
                    step={0.5}
                    displayValue={`${assumedRate}%`}
                    onChange={setAssumedRate}
                  />
                </>
              )}

              {activeTab === 'retirement' && (
                <>
                  <SliderControl
                    label="Current Age"
                    value={currentAge}
                    min={20}
                    max={60}
                    step={1}
                    displayValue={`${currentAge} Yrs`}
                    onChange={(v) => {
                      setCurrentAge(v);
                      if (retirementAge <= v) setRetirementAge(Math.min(70, v + 5));
                    }}
                  />
                  <SliderControl
                    label="Target Retirement Age"
                    value={retirementAge}
                    min={Math.min(69, currentAge + 1)}
                    max={70}
                    step={1}
                    displayValue={`${retirementAge} Yrs`}
                    onChange={setRetirementAge}
                  />
                  <SliderControl
                    label="Current Monthly Expense"
                    value={monthlyExpense}
                    min={15000}
                    max={500000}
                    step={5000}
                    displayValue={formatIndianCurrency(monthlyExpense)}
                    onChange={setMonthlyExpense}
                  />
                  <SliderControl
                    label="Assumed Inflation"
                    value={inflationPct}
                    min={2}
                    max={12}
                    step={0.5}
                    displayValue={`${inflationPct}%`}
                    onChange={setInflationPct}
                  />
                  <SliderControl
                    label="Pre-Retirement Return (Assumed)"
                    value={assumedRate}
                    min={4}
                    max={15}
                    step={0.5}
                    displayValue={`${assumedRate}%`}
                    onChange={setAssumedRate}
                  />
                  <SliderControl
                    label="Post-Retirement Return (Assumed)"
                    value={postRetireRate}
                    min={4}
                    max={12}
                    step={0.5}
                    displayValue={`${postRetireRate}%`}
                    onChange={setPostRetireRate}
                  />
                </>
              )}

              {activeTab === 'goal' && (
                <>
                  <SliderControl
                    label="Goal Cost Today"
                    value={goalToday}
                    min={100000}
                    max={50000000}
                    step={100000}
                    displayValue={formatIndianCurrency(goalToday)}
                    onChange={setGoalToday}
                  />
                  <SliderControl
                    label="Years to Goal"
                    value={years}
                    min={1}
                    max={35}
                    step={1}
                    displayValue={`${years} Yrs`}
                    onChange={setYears}
                  />
                  <SliderControl
                    label="Assumed Inflation"
                    value={inflationPct}
                    min={2}
                    max={12}
                    step={0.5}
                    displayValue={`${inflationPct}%`}
                    onChange={setInflationPct}
                  />
                  <SliderControl
                    label="Assumed Annual Return (Illustrative)"
                    value={assumedRate}
                    min={2}
                    max={15}
                    step={0.5}
                    displayValue={`${assumedRate}%`}
                    onChange={setAssumedRate}
                  />
                </>
              )}

              {activeTab === 'inflation' && (
                <>
                  <SliderControl
                    label="Current Expense / Cost"
                    value={goalToday}
                    min={50000}
                    max={20000000}
                    step={50000}
                    displayValue={formatIndianCurrency(goalToday)}
                    onChange={setGoalToday}
                  />
                  <SliderControl
                    label="Time Horizon"
                    value={years}
                    min={1}
                    max={35}
                    step={1}
                    displayValue={`${years} Yrs`}
                    onChange={setYears}
                  />
                  <SliderControl
                    label="Assumed Inflation Rate"
                    value={inflationPct}
                    min={2}
                    max={12}
                    step={0.5}
                    displayValue={`${inflationPct}%`}
                    onChange={setInflationPct}
                  />
                </>
              )}

              {activeTab === 'swp' && (
                <>
                  <SliderControl
                    label="Initial Corpus"
                    value={swpCorpus}
                    min={500000}
                    max={50000000}
                    step={100000}
                    displayValue={formatIndianCurrency(swpCorpus)}
                    onChange={setSwpCorpus}
                  />
                  <SliderControl
                    label="Monthly Withdrawal"
                    value={swpMonthly}
                    min={5000}
                    max={300000}
                    step={5000}
                    displayValue={formatIndianCurrency(swpMonthly)}
                    onChange={setSwpMonthly}
                  />
                  <SliderControl
                    label="Withdrawal Duration"
                    value={years}
                    min={1}
                    max={35}
                    step={1}
                    displayValue={`${years} Yrs`}
                    onChange={setYears}
                  />
                  <SliderControl
                    label="Assumed Annual Return (Illustrative)"
                    value={assumedRate}
                    min={2}
                    max={14}
                    step={0.5}
                    displayValue={`${assumedRate}%`}
                    onChange={setAssumedRate}
                  />
                </>
              )}
            </div>

            {/* Right: Output Card */}
            <div
              style={{
                background: 'rgba(11, 31, 58, 0.72)',
                border: '1px solid rgba(200, 167, 93, 0.25)',
                borderRadius: '1.25rem',
                padding: 'clamp(1.25rem, 3vw, 2rem)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.75rem',
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--gold-light)',
                  marginBottom: '0.5rem',
                }}
              >
                <Calculator size={14} /> {output.primaryLabel}
              </div>

              <div
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 'clamp(1.85rem, 4vw, 2.5rem)',
                  fontWeight: 700,
                  color: 'white',
                  lineHeight: 1.15,
                  marginBottom: '1.25rem',
                }}
              >
                {output.primaryValue}
              </div>

              {/* Breakdown bar */}
              <div style={{ marginBottom: '1.25rem' }}>
                <div
                  style={{
                    height: '10px',
                    borderRadius: '999px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    overflow: 'hidden',
                    display: 'flex',
                  }}
                >
                  <div
                    style={{
                      width: `${ratioClamped}%`,
                      background: 'rgba(255, 255, 255, 0.55)',
                      transition: 'width 0.3s ease',
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      background: 'linear-gradient(90deg, var(--gold-dark), var(--gold-light))',
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '1rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div
                  style={{
                    padding: '0.875rem',
                    borderRadius: '0.875rem',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.55)', fontFamily: "'Work Sans', sans-serif", marginBottom: '0.25rem' }}>
                    {output.secondaryA.label}
                  </div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, fontSize: '1.05rem', color: 'white' }}>
                    {output.secondaryA.value}
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.875rem',
                    borderRadius: '0.875rem',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.55)', fontFamily: "'Work Sans', sans-serif", marginBottom: '0.25rem' }}>
                    {output.secondaryB.label}
                  </div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontWeight: 700, fontSize: '1.05rem', color: 'var(--gold-light)' }}>
                    {output.secondaryB.value}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  padding: '0.875rem',
                  borderRadius: '0.75rem',
                  background: 'rgba(200, 167, 93, 0.08)',
                  border: '1px solid rgba(200, 167, 93, 0.18)',
                  marginBottom: '1.25rem',
                }}
              >
                <Info size={15} color="var(--gold)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <p style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.72)', lineHeight: 1.55 }}>
                  {output.assumptionNote}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link href="/tools/wealth-studio" className="btn-gold">
                  Open Full Wealth Studio <ArrowRight size={16} />
                </Link>
                <Link href="/tools/sip-calculator" className="btn-outline-gold">
                  Dedicated SIP Page
                </Link>
              </div>
            </div>
          </div>

          <p
            style={{
              marginTop: '1.5rem',
              paddingTop: '1rem',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.75rem',
              color: 'rgba(255, 255, 255, 0.5)',
              lineHeight: 1.6,
              textAlign: 'center',
            }}
          >
            <strong>Illustration Disclaimer:</strong> These figures are strictly hypothetical mathematical illustrations based on user-adjusted assumptions and do not represent actual or promised mutual fund returns. Markets do not deliver fixed returns. {MF_STANDARD_WARNING}
          </p>
        </div>
      </div>
    </section>
  );
}
