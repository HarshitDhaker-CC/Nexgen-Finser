import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'Contact Us | Mutual Fund & Portfolio Review Assistance',
  description: 'Connect with Nexgen Finser in Kota, Rajasthan. Call, WhatsApp, or request mutual fund and portfolio review assistance from Manoj Dhakar, AMFI-registered Mutual Fund Distributor (ARN-351221).',
  alternates: { canonical: 'https://nexgenfinser.com/contact' },
  openGraph: {
    title: 'Contact Us | Nexgen Finser',
    description: 'Get in touch with Manoj Dhakar, AMFI-registered Mutual Fund Distributor (ARN-351221), in Kota, Rajasthan.',
    url: 'https://nexgenfinser.com/contact',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us | Nexgen Finser',
    description: 'Connect with Nexgen Finser, AMFI-registered Mutual Fund Distributor (ARN-351221) in Kota, Rajasthan.',
    images: ['/images/logo.png'],
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://nexgenfinser.com/' },
          { name: 'Contact Us', url: 'https://nexgenfinser.com/contact' },
        ]}
      />
      {children}
    </>
  );
}
