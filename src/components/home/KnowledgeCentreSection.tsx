'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, BookOpen, ArrowRight } from 'lucide-react';

interface KnowledgeTopic {
  id: string;
  title: string;
  tag: string;
  summary: string;
  details: string;
}

const TOPICS: KnowledgeTopic[] = [
  {
    id: 'understanding-mf',
    title: 'Understanding Mutual Funds',
    tag: 'Fundamentals',
    summary: 'How pooled investments work across equity, debt, and hybrid categories.',
    details:
      'A mutual fund pools money from multiple investors and invests it across diversified securities such as equities, bonds, or money market instruments, managed by a SEBI-registered Asset Management Company (AMC). Units are allotted based on daily Net Asset Value (NAV), which fluctuates with underlying market prices.',
  },
  {
    id: 'how-sips-work',
    title: 'How SIPs Work',
    tag: 'Investing Habit',
    summary: 'Investing a fixed amount at regular intervals through market cycles.',
    details:
      'A Systematic Investment Plan (SIP) allows you to invest a fixed amount monthly or quarterly. When markets are lower, the same contribution buys more units; when markets are higher, it buys fewer units—a mechanism known as rupee cost averaging. SIPs do not guarantee profits or protect against losses in declining markets.',
  },
  {
    id: 'investment-risk',
    title: 'Understanding Investment Risk',
    tag: 'Risk Awareness',
    summary: 'Why market volatility, credit risk, and time horizon matter.',
    details:
      'Every mutual fund carries market risk. Equity funds experience higher short-term volatility, while debt funds carry interest-rate and credit risks. SEBI mandates a 6-level Risk-o-meter on scheme documents so investors can evaluate whether a category aligns with their risk tolerance and holding period.',
  },
  {
    id: 'power-of-compounding',
    title: 'Power of Compounding',
    tag: 'Long-Term Concept',
    summary: 'How staying invested over longer horizons allows returns to build on prior gains.',
    details:
      'Compounding refers to reinvesting earnings so that future growth applies to both your original principal and accumulated earnings. While time in the market magnifies mathematical compounding, actual mutual fund returns vary year to year and are never linear.',
  },
  {
    id: 'asset-allocation',
    title: 'Asset Allocation Basics',
    tag: 'Portfolio Structure',
    summary: 'Balancing equity, debt, and liquid assets based on goal timelines.',
    details:
      'Asset allocation divides investments across asset classes—such as equity for long-term growth potential and debt or liquid funds for relative stability—aligned with your horizon, liquidity needs, and comfort with fluctuations.',
  },
  {
    id: 'sip-vs-lumpsum',
    title: 'SIP vs Lump Sum',
    tag: 'Approach',
    summary: 'Comparing staggered monthly investing with one-time capital deployment.',
    details:
      'SIPs suit regular monthly cash flows and help spread entry points over time. Lump sum investing deploys available capital at once, which may be suitable when investing from a bonus or maturity proceeds—often staggered via a Systematic Transfer Plan (STP) if volatility is a concern.',
  },
  {
    id: 'retirement-investing',
    title: 'Retirement Investing',
    tag: 'Milestone',
    summary: 'Factoring inflation and post-retirement withdrawal horizons early.',
    details:
      'Planning for retirement involves estimating future living expenses after accounting for inflation, building a corpus during working years, and structuring withdrawals (such as through an SWP) thoughtfully so the corpus lasts through retirement.',
  },
  {
    id: 'common-mistakes',
    title: 'Common Investment Mistakes',
    tag: 'Investor Discipline',
    summary: 'Stopping SIPs during downturns, chasing recent returns, or ignoring horizons.',
    details:
      'Common pitfalls include reacting emotionally to short-term market drops, selecting schemes solely on recent 1-year performance, neglecting emergency liquidity, and skipping periodic portfolio reviews.',
  },
];

export default function KnowledgeCentreSection() {
  const [openId, setOpenId] = useState<string>('understanding-mf');

  return (
    <section
      id="knowledge-centre"
      style={{ background: 'var(--bg-white)', padding: 'clamp(3.5rem, 6vw, 5.5rem) 0' }}
    >
      <div className="container-custom">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2.5rem',
          }}
        >
          <div>
            <span className="section-label">Investor Knowledge Centre</span>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: 'clamp(1.875rem, 4vw, 2.75rem)',
                color: 'var(--navy)',
                marginTop: '0.5rem',
              }}
            >
              Build Clarity Before <span style={{ color: 'var(--gold)' }}>You Invest</span>
            </h2>
          </div>
          <Link
            href="/blog"
            style={{
              color: 'var(--gold-dark)',
              fontFamily: "'Work Sans', sans-serif",
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              fontSize: '0.9375rem',
            }}
          >
            Explore All Articles <ArrowRight size={16} />
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
            gap: '1rem',
          }}
        >
          {TOPICS.map((topic) => {
            const isOpen = openId === topic.id;
            return (
              <div
                key={topic.id}
                style={{
                  background: isOpen ? 'white' : 'var(--bg-light)',
                  borderRadius: '1rem',
                  border: isOpen
                    ? '1px solid rgba(200, 167, 93, 0.45)'
                    : '1px solid rgba(11, 31, 58, 0.08)',
                  boxShadow: isOpen ? '0 8px 28px rgba(11, 31, 58, 0.07)' : 'none',
                  transition: 'all 0.25s ease',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? '' : topic.id)}
                  style={{
                    width: '100%',
                    padding: '1.25rem 1.375rem',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '0.625rem',
                        background: 'rgba(200, 167, 93, 0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--gold-dark)',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      <BookOpen size={17} />
                    </div>
                    <div>
                      <span
                        style={{
                          fontSize: '0.6875rem',
                          fontFamily: "'Work Sans', sans-serif",
                          fontWeight: 600,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: 'var(--gold-dark)',
                        }}
                      >
                        {topic.tag}
                      </span>
                      <div
                        style={{
                          fontFamily: "'Playfair Display', serif",
                          fontSize: '1.0625rem',
                          fontWeight: 700,
                          color: 'var(--navy)',
                          marginTop: '0.15rem',
                        }}
                      >
                        {topic.title}
                      </div>
                      <div
                        style={{
                          fontSize: '0.845rem',
                          color: 'var(--text-secondary)',
                          marginTop: '0.25rem',
                        }}
                      >
                        {topic.summary}
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    size={18}
                    color="var(--navy)"
                    style={{
                      flexShrink: 0,
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.25s ease',
                    }}
                  />
                </button>

                {isOpen && (
                  <div
                    style={{
                      padding: '0 1.375rem 1.375rem 4.375rem',
                      fontSize: '0.885rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.7,
                    }}
                  >
                    {topic.details}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
