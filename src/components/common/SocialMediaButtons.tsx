'use client';

import React, { useState } from 'react';
import { SOCIAL_LINKS } from '@/lib/constants';

interface SocialPlatform {
  id: keyof typeof SOCIAL_LINKS;
  name: string;
  brandColor: string;
  hoverGlow: string;
  icon: (props: { color: string; size?: number }) => React.ReactNode;
}

const PLATFORMS: SocialPlatform[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    brandColor: '#FF0000',
    hoverGlow: 'rgba(255, 0, 0, 0.35)',
    icon: ({ color, size = 20 }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>
    ),
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    brandColor: '#0A66C2',
    hoverGlow: 'rgba(10, 102, 194, 0.35)',
    icon: ({ color, size = 18 }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.979 0 1.778-.773 1.778-1.729V1.73C24 .774 23.205 0 22.225 0z"/>
      </svg>
    ),
  },
  {
    id: 'instagram',
    name: 'Instagram',
    brandColor: '#E4405F',
    hoverGlow: 'rgba(228, 64, 95, 0.35)',
    icon: ({ color, size = 18 }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
      </svg>
    ),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    brandColor: '#1877F2',
    hoverGlow: 'rgba(24, 119, 242, 0.35)',
    icon: ({ color, size = 18 }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
      </svg>
    ),
  },
];

interface SocialMediaButtonsProps {
  /** Optional container class name */
  className?: string;
  /** Size variant: default (44px) or large (48px) */
  size?: 'default' | 'large';
  /** Theme: 'dark' (for navy/dark footer) or 'light' (for white page backgrounds) */
  theme?: 'dark' | 'light';
  /** Optional alignment: 'left' | 'center' | 'right' */
  align?: 'left' | 'center' | 'right';
  /** Whether to show a subtle helper note if URLs are pending verification */
  showStatusNotice?: boolean;
}

