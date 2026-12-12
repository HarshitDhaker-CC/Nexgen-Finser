import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'About Us | AMFI-Registered Mutual Fund Distributor',
  description: 'Meet Manoj Dhakar — Founder of Nexgen Finser, AMFI-registered Mutual Fund Distributor (ARN-351221) in Kota, Rajasthan. Focused on mutual funds, SIP planning, and goal-based investing.',
  alternates: { canonical: 'https://nexgenfinser.com/about' },
  openGraph: {
    title: 'About Us | Nexgen Finser',
    description: 'Meet Manoj Dhakar — Founder of Nexgen Finser, AMFI-registered Mutual Fund Distributor (ARN-351221) in Kota, Rajasthan.',
    url: 'https://nexgenfinser.com/about',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | Nexgen Finser',
    description: 'Meet Manoj Dhakar — Founder of Nexgen Finser, AMFI-registered Mutual Fund Distributor (ARN-351221).',
    images: ['/images/logo.png'],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://nexgenfinser.com/' },
          { name: 'About Us', url: 'https://nexgenfinser.com/about' },
        ]}
      />
      {children}
    </>
  );
}
