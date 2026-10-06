import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Financial Insights Blog | Market Updates, SIP Tips — Nexgen Finser',
  description: 'Expert financial education: market updates, SIP strategies, tax saving tips, and retirement planning guides from Nexgen Finser, Kota Rajasthan.',
  alternates: { canonical: 'https://nexgenfinser.com/blog' },
  openGraph: {
    title: 'Financial Insights Blog | Nexgen Finser',
    description: 'Market updates, SIP strategies, tax saving tips and retirement planning guides.',
    url: 'https://nexgenfinser.com/blog',
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
