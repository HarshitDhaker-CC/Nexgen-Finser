import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us | Mutual Fund Assistance — Nexgen Finser, Kota',
  description: 'Connect with Nexgen Finser in Kota, Rajasthan. Call, WhatsApp, or request mutual fund assistance from Manoj Dhakar, AMFI-registered Mutual Fund Distributor (ARN-351221).',
  alternates: { canonical: 'https://nexgenfinser.com/contact' },
  openGraph: {
    title: 'Contact Nexgen Finser | AMFI-registered Mutual Fund Distributor',
    description: 'Get in touch with Manoj Dhakar, AMFI-registered Mutual Fund Distributor (ARN-351221), in Kota, Rajasthan.',
    url: 'https://nexgenfinser.com/contact',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
