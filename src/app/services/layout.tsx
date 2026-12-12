import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'Financial Services | Mutual Funds, SIP & Retirement Planning',
  description: 'Mutual fund distribution services by Nexgen Finser: SIP planning, retirement planning, ELSS tax saving, goal-based investing, and portfolio review assistance in Kota, Rajasthan.',
  alternates: { canonical: 'https://nexgenfinser.com/services' },
  openGraph: {
    title: 'Financial Services | Mutual Funds, SIP & Retirement Planning | Nexgen Finser',
    description: 'Mutual fund distribution, SIP planning, retirement planning, ELSS tax saving, and goal-based investing.',
    url: 'https://nexgenfinser.com/services',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Financial Services | Nexgen Finser',
    description: 'Mutual fund distribution, SIP planning, retirement planning, and goal-based investing.',
    images: ['/images/logo.png'],
  },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://nexgenfinser.com/' },
          { name: 'Services', url: 'https://nexgenfinser.com/services' },
        ]}
      />
      {children}
    </>
  );
}
