'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCcw, Compass, CheckCircle2 } from 'lucide-react';

type GoalChoice =
  | 'Long-Term Investing'
  | 'Retirement'
  | 'Buying a Home'
  | "Children's Education"
  | 'Emergency / Short-Term';

type HorizonChoice = '< 3 Years' | '3–5 Years' | '5–10 Years' | '10+ Years';
type ModeChoice = 'Monthly SIP' | 'One-Time Lump Sum' | 'Both';
type RiskChoice = 'Yes, help me understand risk basics' | 'I want to explore calculators first';

interface DiscoveryState {
  goal: GoalChoice | null;
  horizon: HorizonChoice | null;
  mode: ModeChoice | null;
  risk: RiskChoice | null;
}

export default function GoalDiscoverySection() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<DiscoveryState>({
    goal: null,
    horizon: null,
    mode: null,
    risk: null,
  });

  const isComplete =
    Boolean(answers.goal) &&
    Boolean(answers.horizon) &&
    Boolean(answers.mode) &&
    Boolean(answers.risk);

  const reset = () => {
    setAnswers({ goal: null, horizon: null, mode: null, risk: null });
    setStep(0);
  };

  const getSuggestedDestination = () => {
    if (answers.risk === 'Yes, help me understand risk basics') {
      return {
        primaryLabel: 'Explore Knowledge Centre',
        primaryHref: '#knowledge-centre',
        secondaryLabel: 'Request a Portfolio Discussion',
        secondaryHref: '/contact',
        summary:
          'Understanding market volatility, time horizon, and asset allocation is an important first step before selecting any mutual fund category.',
      };
    }
    if (answers.mode === 'Monthly SIP') {
      return {
        primaryLabel: 'Open SIP Calculator',
        primaryHref: '/tools/sip-calculator',
        secondaryLabel: 'Connect With Nexgen Finser',
        secondaryHref: '/contact',
        summary:
          'You can use our illustrative SIP calculator to model monthly contributions across different time horizons and assumed rates.',
      };
    }
    return {
      primaryLabel: 'Launch Wealth Projection Studio',
      primaryHref: '/tools/wealth-studio',
      secondaryLabel: 'Explore Services',
      secondaryHref: '/services',
      summary:
        'You can explore multi-phase SIP, lump sum, and withdrawal illustrations in the Wealth Projection Studio or discuss your goals with our team.',
    };
  };

  const steps = [
    {
      question: '1. What are you investing for?',
      options: [
        'Long-Term Investing',
        'Retirement',
        'Buying a Home',
        "Children's Education",
        'Emergency / Short-Term',
      ] as GoalChoice[],
      selected: answers.goal,
      onSelect: (val: GoalChoice) => {
        setAnswers((prev) => ({ ...prev, goal: val }));
        setStep(1);
      },
    },
    {
      question: '2. What is your investment horizon?',
      options: ['< 3 Years', '3–5 Years', '5–10 Years', '10+ Years'] as HorizonChoice[],
      selected: answers.horizon,
      onSelect: (val: HorizonChoice) => {
        setAnswers((prev) => ({ ...prev, horizon: val }));
        setStep(2);
      },
    },
    {
      question: '3. Are you considering monthly or one-time investing?',
      options: ['Monthly SIP', 'One-Time Lump Sum', 'Both'] as ModeChoice[],
      selected: answers.mode,
      onSelect: (val: ModeChoice) => {
        setAnswers((prev) => ({ ...prev, mode: val }));
        setStep(3);
      },
    },
    {
      question: '4. Would you like to understand investment risk?',
      options: [
        'Yes, help me understand risk basics',
        'I want to explore calculators first',
      ] as RiskChoice[],
      selected: answers.risk,
      onSelect: (val: RiskChoice) => {
        setAnswers((prev) => ({ ...prev, risk: val }));
      },
    },
  ];

  const currentStep = steps[step];
  const suggestion = getSuggestedDestination();

  return (
    <section
      id="goal-discovery"
      style={{
        background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 60%, #132d54 100%)',
        padding: 'clamp(3.5rem, 6vw, 5rem) 0',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container-custom" style={{ position: 'relative', zIndex: 1 }}>
        <div
          style={{
            maxWidth: '880px',
            margin: '0 auto',
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(18px)',
            WebkitBackdropFilter: 'blur(18px)',
            border: '1px solid rgba(200, 167, 93, 0.24)',
            borderRadius: '1.5rem',
            padding: 'clamp(1.5rem, 4vw, 2.75rem)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  color: 'var(--gold-light)',
                  marginBottom: '0.4rem',
                }}
              >
                <Compass size={14} /> Optional Goal Discovery
              </div>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 'clamp(1.5rem, 3.2vw, 2.125rem)',
                  color: 'white',
                  fontWeight: 700,
                }}
              >
                Find the Right Tools for Your Horizon
              </h2>
            </div>

            {(step > 0 || isComplete) && (
              <button
                type="button"
                onClick={reset}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.5rem 0.875rem',
                  borderRadius: '2rem',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  background: 'rgba(255, 255, 255, 0.06)',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '0.75rem',
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} /> Start Over
              </button>
            )}
          </div>

          {/* Step progress indicators */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem' }}>
            {steps.map((s, idx) => (
              <button
                key={s.question}
                type="button"
                aria-label={`Step ${idx + 1}`}
                onClick={() => setStep(idx)}
                style={{
                  flex: 1,
                  height: '5px',
                  borderRadius: '4px',
                  border: 'none',
                  cursor: 'pointer',
                  background:
                    idx <= step || s.selected
                      ? 'var(--gold)'
                      : 'rgba(255, 255, 255, 0.15)',
                  transition: 'background 0.25s ease',
                }}
              />
            ))}
          </div>

          {!isComplete ? (
            <div>
              <div
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: '1.0625rem',
                  fontWeight: 600,
                  color: 'white',
                  marginBottom: '1.25rem',
                }}
              >
                {currentStep.question}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                  gap: '0.75rem',
                }}
              >
                {currentStep.options.map((opt) => {
                  const isSelected = currentStep.selected === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => (currentStep.onSelect as (v: string) => void)(opt)}
                      style={{
                        textAlign: 'left',
                        padding: '1rem 1.125rem',
                        borderRadius: '0.875rem',
                        border: isSelected
                          ? '1.5px solid var(--gold)'
                          : '1px solid rgba(255, 255, 255, 0.14)',
                        background: isSelected
                          ? 'rgba(200, 167, 93, 0.16)'
                          : 'rgba(255, 255, 255, 0.04)',
                        color: 'white',
                        fontFamily: "'Work Sans', sans-serif",
                        fontWeight: 500,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(200, 167, 93, 0.3)',
                borderRadius: '1rem',
                padding: '1.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gold-light)', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.75rem', fontFamily: "'Work Sans', sans-serif" }}>
                <CheckCircle2 size={18} /> Suggested Next Steps
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                {[answers.goal, answers.horizon, answers.mode].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '2rem',
                      background: 'rgba(200, 167, 93, 0.15)',
                      color: 'var(--gold-light)',
                      fontSize: '0.75rem',
                      fontFamily: "'Work Sans', sans-serif",
                      fontWeight: 600,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p style={{ color: 'rgba(255, 255, 255, 0.78)', fontSize: '0.9375rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                {suggestion.summary}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem' }}>
                <Link href={suggestion.primaryHref} className="btn-gold">
                  {suggestion.primaryLabel} <ArrowRight size={16} />
                </Link>
                <Link href={suggestion.secondaryHref} className="btn-outline-gold">
                  {suggestion.secondaryLabel}
                </Link>
              </div>
            </div>
          )}

          <p
            style={{
              marginTop: '1.25rem',
              fontSize: '0.75rem',
              color: 'rgba(255, 255, 255, 0.48)',
              lineHeight: 1.5,
            }}
          >
            Note: This discovery tool is strictly for educational navigation and does not constitute personalized investment advice or scheme recommendations.
          </p>
        </div>
      </div>
    </section>
  );
}
