import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Manoj Dhakar | Nexgen Finser — AMFI-registered Mutual Fund Distributor, Kota',
  description: 'Meet Manoj Dhakar — Founder of Nexgen Finser, AMFI-registered Mutual Fund Distributor in Kota, Rajasthan. Focused on mutual funds, SIP habits, and goal-based investing.',
  alternates: { canonical: 'https://nexgenfinser.com/about' },
  openGraph: {
    title: 'About Manoj Dhakar | Nexgen Finser',
    description: 'Founder of Nexgen Finser, AMFI-registered Mutual Fund Distributor in Kota, Rajasthan.',
    url: 'https://nexgenfinser.com/about',
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
