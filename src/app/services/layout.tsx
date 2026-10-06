import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Financial Services | Mutual Fund Distribution, SIP & ELSS — Nexgen Finser',
  description: 'Comprehensive mutual fund distribution services: SIP planning, ELSS tax saving, retirement corpus building, and goal-based investing in Kota, Rajasthan. AMFI-registered Mutual Fund Distributor.',
  alternates: { canonical: 'https://nexgenfinser.com/services' },
  openGraph: {
    title: 'Financial Services | Nexgen Finser',
    description: 'Expert mutual fund distribution, SIP planning, ELSS tax saving and goal-based investing in Kota, Rajasthan.',
    url: 'https://nexgenfinser.com/services',
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
