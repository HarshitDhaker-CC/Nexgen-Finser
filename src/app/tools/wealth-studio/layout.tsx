import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'Wealth Projection Studio | Interactive Financial Calculators',
  description: 'Explore interactive calculators in our Wealth Projection Studio: model illustrative SIP growth, lump sum, retirement corpus, and SWP scenarios for goal-based planning.',
  alternates: { canonical: 'https://nexgenfinser.com/tools/wealth-studio' },
  openGraph: {
    title: 'Wealth Projection Studio | Nexgen Finser',
    description: 'Interactive financial calculators for SIP, lump sum, retirement planning, and SWP scenarios.',
    url: 'https://nexgenfinser.com/tools/wealth-studio',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wealth Projection Studio | Nexgen Finser',
    description: 'Interactive financial calculators for SIP, retirement planning, and goal-based investing.',
    images: ['/images/logo.png'],
  },
};

export default function WealthStudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://nexgenfinser.com/' },
          { name: 'Wealth Projection Studio', url: 'https://nexgenfinser.com/tools/wealth-studio' },
        ]}
      />
      {children}
    </>
  );
}
