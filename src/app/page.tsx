import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  TrendingUp, Calendar, Shield, BookOpen,
  Percent, Target, CheckCircle2, Phone,
  MessageCircle, Mail, ArrowRight, ChevronDown,
  Star, BarChart3,
} from 'lucide-react';

// Client components
import HeroCanvas from '@/components/home/HeroCanvas';
import Hero3DExperience from '@/components/home/Hero3DExperience';
import FinancialGoalsSection from '@/components/home/FinancialGoalsSection';
import InteractiveCalculatorsSection from '@/components/home/InteractiveCalculatorsSection';
import GoalDiscoverySection from '@/components/home/GoalDiscoverySection';
import KnowledgeCentreSection from '@/components/home/KnowledgeCentreSection';
import LeadFormCard from '@/components/home/LeadFormCard';
import FAQSection from '@/components/home/FAQSection';
import MarketTicker from '@/components/home/MarketTicker';
import {
  AMFI_ARN,
  AMFI_TAGLINE,
  MF_STANDARD_WARNING,
  BUSINESS_PHONE,
  BUSINESS_PHONE_RAW,
  BUSINESS_EMAIL,
  GOOGLE_MAPS_EMBED_URL,
} from '@/lib/constants';

// ─── Static Data ──────────────────────────────────────────────────────────────

const services = [
  {
    icon: <TrendingUp size={28} />,
    title: 'Mutual Fund Investments',
    desc: 'Curated equity, debt, and hybrid fund portfolios aligned with your risk appetite and return expectations.',
    href: '/services#mutual-funds',
  },
  {
    icon: <Calendar size={28} />,
    title: 'SIP Planning',
    desc: 'Disciplined Systematic Investment Plans with automated tracking, step-up strategies, and performance reviews.',
    href: '/services#sip-planning',
  },
  {
    icon: <Shield size={28} />,
    title: 'Retirement Planning',
    desc: 'Build a robust retirement corpus with NPS, PPF, and mutual funds to ensure financial independence.',
    href: '/services#retirement-planning',
  },
  {
    icon: <BookOpen size={28} />,
    title: 'Child Education Planning',
    desc: "Secure your child's educational future with goal-based investment strategies spanning 10–18 year horizons.",
    href: '/services#child-education',
  },
  {
    icon: <Percent size={28} />,
    title: 'Tax Saving (ELSS)',
    desc: 'Save up to ₹46,800 in taxes annually with ELSS funds offering the shortest lock-in among 80C instruments.',
    href: '/services#tax-saving',
  },
  {
    icon: <Target size={28} />,
    title: 'Wealth Creation',
    desc: 'Long-term wealth accumulation through diversified portfolios crafted around your life goals and timeline.',
    href: '/services#wealth-creation',
  },
];

const benefits = [
  { title: 'Goal-Oriented Approach', desc: 'Investments are aligned directly with your life milestones, time horizon, and liquidity needs.' },
  { title: 'Transparent Communication', desc: 'Clear explanation of mutual fund categories, expense structures, and trail commission disclosures.' },
  { title: 'Investment Awareness', desc: 'Educational guidance so you understand how different mutual fund categories behave across market cycles.' },
  { title: 'Risk-Conscious Investing', desc: 'Thoughtful consideration of market volatility, asset allocation, and your comfort with risk.' },
  { title: 'Long-Term Perspective', desc: 'Encouraging disciplined investing habits through market ups and downs without short-term speculation.' },
  { title: 'Ongoing Investor Support', desc: 'Periodic portfolio reviews and assistance with SIPs, redemptions, KYC, and Consolidated Account Statements.' },
];

