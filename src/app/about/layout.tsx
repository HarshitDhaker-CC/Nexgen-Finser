import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Manoj Dhakar | Nexgen Finser — AMFI-registered Mutual Fund Distributor, Kota',
  description: 'Meet Manoj Dhakar — Founder of Nexgen Finser, AMFI-registered Mutual Fund Distributor with 15+ years of experience in Kota, Rajasthan. Expert in mutual funds, SIP, and goal-based investing.',
  alternates: { canonical: 'https://nexgenfinser.com/about' },
  openGraph: {
    title: 'About Manoj Dhakar | Nexgen Finser',
    description: 'Founder of Nexgen Finser, AMFI-registered Mutual Fund Distributor with 15+ years experience in Kota, Rajasthan.',
    url: 'https://nexgenfinser.com/about',
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
