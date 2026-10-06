import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'SIP Calculator | Estimate SIP Growth Free — Nexgen Finser',
  description: 'Free online SIP calculator for Indian investors. Enter monthly SIP amount, duration, return rate and step-up to instantly project your maturity value and wealth multiplier.',
  alternates: { canonical: 'https://nexgenfinser.com/tools/sip-calculator' },
  openGraph: {
    title: 'SIP Calculator | Nexgen Finser',
    description: 'Quick, accurate SIP growth estimator with annual step-up and interactive chart.',
    url: 'https://nexgenfinser.com/tools/sip-calculator',
  },
};

export default function SIPCalcLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
