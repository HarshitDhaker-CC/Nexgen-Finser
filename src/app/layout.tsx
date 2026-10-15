import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WhatsAppFloat from "@/components/layout/WhatsAppFloat";
import ComplianceBanner from "@/components/layout/ComplianceBanner";
import BackToTop from "@/components/layout/BackToTop";

import { BUSINESS_PHONE, BUSINESS_EMAIL, BUSINESS_ADDRESS } from "@/lib/constants";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#0B1F3A",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://nexgenfinser.com"),
  title: {
    default: "Nexgen Finser | Mutual Fund Distributor — SIP, ELSS & Retirement Planning, Kota",
    template: "%s | Nexgen Finser",
  },
  description:
    "Nexgen Finser is an AMFI-registered Mutual Fund Distributor based in Kota, Rajasthan. Expert SIP planning, retirement corpus building, ELSS tax saving, and goal-based wealth creation through mutual funds.",
  keywords: [
    "Mutual Fund Distributor Kota",
    "SIP Investment Kota",
    "Mutual Fund Investment Rajasthan",
    "Retirement Planning Kota",
    "ELSS Tax Saving Kota",
    "Wealth Creation Kota",
    "Nexgen Finser",
    "Manoj Dhakar",
    "AMFI Registered Mutual Fund Distributor",
  ],
  authors: [{ name: "Nexgen Finser" }],
  creator: "Nexgen Finser",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://nexgenfinser.com",
    siteName: "Nexgen Finser",
    title: "Nexgen Finser | AMFI-registered Mutual Fund Distributor, Kota",
    description:
      "Transform your income into long-term wealth through mutual fund distribution, SIP planning, and goal-based investing. Based in Kota, Rajasthan.",
    images: [{ url: "/images/logo.png", width: 1200, height: 630, alt: "Nexgen Finser" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexgen Finser | Mutual Fund Distributor, Kota",
    description: "AMFI-registered Mutual Fund Distributor — SIP, ELSS, Retirement Planning in Rajasthan.",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "https://nexgenfinser.com" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the minimum amount to start investing?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You can start a SIP with as little as ₹500/month. Lumpsum minimum is typically ₹1,000–₹5,000 depending on the fund.",
      },
    },
    {
      "@type": "Question",
      name: "Is my money safe with Nexgen Finser?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Your money is invested directly in SEBI-regulated mutual funds — the AMC holds your funds, not us. We are AMFI-registered distributors. All investments carry market risk.",
      },
    },
    {
      "@type": "Question",
      name: "How do I track my portfolio?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You receive a monthly CAS from CAMS/KFintech. We also provide quarterly review reports via email/WhatsApp.",
      },
    },
    {
      "@type": "Question",
      name: "Do you charge any fee?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "As an AMFI-registered distributor, we earn trail commissions from AMCs on regular plans. No direct fee is charged to you. Any distribution-related charges are transparently disclosed upfront.",
      },
    },
    {
      "@type": "Question",
      name: "Can I get a free portfolio review?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! We offer complimentary portfolio reviews. Use the form on this page or WhatsApp us directly.",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="icon" href="/images/logo.png" type="image/png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FinancialService",
              name: "Nexgen Finser",
              url: "https://nexgenfinser.com",
              logo: "https://nexgenfinser.com/images/logo.png",
              description:
                "AMFI-registered Mutual Fund Distributor in Kota, Rajasthan. We help investors build long-term wealth through mutual fund distribution, SIP planning, and goal-based investing.",
              address: {
                "@type": "PostalAddress",
                streetAddress: BUSINESS_ADDRESS.street,
                addressLocality: BUSINESS_ADDRESS.city,
                addressRegion: BUSINESS_ADDRESS.state,
                postalCode: BUSINESS_ADDRESS.postalCode,
                addressCountry: BUSINESS_ADDRESS.country,
              },
              telephone: BUSINESS_PHONE,
              email: BUSINESS_EMAIL,
              founder: {
                "@type": "Person",
                name: "Manoj Dhakar",
                jobTitle: "Founder, AMFI-registered Mutual Fund Distributor",
              },
              areaServed: ["Kota", "Rajasthan", "India"],
              serviceType: [
                "Mutual Fund Distribution",
                "SIP Planning",
                "Retirement Planning",
                "ELSS Tax Saving",
                "Goal-Based Investing",
              ],
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </head>
      <body suppressHydrationWarning>
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        <ComplianceBanner />
        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
        <WhatsAppFloat />
        <BackToTop />
      </body>
    </html>
  );
}
