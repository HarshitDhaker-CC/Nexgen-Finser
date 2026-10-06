'use client';

const TICKER_DATA = [
  { label: 'SENSEX', value: '75,410', change: '+0.42%', positive: true },
  { label: 'NIFTY 50', value: '22,924', change: '+0.38%', positive: true },
  { label: 'NIFTY MidCap', value: '50,218', change: '+0.61%', positive: true },
  { label: 'Gold (10g)', value: '₹71,450', change: '+0.18%', positive: true },
  { label: 'USD/INR', value: '83.42', change: '-0.12%', positive: false },
  { label: 'NIFTY Bank', value: '48,756', change: '+0.29%', positive: true },
  { label: '10Y G-Sec', value: '6.97%', change: '-0.03%', positive: false },
  { label: 'Crude Oil', value: '$82.14', change: '+0.54%', positive: true },
];

export default function MarketTicker() {
  const items = [...TICKER_DATA, ...TICKER_DATA];
  return (
    <div
      style={{
        background: 'rgba(11,31,58,0.97)',
        borderBottom: '1px solid rgba(200,167,93,0.15)',
        overflow: 'hidden',
        position: 'relative',
        height: '36px',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {/* LIVE badge */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 10,
          background: 'rgba(11,31,58,1)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 1rem 0 0.875rem',
          borderRight: '1px solid rgba(200,167,93,0.2)',
          gap: '0.375rem',
        }}
      >
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#4ade80',
            animation: 'pulse-dot 1.5s ease-in-out infinite',
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: '0.6875rem',
            fontWeight: 700,
            color: '#4ade80',
            fontFamily: "'Work Sans', sans-serif",
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          LIVE
        </span>
      </div>

      {/* Disclaimer on right */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          zIndex: 10,
          background: 'rgba(11,31,58,1)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 0.875rem 0 1rem',
          borderLeft: '1px solid rgba(200,167,93,0.15)',
        }}
      >
        <span
          style={{
            fontSize: '0.625rem',
            color: 'rgba(255,255,255,0.3)',
            fontFamily: 'Inter, sans-serif',
            whiteSpace: 'nowrap',
          }}
        >
          For reference only
        </span>
      </div>

      {/* Ticker animation */}
      <style>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .nexgen-ticker-track {
          display: flex;
          width: max-content;
          animation: ticker 38s linear infinite;
          padding-left: 90px;
        }
        .nexgen-ticker-track:hover { animation-play-state: paused; }
      `}</style>

      <div className="nexgen-ticker-track">
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0 1.5rem',
              borderRight: '1px solid rgba(255,255,255,0.05)',
              whiteSpace: 'nowrap',
            }}
          >
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                color: 'rgba(255,255,255,0.5)',
                fontFamily: "'Work Sans', sans-serif",
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              {item.label}
            </span>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                color: 'rgba(255,255,255,0.9)',
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              {item.value}
            </span>
            <span
              style={{
                fontSize: '0.65rem',
                fontWeight: 600,
                color: item.positive ? '#4ade80' : '#f87171',
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              {item.change}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
