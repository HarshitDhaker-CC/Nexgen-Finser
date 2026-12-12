'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Shield, BookOpen, Target, Scale, Compass } from 'lucide-react';

interface GoalNode {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  icon: React.ReactNode;
  position: { top?: string; bottom?: string; left?: string; right?: string };
  delay: string;
  depth: number;
}

const GOAL_NODES: GoalNode[] = [
  {
    id: 'habit',
    label: 'Build an Investment Habit',
    subtitle: 'Disciplined SIP approach',
    href: '/tools/sip-calculator',
    icon: <Calendar size={18} />,
    position: { top: '6%', left: '6%' },
    delay: '0s',
    depth: 18,
  },
  {
    id: 'retirement',
    label: 'Plan for Retirement',
    subtitle: 'Long-term corpus readiness',
    href: '/services#retirement-planning',
    icon: <Shield size={18} />,
    position: { top: '10%', right: '4%' },
    delay: '1.2s',
    depth: 26,
  },
  {
    id: 'education',
    label: "Your Child's Future",
    subtitle: 'Education milestone horizon',
    href: '/services#child-education',
    icon: <BookOpen size={18} />,
    position: { top: '44%', right: '-2%' },
    delay: '0.6s',
    depth: 22,
  },
  {
    id: 'goals',
    label: 'Long-Term Financial Goals',
    subtitle: 'Goal-aligned allocation',
    href: '/tools/wealth-studio',
    icon: <Target size={18} />,
    position: { bottom: '10%', left: '8%' },
    delay: '1.8s',
    depth: 24,
  },
  {
    id: 'risk',
    label: 'Understand Your Risk',
    subtitle: 'Horizon & volatility clarity',
    href: '#knowledge-centre',
    icon: <Scale size={18} />,
    position: { bottom: '6%', right: '10%' },
    delay: '0.9s',
    depth: 16,
  },
];

/**
 * Interactive 3D Hero Visual Composition representing a client's
 * financial journey using lightweight CSS 3D transforms and mouse parallax.
 */
export default function Hero3DExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 10, y: nx * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHoveredId(null);
  };

  return (
    <>
      {/* Desktop 3D Orbital Journey */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="hero-3d-desktop"
        style={{
          position: 'relative',
          width: '100%',
          height: '490px',
          perspective: '1200px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Outer Orbital Ring */}
          <div
            className="animate-spin-slow"
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: '360px',
              height: '360px',
              borderRadius: '50%',
              border: '1px dashed rgba(200, 167, 93, 0.28)',
              transform: 'translateZ(-20px) rotateX(62deg)',
              pointerEvents: 'none',
            }}
          />

          {/* Inner Orbital Ring */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: '260px',
              height: '260px',
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 0 40px rgba(200, 167, 93, 0.08)',
              transform: 'translateZ(-10px) rotateX(-55deg) rotateY(18deg)',
              pointerEvents: 'none',
            }}
          />

          {/* Central Champagne Gold & Glass Sphere */}
          <div
            style={{
              position: 'relative',
              width: '164px',
              height: '164px',
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 32% 28%, rgba(255, 248, 232, 0.45) 0%, rgba(200, 167, 93, 0.38) 38%, rgba(11, 31, 58, 0.92) 88%)',
              border: '1px solid rgba(200, 167, 93, 0.48)',
              boxShadow:
                '0 24px 60px rgba(0, 0, 0, 0.45), inset 0 2px 18px rgba(255, 255, 255, 0.25), 0 0 60px rgba(200, 167, 93, 0.2)',
              backdropFilter: 'blur(16px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '1rem',
              transform: 'translateZ(30px)',
            }}
          >
            <Compass size={26} color="var(--gold-light)" style={{ marginBottom: '0.4rem' }} />
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: '0.95rem',
                fontWeight: 700,
                color: 'white',
                lineHeight: 1.25,
              }}
            >
              Your Financial Journey
            </div>
            <div
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: '0.65rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--gold-light)',
                marginTop: '0.3rem',
              }}
            >
              Goal-Aligned
            </div>
          </div>

          {/* Floating 3D Goal Cards */}
          {GOAL_NODES.map((node) => {
            const isHovered = hoveredId === node.id;
            return (
              <Link
                key={node.id}
                href={node.href}
                className={reducedMotion ? '' : 'animate-float'}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  position: 'absolute',
                  ...node.position,
                  animationDelay: node.delay,
                  animationDuration: '7s',
                  transform: `translateZ(${isHovered ? node.depth + 20 : node.depth}px) ${
                    isHovered ? 'scale(1.04)' : 'scale(1)'
                  }`,
                  transition: 'transform 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease',
                  background: isHovered
                    ? 'rgba(19, 45, 84, 0.88)'
                    : 'rgba(255, 255, 255, 0.07)',
                  backdropFilter: 'blur(18px)',
                  WebkitBackdropFilter: 'blur(18px)',
                  border: isHovered
                    ? '1px solid rgba(200, 167, 93, 0.6)'
                    : '1px solid rgba(200, 167, 93, 0.22)',
                  borderRadius: '1rem',
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  textDecoration: 'none',
                  boxShadow: isHovered
                    ? '0 16px 36px rgba(0, 0, 0, 0.4), 0 0 20px rgba(200, 167, 93, 0.16)'
                    : '0 10px 28px rgba(0, 0, 0, 0.28)',
                  maxWidth: '235px',
                  zIndex: isHovered ? 20 : 10,
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '0.625rem',
                    background: 'rgba(200, 167, 93, 0.14)',
                    border: '1px solid rgba(200, 167, 93, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--gold-light)',
                    flexShrink: 0,
                  }}
                >
                  {node.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "'Work Sans', sans-serif",
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      color: 'white',
                      lineHeight: 1.25,
                    }}
                  >
                    {node.label}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: '0.6875rem',
                      color: 'rgba(255, 255, 255, 0.58)',
                      marginTop: '0.15rem',
                    }}
                  >
                    {node.subtitle}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile Lightweight Journey Cards */}
      <div className="hero-3d-mobile" style={{ marginTop: '0.5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {GOAL_NODES.slice(0, 4).map((node) => (
            <Link
              key={node.id}
              href={node.href}
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(200, 167, 93, 0.24)',
                borderRadius: '0.875rem',
                padding: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.625rem',
                textDecoration: 'none',
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '0.5rem',
                  background: 'rgba(200, 167, 93, 0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--gold-light)',
                  flexShrink: 0,
                }}
              >
                {node.icon}
              </div>
              <div
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  color: 'white',
                  lineHeight: 1.25,
                }}
              >
                {node.label}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
