import type { Metadata, Viewport } from "next";
import "./globals.css";
import PublicShell from "@/components/layout/PublicShell";

import { BUSINESS_PHONE, BUSINESS_EMAIL, BUSINESS_ADDRESS, SOCIAL_LINKS } from "@/lib/constants";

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
    default: "Nexgen Finser | Mutual Fund Distributor & SIP Planning",
    template: "%s | Nexgen Finser",
  },
  applicationName: "Nexgen Finser",
  description:
    "AMFI-registered Mutual Fund Distributor offering mutual fund investment assistance, SIP planning, retirement planning and goal-based investing. Explore financial calculators and request a portfolio review.",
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
    url: "https://nexgenfinser.com/",
    siteName: "Nexgen Finser",
    title: "Nexgen Finser | Mutual Fund Distributor & SIP Planning",
    description:
      "AMFI-registered Mutual Fund Distributor offering mutual fund investment assistance, SIP planning, retirement planning and goal-based investing. Explore financial calculators and request a portfolio review.",
    images: [{ url: "/images/logo.png", width: 1024, height: 1024, alt: "Nexgen Finser" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexgen Finser | Mutual Fund Distributor & SIP Planning",
    description:
      "AMFI-registered Mutual Fund Distributor offering mutual fund investment assistance, SIP planning, retirement planning and goal-based investing.",
    images: ["/images/logo.png"],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "https://nexgenfinser.com/" },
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
        text: "Your investments are processed directly through SEBI-registered Asset Management Companies (AMCs) and independent statutory custodians; Nexgen Finser never holds client funds. However, all mutual fund investments are subject to market risks, and NAVs fluctuate based on market conditions. Capital is not guaranteed.",
      },
    },
    {
      "@type": "Question",
      name: "How do I track my portfolio?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "You receive a monthly Consolidated Account Statement (CAS) directly from CAMS/KFintech or CDSL/NSDL. We also assist you with periodic holding statements.",
      },
    },
    {
      "@type": "Question",
      name: "Do you charge any fee?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "As an AMFI-registered distributor, we receive trail commissions directly from Asset Management Companies (AMCs) on regular mutual fund plans as per SEBI regulations. We do not charge any advisory fees to investors.",
      },
    },
    {
      "@type": "Question",
      name: "Can I request a review of my existing mutual fund holdings?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. As an AMFI-registered distributor, we can review your existing mutual fund portfolio to help you evaluate asset allocation and alignment with your financial goals without any promotional obligation.",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://nexgenfinser.com/#website",
                  url: "https://nexgenfinser.com/",
                  name: "Nexgen Finser",
                  alternateName: "Nexgen Finser — Mutual Fund Distributor",
                  inLanguage: "en-IN",
                  publisher: { "@id": "https://nexgenfinser.com/#organization" },
                },
                {
                  "@type": "Organization",
                  "@id": "https://nexgenfinser.com/#organization",
                  name: "Nexgen Finser",
                  url: "https://nexgenfinser.com/",
                  logo: {
                    "@type": "ImageObject",
                    url: "https://nexgenfinser.com/images/logo.png",
                    width: 1024,
                    height: 1024,
                  },
                  email: BUSINESS_EMAIL,
                  telephone: BUSINESS_PHONE,
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: BUSINESS_ADDRESS.street,
                    addressLocality: BUSINESS_ADDRESS.city,
                    addressRegion: BUSINESS_ADDRESS.state,
                    postalCode: BUSINESS_ADDRESS.postalCode,
                    addressCountry: BUSINESS_ADDRESS.country,
                  },
                  founder: {
                    "@type": "Person",
                    name: "Manoj Dhakar",
                    jobTitle: "Founder, AMFI-registered Mutual Fund Distributor (ARN-351221)",
                  },
                  sameAs: Object.values(SOCIAL_LINKS).filter((url) => url.trim().startsWith("http")),
                },
                {
                  "@type": "FinancialService",
                  "@id": "https://nexgenfinser.com/#financialservice",
                  name: "Nexgen Finser",
                  url: "https://nexgenfinser.com/",
                  image: "https://nexgenfinser.com/images/logo.png",
                  logo: "https://nexgenfinser.com/images/logo.png",
                  parentOrganization: { "@id": "https://nexgenfinser.com/#organization" },
                  description:
                    "AMFI-registered Mutual Fund Distributor in Kota, Rajasthan (ARN-351221). Assisting investors with mutual fund distribution, systematic investment plans (SIP), retirement planning, and goal-based investing.",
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
                  sameAs: Object.values(SOCIAL_LINKS).filter((url) => url.trim().startsWith("http")),
                  areaServed: ["Kota", "Rajasthan", "India"],
                  serviceType: [
                    "Mutual Fund Distribution",
                    "SIP Planning",
                    "Retirement Planning",
                    "ELSS Tax Saving Mutual Funds",
                    "Goal-Based Investing",
                    "Portfolio Review",
                  ],
                },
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
        <PublicShell>{children}</PublicShell>
      </body>
    </html>
  );
}
