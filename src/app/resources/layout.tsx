import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'Investor Resources & Regulatory Disclosures',
  description: 'Mutual fund investor resources, KYC and AMFI/SEBI regulatory links, frequently asked questions, and disclosures from Nexgen Finser (ARN-351221).',
  alternates: { canonical: 'https://nexgenfinser.com/resources' },
  openGraph: {
    title: 'Investor Resources & Regulatory Disclosures | Nexgen Finser',
    description: 'Mutual fund investor resources, KYC links, FAQs, and regulatory disclosures from Nexgen Finser.',
    url: 'https://nexgenfinser.com/resources',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Investor Resources & Regulatory Disclosures | Nexgen Finser',
    description: 'Mutual fund investor resources, KYC links, FAQs, and regulatory disclosures.',
    images: ['/images/logo.png'],
  },
};

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://nexgenfinser.com/' },
          { name: 'Resources', url: 'https://nexgenfinser.com/resources' },
        ]}
      />
      {children}
    </>
  );
}
