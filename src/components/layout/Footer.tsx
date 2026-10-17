"use client";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle, Shield, ArrowRight } from "lucide-react";
import {
  AMFI_ARN,
  AMFI_TAGLINE,
  BUSINESS_PHONE,
  BUSINESS_EMAIL,
  BUSINESS_ADDRESS,
  BUSINESS_PHONE_RAW,
  SEBI_SCORES_URL,
  SMART_ODR_URL,
} from "@/lib/constants";
import SocialMediaButtons from "@/components/common/SocialMediaButtons";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer>
      {/* CTA Band */}
      <div
        style={{
          background: "linear-gradient(135deg, var(--navy-dark) 0%, var(--navy) 50%, var(--navy-light) 100%)",
          padding: "4rem 0",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-50%",
            right: "-10%",
            width: "500px",
            height: "500px",
            background: "radial-gradient(circle, rgba(200,167,93,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <div className="container-custom" style={{ textAlign: "center", position: "relative" }}>
          <div className="section-label" style={{ color: "var(--gold)", borderColor: "rgba(200,167,93,0.3)", background: "rgba(200,167,93,0.08)", margin: "0 auto 1.5rem" }}>
            Begin Your Wealth Journey
          </div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 700,
              color: "white",
              marginBottom: "1rem",
            }}
          >
            Ready to Transform Your Financial Future?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.65)", maxWidth: "500px", margin: "0 auto 2rem", fontSize: "1.0625rem" }}>
            Connect with our AMFI-registered Mutual Fund Distributor for scheme review and assistance.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/contact" className="btn-gold">
              Request Portfolio Review <ArrowRight size={16} />
            </Link>
            <a
              href={`https://wa.me/${BUSINESS_PHONE_RAW}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.875rem 2rem",
                background: "rgba(255,255,255,0.1)",
                color: "white",
                border: "1.5px solid rgba(255,255,255,0.25)",
                borderRadius: "0.625rem",
                textDecoration: "none",
                fontFamily: "'Work Sans', sans-serif",
                fontWeight: 600,
                fontSize: "0.9375rem",
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.2)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.1)";
              }}
            >
              <MessageCircle size={16} /> WhatsApp Us
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div style={{ background: "#060f1c", color: "rgba(255,255,255,0.75)", padding: "4rem 0 2rem" }}>
        <div className="container-custom">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "3rem",
              marginBottom: "3rem",
            }}
          >
            {/* Brand Column */}
            <div>
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: "1.375rem",
                  color: "white",
                  marginBottom: "0.375rem",
                }}
              >
                Nexgen Finser
              </div>
              <div
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontSize: "12px",
                  color: "var(--gold)",
                  marginBottom: "1.25rem",
                  fontWeight: 600,
                  lineHeight: 1.3,
                }}
              >
                {AMFI_TAGLINE}
              </div>
              <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "rgba(255,255,255,0.55)", marginBottom: "1.5rem" }}>
                Nexgen Finser is an AMFI-registered Mutual Fund Distributor specialising in SIP planning, ELSS tax saving, and goal-based wealth creation through mutual funds in Kota, Rajasthan.
              </p>
              <div style={{ marginTop: '0.5rem' }}>
                <SocialMediaButtons theme="dark" size="default" align="left" showStatusNotice={true} />
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--gold)",
                  marginBottom: "1.25rem",
                }}
              >
                Quick Links
              </h4>
              {[
                { label: "About Nexgen Finser", href: "/about" },
                { label: "Our Services", href: "/services" },
                { label: "Wealth Projection Studio", href: "/tools/wealth-studio" },
                { label: "SIP Calculator", href: "/tools/sip-calculator" },
                { label: "Knowledge Center", href: "/blog" },
                { label: "Resources & Forms", href: "/resources" },
                { label: "Investor Grievance Redressal", href: "/terms#grievance" },
                { label: "SEBI SCORES Portal", href: SEBI_SCORES_URL, external: true },
                { label: "SMART ODR Portal", href: SMART_ODR_URL, external: true },
                { label: "Contact Us", href: "/contact" },
              ].map((link) => (
                link.external ? (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "block",
                      padding: "0.3rem 0",
                      fontSize: "0.875rem",
                      color: "rgba(255,255,255,0.55)",
                      textDecoration: "none",
                      transition: "color 0.2s",
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "var(--gold)";
                      (e.currentTarget as HTMLElement).style.paddingLeft = "6px";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)";
                      (e.currentTarget as HTMLElement).style.paddingLeft = "0";
                    }}
                  >
                    {link.label} ↗
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{
                      display: "block",
                      padding: "0.3rem 0",
                      fontSize: "0.875rem",
                      color: "rgba(255,255,255,0.55)",
                      textDecoration: "none",
                      transition: "color 0.2s",
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "var(--gold)";
                      (e.currentTarget as HTMLElement).style.paddingLeft = "6px";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)";
                      (e.currentTarget as HTMLElement).style.paddingLeft = "0";
                    }}
                  >
                    {link.label}
                  </Link>
                )
              ))}
            </div>

            {/* Services */}
            <div>
              <h4
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--gold)",
                  marginBottom: "1.25rem",
                }}
              >
                Services
              </h4>
              {[
                "Mutual Fund Investments",
                "SIP Planning",
                "Retirement Planning",
                "Child Education Planning",
                "Tax Saving (ELSS)",
                "Goal-Based Investing",
                "Wealth Creation Planning",
              ].map((s) => (
                <Link
                  key={s}
                  href="/services"
                  style={{
                    display: "block",
                    padding: "0.3rem 0",
                    fontSize: "0.875rem",
                    color: "rgba(255,255,255,0.55)",
                    textDecoration: "none",
                    transition: "color 0.2s",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.color = "var(--gold)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)";
                  }}
                >
                  {s}
                </Link>
              ))}
            </div>

            {/* Contact */}
            <div>
              <h4
                style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--gold)",
                  marginBottom: "1.25rem",
                }}
              >
                Get In Touch
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {[
                  { icon: MapPin, text: BUSINESS_ADDRESS.full },
                  { icon: Phone, text: BUSINESS_PHONE },
                  { icon: Mail, text: BUSINESS_EMAIL },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                    <Icon size={16} style={{ color: "var(--gold)", marginTop: "0.125rem", flexShrink: 0 }} />
                    <span style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.6 }}>{text}</span>
                  </div>
                ))}
              </div>

              {/* ARN Badge */}
              <div
                style={{
                  marginTop: "1.5rem",
                  padding: "0.875rem 1rem",
                  background: "rgba(200,167,93,0.08)",
                  border: "1px solid rgba(200,167,93,0.2)",
                  borderRadius: "0.625rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.375rem" }}>
                  <Shield size={14} style={{ color: "var(--gold)" }} />
                  <span
                    style={{
                      fontFamily: "'Work Sans', sans-serif",
                      fontWeight: 700,
                      fontSize: "12px",
                      color: "var(--gold)",
                      lineHeight: 1.3,
                    }}
                  >
                    {AMFI_TAGLINE}
                  </span>
                </div>
                <div style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.55)" }}>
                  {AMFI_ARN}
                </div>
                <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.4)", marginTop: "0.25rem" }}>
                  AMFI Code of Conduct Compliant
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: "2rem" }}>
            {/* Disclaimer */}
            <div
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "0.625rem",
                padding: "1.25rem 1.5rem",
                marginBottom: "1.5rem",
                fontSize: "12px",
                lineHeight: 1.7,
                color: "rgba(255,255,255,0.45)",
              }}
            >
              <strong style={{ color: "rgba(255,255,255,0.75)", display: "block", marginBottom: "0.5rem", fontSize: "13px" }}>Regulatory Disclosures & Disclaimers</strong>
              Nexgen Finser is an AMFI-registered Mutual Fund Distributor (ARN: {AMFI_ARN.replace('ARN-', '')}). Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Past performance is not indicative of future returns. The information and tools on this website are provided strictly for educational and illustrative purposes and do not constitute investment advice, research, or personal financial recommendations. AMFI registration and NISM certification in no way guarantee the performance of the intermediary or provide any assurance of returns to investors. Projections shown in the Wealth Projection Studio and SIP Calculator are hypothetical mathematical models and are not guaranteed.
              <br /><br />
              <strong style={{ color: "rgba(255,255,255,0.65)" }}>Commission Disclosure (SEBI Circular SEBI/IMD/CIR No. 4/168230/09):</strong> Nexgen Finser receives trail commissions from Asset Management Companies (AMCs) for mutual fund distribution services. These commissions are paid by the AMC out of the scheme expense ratio in accordance with regulatory limits. Scheme-wise commission details across categories are available upon request. Nexgen Finser is NOT a SEBI-registered Investment Adviser (RIA) and does not charge direct advisory fees to investors.
              <br /><br />
              <strong style={{ color: "rgba(255,255,255,0.65)" }}>Investor Grievance Redressal & Online Dispute Resolution:</strong> If you have any complaint regarding our mutual fund distribution services, please contact us first at <a href={`mailto:${BUSINESS_EMAIL}`} style={{ color: "var(--gold)", textDecoration: "underline" }}>{BUSINESS_EMAIL}</a> or {BUSINESS_PHONE}. If the grievance remains unresolved, you may escalate to SEBI via the <a href="https://scores.sebi.gov.in" target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)", textDecoration: "underline" }}>SEBI SCORES 2.0 Portal</a>. If still unsatisfied, you may initiate dispute resolution via the <a href="https://smartodr.in" target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)", textDecoration: "underline" }}>SMART ODR Portal</a>.
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.35)" }}>
                © {currentYear} Nexgen Finser. All rights reserved.
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem 1.25rem" }}>
                {[
                  { label: "Privacy Policy", href: "/privacy-policy" },
                  { label: "Terms & Conditions", href: "/terms" },
                  { label: "Grievances & ODR", href: "/terms#grievance" },
                  { label: "Resources", href: "/resources" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    style={{
                      fontSize: "0.8125rem",
                      color: "rgba(255,255,255,0.35)",
                      textDecoration: "none",
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "var(--gold)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.35)";
                    }}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
