'use client';

import Link from 'next/link';
import {
  TrendingUp,
  Shield,
  Home,
  GraduationCap,
  Compass,
  Umbrella,
  ArrowRight,
} from 'lucide-react';

interface GoalItem {
  title: string;
  description: string;
  horizon: string;
  ctaLabel: string;
  href: string;
  icon: React.ReactNode;
  accent: string;
}

const GOALS: GoalItem[] = [
  {
    title: 'Long-Term Investing',
    description:
      'Build a disciplined habit of regular investing aligned with multi-year milestones and your comfort with market cycles.',
    horizon: '5+ Years Horizon',
    ctaLabel: 'Explore SIP Calculator',
    href: '/tools/sip-calculator',
    icon: <TrendingUp size={24} />,
    accent: 'var(--navy)',
  },
  {
    title: 'Retirement',
    description:
      'Prepare thoughtfully for post-working years by factoring in lifestyle needs, inflation, and phased distribution.',
    horizon: 'Long-Term Horizon',
    ctaLabel: 'Explore Retirement Planning',
    href: '/services#retirement-planning',
    icon: <Shield size={24} />,
    accent: 'var(--gold-dark)',
  },
  {
    title: 'Buying a Home',
    description:
      'Plan systematically toward a down payment or property milestone with clarity on timeline and liquidity.',
    horizon: 'Medium-to-Long Horizon',
    ctaLabel: 'Model Your Goal',
    href: '/tools/wealth-studio',
    icon: <Home size={24} />,
    accent: 'var(--emerald)',
  },
  {
    title: "Children's Education",
    description:
      'Account for rising education costs early so your family is better prepared for academic milestones.',
    horizon: '10–18 Years Horizon',
    ctaLabel: 'View Education Planning',
    href: '/services#child-education',
    icon: <GraduationCap size={24} />,
    accent: 'var(--navy)',
  },
  {
    title: 'Financial Independence',
    description:
      'Structure your savings and investment horizon to gradually build flexibility for future life choices.',
    horizon: 'Multi-Phase Horizon',
    ctaLabel: 'Open Wealth Studio',
    href: '/tools/wealth-studio',
    icon: <Compass size={24} />,
    accent: 'var(--gold-dark)',
  },
  {
    title: 'Emergency Planning',
    description:
      'Maintain accessible liquidity buffers for unexpected expenses before committing capital to longer-term market-linked funds.',
    horizon: 'Short-Term Liquidity',
    ctaLabel: 'Explore Fund Categories',
    href: '/services#mutual-funds',
    icon: <Umbrella size={24} />,
    accent: 'var(--emerald)',
  },
];

export default function FinancialGoalsSection() {
  return (
    <section
      id="financial-goals"
      style={{ background: 'var(--bg-white)', padding: 'clamp(3.5rem, 6vw, 5.5rem) 0' }}
    >
      <div className="container-custom">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span className="section-label">Goal-Aligned Investing</span>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(1.875rem, 4vw, 2.75rem)',
              color: 'var(--navy)',
              marginTop: '0.5rem',
            }}
          >
            What Are You <span style={{ color: 'var(--gold)' }}>Investing For?</span>
          </h2>
          <p
            style={{
              color: 'var(--text-secondary)',
              maxWidth: '580px',
              margin: '1rem auto 0',
              lineHeight: 1.75,
              fontSize: '1.0125rem',
            }}
          >
            Every financial milestone has its own time horizon and risk profile. Select a goal below to explore relevant tools and mutual fund education.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 'clamp(1rem, 2.5vw, 1.5rem)',
          }}
        >
          {GOALS.map((goal) => (
            <div
              key={goal.title}
              className="card-3d"
              style={{
                background: 'var(--bg-light)',
                border: '1px solid rgba(11, 31, 58, 0.08)',
                borderRadius: '1.25rem',
                padding: 'clamp(1.375rem, 3vw, 2rem)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 4px 20px rgba(11, 31, 58, 0.04)',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.25rem',
                  }}
                >
                  {/* 3D-styled Medallion Icon */}
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '1rem',
                      background:
                        'linear-gradient(145deg, #ffffff 0%, rgba(200, 167, 93, 0.16) 100%)',
                      border: '1px solid rgba(200, 167, 93, 0.3)',
                      boxShadow:
                        '0 8px 18px rgba(11, 31, 58, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: goal.accent,
                    }}
                  >
                    {goal.icon}
                  </div>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontFamily: "'Work Sans', sans-serif",
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: 'var(--text-secondary)',
                      padding: '0.25rem 0.65rem',
                      borderRadius: '2rem',
                      background: 'white',
                      border: '1px solid rgba(11, 31, 58, 0.08)',
                    }}
                  >
                    {goal.horizon}
                  </span>
                </div>

                <h3
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '1.2rem',
                    color: 'var(--navy)',
                    fontWeight: 700,
                    marginBottom: '0.625rem',
                  }}
                >
                  {goal.title}
                </h3>
                <p
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.9rem',
                    lineHeight: 1.7,
                    marginBottom: '1.5rem',
                  }}
                >
                  {goal.description}
                </p>
              </div>

              <Link
                href={goal.href}
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--gold-dark)',
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                {goal.ctaLabel} <ArrowRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
