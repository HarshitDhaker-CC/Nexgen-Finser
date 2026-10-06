import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us | Free Portfolio Review — Nexgen Finser, Kota',
  description: 'Book a free portfolio review with Nexgen Finser, Kota. Call, WhatsApp, or fill the form. AMFI-registered Mutual Fund Distributor — expert SIP and retirement planning in Rajasthan.',
  alternates: { canonical: 'https://nexgenfinser.com/contact' },
  openGraph: {
    title: 'Contact Nexgen Finser | Free Portfolio Review',
    description: 'Book a free portfolio review with Manoj Dhakar, AMFI-registered Mutual Fund Distributor, in Kota, Rajasthan.',
    url: 'https://nexgenfinser.com/contact',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
