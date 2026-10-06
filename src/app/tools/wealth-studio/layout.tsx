import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wealth Projection Studio | Free Financial Calculator — Nexgen Finser',
  description: 'Plan your financial future with our advanced Wealth Projection Studio. Model SIP growth, retirement corpus, and SWP withdrawals in one comprehensive tool. Free calculator.',
  alternates: { canonical: 'https://nexgenfinser.com/tools/wealth-studio' },
  openGraph: {
    title: 'Wealth Projection Studio | Nexgen Finser',
    description: 'Advanced 3-phase financial calculator: wealth creation, preservation, and distribution planning.',
    url: 'https://nexgenfinser.com/tools/wealth-studio',
  },
};

export default function WealthStudioLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