const testimonials = [
  {
    name: 'Rajesh Sharma', role: 'Software Engineer, Kota',
    quote: "Manoj ji helped me start my SIP journey with disciplined monthly investing. His structured guidance on scheme suitability and regular portfolio tracking helped me stay focused on my financial milestones. His support on mutual fund processes has been invaluable.",
  },
  {
    name: 'Priya Agarwal', role: 'Doctor, Kota',
    quote: "Excellent guidance on mutual funds! Manoj ji helped me understand how systematic investments fit into long-term retirement planning. He explained fund categories patiently and gave me complete clarity on staying invested for the long run.",
  },
  {
    name: 'Amit Gupta', role: 'Business Owner, Rajasthan',
    quote: "The guidance on ELSS mutual funds was clear and helpful. Investing through regular SIPs helped me build long-term wealth while utilizing Section 80C tax deductions systematically. Nexgen Finser's approach is transparent and disciplined.",
  },
  {
    name: 'Sunita Verma', role: 'Teacher, Kota',
    quote: "Planning for my daughter's future education felt overwhelming before meeting Manoj ji. With disciplined monthly SIPs, we are systematically building towards her higher education. His patience in explaining fund categories is commendable.",
  },
];

const articles = [
  {
    category: 'Market Insights', categoryColor: 'var(--emerald)',
    date: 'June 2, 2025', readTime: '5 min read',
    title: 'Power of Compounding: Understanding Long-Term SIP Math',
    excerpt: 'Explore how regular monthly investing over long time horizons works mathematically, and why consistency matters across market cycles.',
    gradient: 'linear-gradient(135deg, #0B1F3A 0%, #1e4080 100%)',
    icon: <TrendingUp size={36} color="rgba(200,167,93,0.7)" />,
  },
  {
    category: 'Tax Saving', categoryColor: 'var(--gold-dark)',
    date: 'May 18, 2025', readTime: '7 min read',
    title: 'ELSS vs PPF: The Ultimate Tax Saving Guide for FY 2025-26',
    excerpt: 'A comprehensive comparison of ELSS mutual funds and PPF for tax saving under Section 80C. Learn which instrument suits your investment horizon and risk profile.',
    gradient: 'linear-gradient(135deg, #a8873d 0%, #C8A75D 100%)',
    icon: <Percent size={36} color="rgba(255,255,255,0.7)" />,
  },
  {
    category: 'Investment Planning', categoryColor: 'var(--navy)',
    date: 'May 5, 2025', readTime: '6 min read',
    title: 'Why SIP Step-Up is the Most Underrated Retirement Strategy',
    excerpt: "Most investors never step up their SIPs with income growth. We show you how increasing your SIP by just 10% annually can double your final retirement corpus.",
    gradient: 'linear-gradient(135deg, #0F766E 0%, #14b8a6 100%)',
    icon: <Shield size={36} color="rgba(255,255,255,0.7)" />,
  },
];

// ─── Page (Server Component) ──────────────────────────────────────────────────

