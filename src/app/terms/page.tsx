import type { Metadata } from 'next';
import { AMFI_ARN } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and Conditions for using the Nexgen Finser website and mutual fund distribution services.',
  alternates: { canonical: 'https://nexgenfinser.com/terms' },
  openGraph: {
    title: 'Terms & Conditions | Nexgen Finser',
    description: 'Terms and Conditions for using the Nexgen Finser website and mutual fund distribution services.',
    url: 'https://nexgenfinser.com/terms',
    images: [{ url: '/images/logo.png', width: 1024, height: 1024, alt: 'Nexgen Finser' }],
  },
};

export default function TermsPage() {
  return (
    <div style={{ background: 'var(--bg-light)', minHeight: '100vh', padding: '4rem 0' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, var(--navy-dark), var(--navy))', color: 'white', padding: '4rem 0', marginBottom: '3rem' }}>
        <div className="container-custom">
          <div style={{ fontFamily: "'Work Sans', sans-serif", fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: '0.75rem', fontWeight: 600 }}>
            Legal
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 700, marginBottom: '0.75rem' }}>
            Terms & Conditions
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '1rem' }}>Last updated: June 2025</p>
        </div>
      </div>

      <div className="container-custom">
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {/* Important Disclaimer Box */}
          <div style={{ background: 'rgba(200,167,93,0.08)', border: '1px solid rgba(200,167,93,0.3)', borderRadius: '0.875rem', padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 700, color: 'var(--gold-dark)', marginBottom: '0.5rem', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.1em' }}>
              ⚠ Important Disclaimer
            </div>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
              <strong>Mutual Fund investments are subject to market risks, read all scheme related documents carefully.</strong> The information and financial tools provided on this website are for educational and illustrative purposes only and do not constitute fee-based investment advice or a recommendation to buy or sell any financial products.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '3rem' }}>
            {[
              {
                title: '1. Acceptance of Terms',
                content: `By accessing and using the Nexgen Finser website (nexgenfinser.com), you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our website.`,
              },
              {
                title: '2. Nature of Services & Regulatory Status',
                content: `Nexgen Finser is an AMFI-registered Mutual Fund Distributor holding AMFI Registration Number ${AMFI_ARN} (Individual: Manoj Dhakar). We engage solely in the distribution of mutual fund schemes.

IMPORTANT REGULATORY NOTICE: Nexgen Finser is NOT a SEBI-registered Investment Adviser (RIA) or Research Analyst (RA). In accordance with SEBI (Investment Advisers) Regulations, 2013 and amendments thereof, we do not provide fee-based investment advisory services or financial planning services. Any guidance provided is incidental to our role as a distributor.`,
              },
              {
                title: '3. No Guaranteed Returns & Risk Warning',
                content: `Mutual fund schemes are subject to market risks and NAV fluctuations. Past performance is not indicative of future returns. 

• No assured, guaranteed, or risk-free returns are offered or promised by Nexgen Finser or any Asset Management Company (AMC).
• Capital invested in mutual funds is not guaranteed or insured.
• The tools on this website calculate hypothetical returns based on user-entered mathematical assumptions.`,
              },
              {
                title: '4. Financial Calculators & Wealth Tools',
                content: `The Wealth Projection Studio and all financial calculators on this website are educational calculation utilities:

• Calculations are based strictly on assumed annual rates of return selected by the user.
• They do not account for individual tax liabilities, exit loads, or stamp duty unless explicitly stated.
• Output figures do not constitute a forecast, projection, or guarantee of actual investment outcomes.
• Investors are advised to assess their risk appetite and read scheme offer documents carefully.`,
              },
              {
                title: '5. Commission Disclosure (SEBI Circular Compliance)',
                content: `In compliance with SEBI Circular No. SEBI/IMD/CIR No. 4/168230/09 dated June 30, 2009, Nexgen Finser discloses that it receives trail commissions from Asset Management Companies (AMCs) for mutual fund schemes distributed through ARN-351221.

Commission rates vary across fund houses, asset classes (equity, hybrid, debt, liquid), and investment tenures. Specific commission structures for schemes transacted are available upon request to investors.`,
              },
              {
                title: '6. Grievance Redressal & SMART ODR Mechanism',
                content: `Investor protection and transparent redressal are prioritized through a multi-tier mechanism:

1. Level 1 (Distributor Redressal): Contact Nexgen Finser via email at nexgenfinser@gmail.com or phone at +91-90797-75779.
2. Level 2 (SEBI SCORES 2.0): If a grievance remains unresolved, investors may lodge a complaint on SEBI's SCORES portal at https://scores.sebi.gov.in.
3. Level 3 (SMART ODR): For unresolved disputes, investors may access the SMART Online Dispute Resolution portal at https://smartodr.in in accordance with SEBI circulars on master dispute resolution.`,
              },
              {
                title: '7. Intellectual Property',
                content: `All original content, branding, design, and calculation tools on this website are the property of Nexgen Finser. Unauthorized reproduction or commercial distribution without written consent is strictly prohibited.`,
              },
              {
                title: '8. Limitation of Liability',
                content: `Nexgen Finser shall not be liable for market losses, NAV fluctuations, or financial decisions made based on educational information or calculator outputs provided on this website. Investments are executed at the investor's sole discretion.`,
              },
              {
                title: '9. Third-Party Links & AMFI Compliance',
                content: `This website may link to official regulatory portals (SEBI, AMFI), registrar portals (CAMS, KFintech), and depositories for convenience. Nexgen Finser adheres strictly to the AMFI Code of Conduct for Mutual Fund Distributors and applicable SEBI regulations. Registration ARN: ${AMFI_ARN}.`,
              },
              {
                title: '10. Governing Law & Jurisdiction',
                content: `These Terms are governed by and construed in accordance with the laws of the Republic of India. Any legal disputes shall be subject to the exclusive jurisdiction of the competent courts in Kota, Rajasthan.`,
              },
              {
                title: '11. Contact & Nodal Information',
                content: `For any inquiries, feedback, or grievance escalation:

Nexgen Finser (Manoj Dhakar, MFD ARN-${AMFI_ARN})
Opp Gordhanpura Mataji Mandir Gate, Below SS Fitness Point, Ramganj Mandi, Kota, Rajasthan, India - 326519
Email: nexgenfinser@gmail.com
Phone: +91-90797-75779`,
              },
            ].map((section) => (
              <div key={section.title} style={{ marginBottom: '2.5rem' }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.25rem', fontWeight: 600, color: 'var(--navy)', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '2px solid rgba(200,167,93,0.2)' }}>
                  {section.title}
                </h2>
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.9375rem', lineHeight: 1.8, color: 'var(--text-secondary)', whiteSpace: 'pre-line' }}>
                  {section.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