export default function SocialMediaButtons({
  className = '',
  size = 'default',
  theme = 'dark',
  align = 'left',
  showStatusNotice = false,
}: SocialMediaButtonsProps) {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const dimension = size === 'large' ? 48 : 44;
  const isDark = theme === 'dark';

  const configuredPlatforms = PLATFORMS.filter((platform) => {
    const rawUrl = SOCIAL_LINKS[platform.id]?.trim();
    return Boolean(rawUrl && rawUrl.startsWith('http'));
  });
  const hasConfigured = configuredPlatforms.length > 0;
  const visiblePlatforms = hasConfigured ? configuredPlatforms : PLATFORMS;

  const justifyMap = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
      <div
        className={`social-buttons-row ${className}`}
        role="group"
        aria-label="Nexgen Finser social media profiles"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: justifyMap[align],
          flexWrap: 'wrap',
          gap: '0.625rem',
        }}
      >
        {visiblePlatforms.map((platform) => {
          const rawUrl = SOCIAL_LINKS[platform.id]?.trim();
          const isConfigured = Boolean(rawUrl && rawUrl.startsWith('http'));

          const tooltipId = `social-tip-${platform.id}`;
          const isTooltipVisible = activeTooltip === platform.id;

          const baseStyle: React.CSSProperties = {
            width: `${dimension}px`,
            height: `${dimension}px`,
            minWidth: `${dimension}px`,
            minHeight: `${dimension}px`,
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(11, 31, 58, 0.05)',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(11, 31, 58, 0.12)',
            color: isDark ? 'rgba(255, 255, 255, 0.75)' : 'var(--navy)',
            cursor: isConfigured ? 'pointer' : 'default',
            textDecoration: 'none',
            position: 'relative',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            outline: 'none',
            WebkitTapHighlightColor: 'transparent',
          };

          const handleMouseEnter = (e: React.SyntheticEvent<HTMLElement>) => {
            setActiveTooltip(platform.id);
            const el = e.currentTarget as HTMLElement;
            if (isConfigured) {
              el.style.transform = 'translateY(-3px) scale(1.04)';
              el.style.background = isDark ? 'rgba(255, 255, 255, 0.12)' : 'white';
              el.style.borderColor = platform.brandColor;
              el.style.boxShadow = `0 6px 20px ${platform.hoverGlow}`;
              el.style.color = platform.brandColor;
            } else {
              el.style.borderColor = 'rgba(200, 167, 93, 0.5)';
              el.style.background = isDark ? 'rgba(200, 167, 93, 0.1)' : 'rgba(200, 167, 93, 0.08)';
              el.style.color = 'var(--gold)';
            }
          };

          const handleMouseLeave = (e: React.SyntheticEvent<HTMLElement>) => {
            setActiveTooltip(null);
            const el = e.currentTarget as HTMLElement;
            el.style.transform = 'translateY(0) scale(1)';
            el.style.background = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(11, 31, 58, 0.05)';
            el.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(11, 31, 58, 0.12)';
            el.style.boxShadow = 'none';
            el.style.color = isDark ? 'rgba(255, 255, 255, 0.75)' : 'var(--navy)';
          };

          const content = (
            <>
              {platform.icon({ color: 'currentColor', size: size === 'large' ? 22 : 19 })}

              {/* Verified destination badge or pending dot */}
              <span
                style={{
                  position: 'absolute',
                  top: '1px',
                  right: '1px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: isConfigured ? '#10B981' : 'var(--gold)',
                  border: isDark ? '1.5px solid #060f1c' : '1.5px solid white',
                  opacity: 0.9,
                }}
                aria-hidden="true"
              />

              {/* Accessible Floating Tooltip */}
              {isTooltipVisible && (
                <span
                  id={tooltipId}
                  role="tooltip"
                  style={{
                    position: 'absolute',
                    bottom: '120%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: '#0B1F3A',
                    color: 'white',
                    padding: '0.375rem 0.625rem',
                    borderRadius: '0.375rem',
                    fontSize: '0.6875rem',
                    fontFamily: "'Work Sans', sans-serif",
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    whiteSpace: 'nowrap',
                    border: '1px solid rgba(200, 167, 93, 0.3)',
                    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
                    zIndex: 50,
                    pointerEvents: 'none',
                    animation: 'fadeInUp 0.15s ease-out',
                  }}
                >
                  {isConfigured ? `Visit Nexgen Finser on ${platform.name}` : `${platform.name} (Official Link Pending)`}
                  <span
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      borderLeft: '4px solid transparent',
                      borderRight: '4px solid transparent',
                      borderTop: '4px solid #0B1F3A',
                    }}
                    aria-hidden="true"
                  />
                </span>
              )}
            </>
          );

          if (isConfigured) {
            return (
              <a
                key={platform.id}
                href={rawUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit Nexgen Finser on ${platform.name} (opens in a new tab)`}
                aria-describedby={tooltipId}
                style={baseStyle}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onFocus={handleMouseEnter}
                onBlur={handleMouseLeave}
              >
                {content}
              </a>
            );
          }

          // If not configured, render a semantic button that does NOT navigate to dead links
          return (
            <button
              key={platform.id}
              type="button"
              aria-label={`Nexgen Finser on ${platform.name} — Official profile link pending verification`}
              aria-disabled="true"
              aria-describedby={tooltipId}
              title={`Nexgen Finser on ${platform.name} — Official profile link pending verification`}
              style={baseStyle}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onFocus={handleMouseEnter}
              onBlur={handleMouseLeave}
              onClick={(e) => {
                e.preventDefault();
                setActiveTooltip(platform.id);
              }}
            >
              {content}
            </button>
          );
        })}
      </div>

      {showStatusNotice && !hasConfigured && (
        <div
          style={{
            fontSize: '0.6875rem',
            color: isDark ? 'rgba(255, 255, 255, 0.45)' : 'var(--text-muted)',
            fontFamily: "'Work Sans', sans-serif",
            lineHeight: 1.4,
          }}
        >
          Official social profiles pending business owner URL verification.
        </div>
      )}
    </div>
  );
}
