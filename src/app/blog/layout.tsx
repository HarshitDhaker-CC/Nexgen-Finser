import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/seo/BreadcrumbSchema';

export const metadata: Metadata = {
  title: 'Financial Insights Blog | SIP & Mutual Fund Education',
  description: 'Investor education articles on mutual funds, SIP discipline, ELSS tax planning, and retirement goal investing from Nexgen Finser.',
  alternates: { canonical: 'https://nexgenfinser.com/blog' },
  openGraph: {
    title: 'Financial Insights Blog | Nexgen Finser',
    description: 'Investor education articles on mutual funds, SIP strategies, tax saving, and retirement planning.',
    url: 'https://nexgenfinser.com/blog',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Financial Insights Blog | Nexgen Finser',
    description: 'Investor education articles on mutual funds, SIP strategies, and goal-based investing.',
    images: ['/images/logo.png'],
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://nexgenfinser.com/' },
          { name: 'Blog', url: 'https://nexgenfinser.com/blog' },
        ]}
      />
      {children}
    </>
  );
}
