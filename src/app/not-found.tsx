import Link from 'next/link';
import { ArrowRight, Home, Calculator, Phone } from 'lucide-react';

export default function NotFound() {
  return (
    <section
      style={{
        minHeight: '72vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 60%, #132d54 100%)',
        padding: '4rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: '540px', width: '100%' }}>
        <div
          style={{
            display: 'inline-block',
            padding: '0.35rem 0.9rem',
            borderRadius: '2rem',
            border: '1px solid rgba(200,167,93,0.35)',
            background: 'rgba(200,167,93,0.08)',
            color: 'var(--gold-light)',
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '0.8125rem',
            fontWeight: 600,
            marginBottom: '1.25rem',
          }}
        >
          404 · Page Not Found
        </div>
        <h1
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(2rem, 4.5vw, 2.75rem)',
            color: 'white',
            marginBottom: '1rem',
            lineHeight: 1.2,
          }}
        >
          We Could Not Find That Page
        </h1>
        <p
          style={{
            color: 'rgba(255,255,255,0.68)',
            fontSize: '1rem',
            lineHeight: 1.7,
            marginBottom: '2rem',
          }}
        >
          The page you are looking for may have moved or no longer exists. Explore our investment solutions, calculators, or reach out to us directly.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', justifyContent: 'center' }}>
          <Link href="/" className="btn-gold">
            <Home size={16} /> Back to Homepage
          </Link>
          <Link href="/tools/wealth-studio" className="btn-outline-gold">
            <Calculator size={16} /> Wealth Studio <ArrowRight size={15} />
          </Link>
          <Link href="/contact" className="btn-outline-gold">
            <Phone size={15} /> Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
