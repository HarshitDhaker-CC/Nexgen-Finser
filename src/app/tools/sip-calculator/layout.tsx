import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'SIP Calculator | Estimate Monthly SIP Growth',
  description: 'Free online SIP calculator for Indian investors. Enter monthly SIP amount, investment duration, assumed return rate, and annual step-up to project illustrative future value.',
  alternates: { canonical: 'https://nexgenfinser.com/tools/sip-calculator' },
  openGraph: {
    title: 'SIP Calculator | Nexgen Finser',
    description: 'Interactive SIP calculator with annual step-up and illustrative growth chart.',
    url: 'https://nexgenfinser.com/tools/sip-calculator',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SIP Calculator | Nexgen Finser',
    description: 'Free online SIP calculator with annual step-up for illustrative goal planning.',
    images: ['/images/logo.png'],
  },
};

export default function SIPCalcLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://nexgenfinser.com/' },
          { name: 'SIP Calculator', url: 'https://nexgenfinser.com/tools/sip-calculator' },
        ]}
      />
      {children}
    </>
  );
}