export default function HomePage() {
  return (
    <div id="home-content" style={{ overflowX: 'hidden' }}>

      {/* ═══ SECTION 1 — HERO ════════════════════════════════════════════════ */}
      <section
        id="hero"
        style={{
          position: 'relative', minHeight: '100vh',
          display: 'flex', alignItems: 'center',
          background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 45%, #132d54 100%)',
          overflow: 'hidden',
        }}
      >
        {/* Hero background image */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <Image
            src="/images/hero-bg.png" alt="Hero background"
            fill priority sizes="100vw" style={{ objectFit: 'cover', opacity: 0.12 }}
          />
        </div>

        {/* Canvas overlay — client component */}
        <HeroCanvas />

        {/* Mesh gradient overlays */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 1,
          background: `
            radial-gradient(ellipse 70% 70% at 80% 20%, rgba(200,167,93,0.08) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 10% 80%, rgba(15,118,110,0.07) 0%, transparent 60%)
          `,
        }} />

        {/* Content */}
        <div className="container-custom" style={{ position: 'relative', zIndex: 2, padding: 'clamp(4rem, 9vw, 7rem) var(--container-px) clamp(3rem, 6vw, 5rem)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 'clamp(2rem, 5vw, 4rem)', alignItems: 'center' }}>

            {/* Left Column */}
            <div style={{ maxWidth: '600px' }}>
              {/* Verified Regulatory Identity Label */}
              <div className="animate-fadeInDown" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <span style={{ padding: '0.35rem 0.875rem', border: '1px solid rgba(200,167,93,0.4)', borderRadius: '2rem', fontSize: '0.75rem', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gold-light)', background: 'rgba(200,167,93,0.08)' }}>
                  {AMFI_TAGLINE}
                </span>
                <span style={{ padding: '0.35rem 0.875rem', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '2rem', fontSize: '0.75rem', fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500, color: 'rgba(255,255,255,0.75)', background: 'rgba(255,255,255,0.05)' }}>
                  {AMFI_ARN}
                </span>
              </div>

              <h1 className="animate-fadeInUp heading-display" style={{ fontSize: 'clamp(2.2rem, 4.8vw, 3.85rem)', color: 'white', marginBottom: '1.25rem', lineHeight: 1.12 }}>
                Your Goals. Your Journey.{' '}
                <span style={{ background: 'linear-gradient(135deg, var(--gold-dark), var(--gold), var(--gold-light))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  Your Financial Future.
                </span>
              </h1>

              <p className="animate-fadeInUp delay-200" style={{ fontSize: '1.0625rem', color: 'rgba(255,255,255,0.72)', marginBottom: '2rem', fontFamily: "'Work Sans', sans-serif", lineHeight: 1.7, letterSpacing: '0.01em' }}>
                Explore mutual fund investment solutions aligned with your financial goals, investment horizon, and risk preferences.
              </p>

              <div className="animate-fadeInUp delay-300 hero-cta-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', marginBottom: '1.75rem' }}>
                <Link href="/services" className="btn-primary" style={{ background: 'white', color: 'var(--navy)' }}>
                  Explore Investment Solutions <ArrowRight size={16} />
                </Link>
                <Link href="/contact" className="btn-outline-gold">
                  Request a Portfolio Review
                </Link>
              </div>

              <p className="animate-fadeInUp delay-400" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.52)', fontFamily: "'Inter', sans-serif", lineHeight: 1.5, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem' }}>
                {MF_STANDARD_WARNING}
              </p>
            </div>

            {/* Right Column — Interactive 3D Financial Journey */}
            <div>
              <Hero3DExperience />
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.35)', animation: 'float2 2.5s ease-in-out infinite' }}>
          <span style={{ fontSize: '0.6875rem', fontFamily: "'Work Sans', sans-serif", letterSpacing: '0.12em', textTransform: 'uppercase' }}>Scroll</span>
          <ChevronDown size={18} />
        </div>
      </section>

      {/* ═══ SECTION 2 — TRUST STATS ═════════════════════════════════════════ */}
      <MarketTicker />
      {/* <TrustStats /> */}

      {/* ═══ SECTION 3 — ABOUT PREVIEW ══════════════════════════════════════ */}
      <section style={{ background: 'var(--bg-light)', padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
        <div className="container-custom">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 'clamp(2rem, 5vw, 4rem)', alignItems: 'center' }}>
            {/* Left — Text */}
            <div>
              <span className="section-label">About Us</span>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.875rem, 4vw, 2.75rem)', color: 'var(--navy)', marginBottom: '1.25rem', lineHeight: 1.2 }}>
                Meet <span style={{ color: 'var(--gold)' }}>Manoj Dhakar</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem', fontSize: '1.0125rem' }}>
                Manoj Dhakar is the Founder of Nexgen Finser, an AMFI-registered Mutual Fund Distributor ({AMFI_ARN}) based in Kota, Rajasthan. He works with individuals and families to help align their mutual fund investments with clear financial goals and time horizons.
              </p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem', fontSize: '1.0125rem' }}>
                His approach centers on investor education, disciplined SIP habits, risk awareness, and periodic portfolio reviews—helping clients stay informed and consistent across market cycles.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem', marginBottom: '2rem' }}>
                {[
                  { label: 'NISM Certified MFD', color: 'var(--navy)' },
                  { label: `AMFI Registered (${AMFI_ARN})`, color: 'var(--gold-dark)' },
                  { label: 'Goal-Based Approach', color: 'var(--emerald)' },
                ].map((badge) => (
                  <span key={badge.label} style={{ padding: '0.4rem 0.875rem', borderRadius: '2rem', border: `1.5px solid ${badge.color}`, color: badge.color, fontSize: '0.785rem', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, letterSpacing: '0.04em', background: `${badge.color}08` }}>
                    ✓ {badge.label}
                  </span>
                ))}
              </div>
              <Link href="/about" className="btn-primary">
                Read Full Story <ArrowRight size={16} />
              </Link>
            </div>

            {/* Right — Founder image */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div style={{ position: 'relative', width: '360px', maxWidth: '100%', borderRadius: '1.5rem', overflow: 'hidden', boxShadow: '0 24px 64px rgba(11,31,58,0.18)', border: '3px solid rgba(200,167,93,0.2)' }}>
                <Image
                  src="/images/Manoj.jpeg" alt="Manoj Dhakar — Founder, Nexgen Finser (AMFI-registered Mutual Fund Distributor)"
                  width={360} height={440}
                  style={{ objectFit: 'cover', width: '100%', display: 'block' }}
                />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(to top, rgba(11,31,58,0.92) 0%, transparent 100%)', padding: '2rem 1.5rem 1.5rem' }}>
                  <div style={{ color: 'white', fontFamily: "'Playfair Display', serif", fontSize: '1.25rem', fontWeight: 600 }}>Manoj Dhakar</div>
                  <div style={{ color: 'var(--gold)', fontSize: '0.8125rem', fontFamily: "'Work Sans', sans-serif", marginTop: '0.25rem' }}>Founder, Nexgen Finser</div>
                  <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.75rem', fontFamily: 'Inter, sans-serif', marginTop: '0.125rem' }}>Kota, Rajasthan</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 4 — INTERACTIVE FINANCIAL GOALS ═════════════════════════ */}
      <FinancialGoalsSection />

      {/* ═══ SECTION 5 — SERVICES GRID ══════════════════════════════════════ */}
      <section id="services" style={{ background: 'white', padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
        <div className="container-custom">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="section-label">What We Offer</span>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.875rem, 4vw, 2.75rem)', color: 'var(--navy)', marginTop: '0.5rem' }}>
              Comprehensive Financial Services
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '540px', margin: '1rem auto 0', lineHeight: 1.75, fontSize: '1.0125rem' }}>
              From mutual fund investments to retirement planning, we offer end-to-end financial solutions tailored to your unique goals.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 'clamp(1rem, 2.5vw, 1.5rem)' }}>
            {services.map((service, i) => (
              <div
                key={i}
                className="card-3d"
                style={{
                  background: 'white', border: '1px solid rgba(200,167,93,0.12)',
                  borderRadius: '1.25rem', padding: 'clamp(1.25rem, 3vw, 2rem)',
                  borderTop: '3px solid var(--gold)',
                  boxShadow: '0 4px 20px rgba(11,31,58,0.05)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                }}
              >
                <div style={{ width: '56px', height: '56px', borderRadius: '0.875rem', background: 'rgba(11,31,58,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: 'var(--navy)' }}>
                  {service.icon}
                </div>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.125rem', color: 'var(--navy)', marginBottom: '0.625rem', fontWeight: 600 }}>
                  {service.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                  {service.desc}
                </p>
                <Link href={service.href} style={{ fontSize: '0.875rem', color: 'var(--gold-dark)', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  Learn More <ArrowRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 5 — WHY CHOOSE US ══════════════════════════════════════ */}
      <section style={{ background: 'var(--bg-light)', padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
        <div className="container-custom">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 'clamp(2rem, 5vw, 4rem)', alignItems: 'center' }}>
            {/* Left — Benefits list */}
            <div>
              <span className="section-label">Why Nexgen Finser</span>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.875rem, 4vw, 2.5rem)', color: 'var(--navy)', marginBottom: '1.75rem', marginTop: '0.5rem' }}>
                Your Wealth Journey, <span style={{ color: 'var(--gold)' }}>Our Expertise</span>
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {benefits.map((b, i) => (
                  <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '1rem 1.25rem', background: 'white', borderRadius: '0.875rem', border: '1px solid rgba(200,167,93,0.1)', boxShadow: '0 2px 12px rgba(11,31,58,0.04)', transition: 'transform 0.2s ease' }}>
                    <CheckCircle2 size={20} color="var(--emerald)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '0.9375rem', marginBottom: '0.125rem' }}>{b.title}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.845rem', lineHeight: 1.6 }}>{b.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Investment Journey Timeline */}
            <div>
              <div style={{ background: 'white', borderRadius: '1.5rem', padding: 'clamp(1.25rem, 4vw, 2.5rem)', border: '1px solid rgba(200,167,93,0.15)', boxShadow: '0 8px 40px rgba(11,31,58,0.08)' }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.375rem', color: 'var(--navy)', marginBottom: '1.75rem', fontWeight: 600 }}>Your Investment Journey</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                  {[
                    { phase: '01', label: 'Understand Your Goals', color: 'var(--navy)', bg: 'rgba(11,31,58,0.06)', desc: 'Clarify your milestones, time horizon, liquidity needs, and comfort with market volatility.', items: ['Goal Horizon', 'Risk Awareness'] },
                    { phase: '02', label: 'Explore Your Investment Options', color: 'var(--gold-dark)', bg: 'rgba(200,167,93,0.08)', desc: 'Learn how equity, debt, and hybrid mutual fund categories align with different timelines.', items: ['Category Clarity', 'SIP or Lump Sum'] },
                    { phase: '03', label: 'Begin Your Investment Journey', color: 'var(--emerald)', bg: 'rgba(15,118,110,0.07)', desc: 'Complete KYC and initiate disciplined investments directly with SEBI-registered AMCs.', items: ['KYC Onboarding', 'Disciplined Execution'] },
                    { phase: '04', label: 'Review Your Investments Periodically', color: 'var(--navy)', bg: 'rgba(11,31,58,0.06)', desc: 'Revisit asset allocation and goal alignment periodically as your life and markets evolve.', items: ['Periodic Check-Ins', 'Goal Tracking'] },
                  ].map((phase, i) => (
                    <div key={i} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                      {i < 3 && (<div style={{ position: 'absolute', left: '21px', top: '48px', bottom: 0, width: '2px', background: `linear-gradient(to bottom, ${phase.color}40, transparent)`, zIndex: 0 }} />)}
                      <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: phase.bg, border: `2px solid ${phase.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.8125rem', fontWeight: 700, color: phase.color, flexShrink: 0, zIndex: 1 }}>
                        {phase.phase}
                      </div>
                      <div style={{ paddingBottom: i < 3 ? '1.5rem' : '0.25rem', flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: phase.color, fontSize: '1.03125rem', fontFamily: "'Playfair Display', serif", marginBottom: '0.35rem' }}>{phase.phase}. {phase.label}</div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.845rem', lineHeight: 1.6, marginBottom: '0.5rem' }}>{phase.desc}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                          {phase.items.map((item) => (
                            <span key={item} style={{ padding: '0.2rem 0.5rem', background: phase.bg, borderRadius: '1rem', fontSize: '0.6875rem', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, color: phase.color }}>{item}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 6 — INTERACTIVE CALCULATORS SUITE ══════════════════════ */}
      <InteractiveCalculatorsSection />

      {/* ═══ SECTION 6B — INVESTOR KNOWLEDGE CENTRE ═════════════════════════ */}
      <KnowledgeCentreSection />

      {/* ═══ SECTION 6C — INTERACTIVE GOAL DISCOVERY ════════════════════════ */}
      <GoalDiscoverySection />

      {/* ═══ SECTION 7 — TESTIMONIALS ════════════════════════════════════════ */}
      <section style={{ background: 'var(--bg-light)', padding: 'clamp(3rem, 6vw, 5rem) 0', overflow: 'hidden' }}>
        <div className="container-custom" style={{ marginBottom: '2.5rem' }}>
          <div style={{ textAlign: 'center' }}>
            <span className="section-label">Client Stories</span>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.875rem, 4vw, 2.75rem)', color: 'var(--navy)', marginTop: '0.5rem' }}>
              What Our Clients Say
            </h2>
          </div>
        </div>
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 'clamp(24px, 8vw, 100px)', zIndex: 2, background: 'linear-gradient(to right, var(--bg-light), transparent)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 'clamp(24px, 8vw, 100px)', zIndex: 2, background: 'linear-gradient(to left, var(--bg-light), transparent)', pointerEvents: 'none' }} />
          <style>{`
            @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
            .marquee-track { display: flex; gap: 1.25rem; width: max-content; animation: marquee 30s linear infinite; }
            .marquee-track:hover { animation-play-state: paused; }
          `}</style>
          <div className="marquee-track">
            {[...testimonials, ...testimonials].map((t, i) => (
              <div key={i} className="testimonial-card" style={{ minWidth: 'min(310px, 85vw)', maxWidth: 'min(340px, 85vw)', flexShrink: 0, padding: 'clamp(1.25rem, 3vw, 2rem)' }}>
                <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.875rem' }}>
                  {[...Array(5)].map((_, si) => <Star key={si} size={15} fill="var(--gold)" color="var(--gold)" />)}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7, marginBottom: '1.25rem', fontStyle: 'italic' }}>&ldquo;{t.quote}&rdquo;</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--navy), var(--navy-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Playfair Display', serif", color: 'white', fontWeight: 700, fontSize: '0.9375rem', flexShrink: 0 }}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '0.875rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 8 — LEAD GENERATION ════════════════════════════════════ */}
      <section id="contact-cta" style={{ background: 'white', padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
        <div className="container-custom">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="section-label">Get Started</span>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.875rem, 4vw, 2.75rem)', color: 'var(--navy)', marginTop: '0.5rem' }}>
              Let&apos;s Begin Your <span style={{ color: 'var(--gold)' }}>Financial Journey</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '520px', margin: '1rem auto 0', lineHeight: 1.75 }}>
              Choose how you&apos;d like to connect with us. Our team will reach out within 24 business hours.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.25rem' }}>
            <LeadFormCard type="callback" title="Callback Request" description="Request a callback from our distribution team at your convenient time." icon={<Phone size={22} />} />
            <LeadFormCard type="portfolio_review" title="Portfolio Review" description="Get assistance reviewing your existing mutual fund portfolio holdings." icon={<BarChart3 size={22} />} />
            <LeadFormCard type="health_check" title="Goal Assessment" description="Evaluate your mutual fund portfolio alignment with your financial goals." icon={<Target size={22} />} />
          </div>
        </div>
      </section>

      {/* ═══ SECTION 9 — BLOG PREVIEW ════════════════════════════════════════ */}
      <section style={{ background: 'var(--bg-light)', padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
        <div className="container-custom">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <span className="section-label">Knowledge Hub</span>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.875rem, 4vw, 2.75rem)', color: 'var(--navy)', marginTop: '0.5rem' }}>Financial Insights</h2>
            </div>
            <Link href="/blog" style={{ color: 'var(--gold-dark)', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.9375rem' }}>
              View All Articles <ArrowRight size={16} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1.5rem' }}>
            {articles.map((article, i) => (
              <div key={i} style={{ background: 'white', borderRadius: '1.25rem', overflow: 'hidden', border: '1px solid rgba(200,167,93,0.1)', boxShadow: '0 4px 24px rgba(11,31,58,0.06)', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}>
                <div style={{ height: '180px', background: article.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  {article.icon}
                  <span style={{ position: 'absolute', top: '1rem', left: '1rem', padding: '0.25rem 0.75rem', background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', borderRadius: '1rem', fontSize: '0.7rem', color: 'white', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    {article.category}
                  </span>
                </div>
                <div style={{ padding: 'clamp(1.25rem, 3vw, 1.5rem)' }}>
                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}>
                    <span>{article.date}</span>
                    <span>·</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.125rem', color: 'var(--navy)', marginBottom: '0.625rem', lineHeight: 1.35 }}>{article.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.845rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>{article.excerpt}</p>
                  <Link href="/blog" style={{ fontSize: '0.875rem', color: 'var(--gold-dark)', fontFamily: "'Work Sans', sans-serif", fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    Read More <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 10 — FAQ ════════════════════════════════════════════════ */}
      <FAQSection />

      {/* ═══ SECTION 11 — CONTACT CTA ════════════════════════════════════════ */}
      <section style={{ background: 'var(--bg-light)', padding: 'clamp(3rem, 6vw, 5rem) 0' }}>
        <div className="container-custom">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="section-label">Contact Us</span>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(1.875rem, 4vw, 2.75rem)', color: 'var(--navy)', marginTop: '0.5rem' }}>
              Get In Touch
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
            {[
              { label: 'Phone', value: BUSINESS_PHONE, sub: 'Mon–Sat, 9am–7pm', icon: <Phone size={28} />, href: `tel:${BUSINESS_PHONE_RAW}`, color: 'var(--navy)', bg: 'rgba(11,31,58,0.07)' },
              { label: 'WhatsApp', value: BUSINESS_PHONE, sub: 'Quick Response', icon: <MessageCircle size={28} />, href: `https://wa.me/${BUSINESS_PHONE_RAW}`, color: '#25D366', bg: 'rgba(37,211,102,0.08)' },
              { label: 'Email', value: BUSINESS_EMAIL, sub: 'We reply within 24h', icon: <Mail size={28} />, href: `mailto:${BUSINESS_EMAIL}`, color: 'var(--gold-dark)', bg: 'rgba(200,167,93,0.08)' },
            ].map((contact) => (
              <a key={contact.label} href={contact.href} target={contact.href.startsWith('http') ? '_blank' : undefined} rel={contact.href.startsWith('http') ? 'noopener noreferrer' : undefined} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'clamp(1.25rem, 3vw, 2rem) 1.25rem', background: 'white', borderRadius: '1.25rem', textDecoration: 'none', border: '1px solid rgba(200,167,93,0.1)', boxShadow: '0 4px 20px rgba(11,31,58,0.06)', textAlign: 'center', transition: 'transform 0.25s ease, box-shadow 0.25s ease' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: contact.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: contact.color, marginBottom: '0.875rem' }}>
                  {contact.icon}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: "'Work Sans', sans-serif", letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>{contact.label}</div>
                <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.9375rem', marginBottom: '0.25rem', fontFamily: 'Inter, sans-serif' }}>{contact.value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif' }}>{contact.sub}</div>
              </a>
            ))}
          </div>

          {/* Google Maps Embed */}
          <div style={{ borderRadius: '1.5rem', overflow: 'hidden', border: '1px solid rgba(200,167,93,0.15)', boxShadow: '0 8px 40px rgba(11,31,58,0.08)', height: 'clamp(280px, 45vh, 420px)' }}>
            <iframe
              src={GOOGLE_MAPS_EMBED_URL}
              width="100%" height="100%"
              style={{ border: 0, display: 'block', minHeight: '280px' }}
              allowFullScreen loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Nexgen Finser Location"
            />
          </div>
        </div>
      </section>

    </div>
  );
}
