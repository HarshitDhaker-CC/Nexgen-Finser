"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ChevronDown, Phone } from "lucide-react";
import { useScroll, useSpring, motion } from "framer-motion";
import { AMFI_ARN, AMFI_TAGLINE, BUSINESS_PHONE, BUSINESS_PHONE_RAW } from "@/lib/constants";

const PHONE_HREF = `tel:${BUSINESS_PHONE_RAW}`;

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "Mutual Fund Investments", href: "/services#mutual-funds", desc: "Curated equity & debt portfolios" },
      { label: "SIP Planning", href: "/services#sip-planning", desc: "Disciplined systematic investing" },
      { label: "Retirement Planning", href: "/services#retirement-planning", desc: "Build your retirement corpus" },
      { label: "Tax Saving (ELSS)", href: "/services#tax-saving", desc: "Save up to ₹46,800 in taxes" },
      { label: "Child Education", href: "/services#child-education", desc: "Fund your child's future" },
      { label: "Goal-Based Planning", href: "/services#goal-planning", desc: "Investments with purpose" },
      { label: "Portfolio Review", href: "/contact", desc: "Holding review & goal alignment" },
      { label: "Wealth Creation", href: "/tools/wealth-studio", desc: "Interactive wealth projection studio" },
    ],
  },
  {
    label: "Tools",
    href: "/tools/wealth-studio",
    children: [
      { label: "Wealth Projection Studio", href: "/tools/wealth-studio", desc: "Complete 3-phase financial life projection" },
      { label: "SIP Calculator", href: "/tools/sip-calculator", desc: "Quick SIP growth estimator" },
    ],
  },
  { label: "Blog", href: "/blog" },
  { label: "Resources", href: "/resources" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);
  const [activeSection, setActiveSection] = useState<string>("/");
  const desktopNavRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (desktopNavRef.current && !desktopNavRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 400, damping: 40 });

  // Track active section
  useEffect(() => {
    const sectionIds = ["hero", "about-preview", "services", "tools-preview", "faq", "contact-cta"];
    const hrefs = ["/", "/about", "/services", "/tools/wealth-studio", "/#faq", "/contact"];
    const observerRef = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = sectionIds.indexOf(entry.target.id);
            if (idx !== -1) setActiveSection(hrefs[idx]);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observerRef.observe(el);
    });
    return () => observerRef.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) mobileDrawerRef.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const openMobileDrawer = () => {
    mobileDrawerRef.current?.showModal();
    setIsOpen(true);
  };

  const closeMobileDrawer = () => mobileDrawerRef.current?.close();

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: scrolled ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.98)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: scrolled ? "1px solid rgba(200,167,93,0.15)" : "1px solid transparent",
          transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: scrolled ? "0 4px 24px rgba(11,31,58,0.08)" : "none",
        }}
      >
        {/* Scroll progress bar */}
        <motion.div
          style={{
            position: "absolute",
            top: 0, left: 0, right: 0,
            height: "3px",
            background: "linear-gradient(90deg, var(--gold-dark), var(--gold), var(--gold-light))",
            transformOrigin: "0%",
            scaleX,
            zIndex: 110,
          }}
        />
        <div className="container-custom">
          <nav
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: "72px",
            }}
          >
            {/* Logo */}
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.75rem", textDecoration: "none" }}>
              <div style={{ position: "relative", width: 40, height: 40 }}>
                <Image src="/images/logo.png" alt="Nexgen Finser" fill sizes="40px" style={{ objectFit: "contain" }} priority />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 700,
                    fontSize: "1.125rem",
                    color: "var(--navy)",
                    lineHeight: 1.1,
                    letterSpacing: "-0.01em",
                  }}
                >
                  Nexgen Finser
                </div>
                <div
                  style={{
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "12px",
                    color: "var(--gold-dark)",
                    fontWeight: 600,
                    lineHeight: 1.2,
                    letterSpacing: "0.01em",
                  }}
                >
                  {AMFI_TAGLINE}
                </div>
              </div>
            </Link>

            {/* Desktop nav */}
            <div
              ref={desktopNavRef}
              className="nav-desktop-menu"
            >
              {navLinks.map((link) =>
                link.children ? (
                  <div
                    key={link.label}
                    style={{ position: "relative" }}
                    onMouseEnter={() => setActiveDropdown(link.label)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveDropdown(activeDropdown === link.label ? null : link.label)}
                      aria-expanded={activeDropdown === link.label}
                      aria-label={`${link.label} menu`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        padding: "0.5rem 0.875rem",
                        background: activeDropdown === link.label ? "rgba(200,167,93,0.08)" : "none",
                        border: "none",
                        cursor: "pointer",
                        fontFamily: "'Work Sans', sans-serif",
                        fontWeight: 500,
                        fontSize: "0.9375rem",
                        color: activeDropdown === link.label ? "var(--navy)" : "var(--text-secondary)",
                        transition: "all 0.2s",
                        borderRadius: "0.5rem",
                      }}
                    >
                      {link.label}
                      <ChevronDown
                        size={14}
                        style={{
                          transform: activeDropdown === link.label ? "rotate(180deg)" : "none",
                          transition: "transform 0.2s",
                        }}
                      />
                    </button>
                    {activeDropdown === link.label && (
                      <div
                        style={{
                          position: "absolute",
                          top: "100%",
                          left: "50%",
                          transform: "translateX(-50%)",
                          paddingTop: "6px",
                          zIndex: 110,
                        }}
                      >
                        <div
                          style={{
                            background: "white",
                            border: "1px solid rgba(200,167,93,0.2)",
                            borderRadius: "0.875rem",
                            padding: "0.5rem",
                            boxShadow: "0 16px 48px rgba(11,31,58,0.14)",
                            minWidth: "260px",
                            animation: "fadeInDown 0.2s ease-out",
                          }}
                        >
                          <Link
                            href={link.href}
                            onClick={() => setActiveDropdown(null)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "0.625rem 0.875rem",
                              borderRadius: "0.5rem",
                              textDecoration: "none",
                              background: "rgba(200,167,93,0.08)",
                              marginBottom: "0.375rem",
                              border: "1px solid rgba(200,167,93,0.15)",
                            }}
                            onMouseEnter={(e) => {
                              (e.currentTarget as HTMLElement).style.background = "rgba(200,167,93,0.16)";
                            }}
                            onMouseLeave={(e) => {
                              (e.currentTarget as HTMLElement).style.background = "rgba(200,167,93,0.08)";
                            }}
                          >
                            <span style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 700, fontSize: "0.8125rem", color: "var(--navy)" }}>
                              View All {link.label} →
                            </span>
                          </Link>
                          {link.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={() => setActiveDropdown(null)}
                              style={{
                                display: "block",
                                padding: "0.625rem 0.875rem",
                                borderRadius: "0.625rem",
                                textDecoration: "none",
                                transition: "background 0.15s",
                              }}
                              onMouseEnter={(e) => {
                                (e.currentTarget as HTMLElement).style.background = "rgba(200,167,93,0.06)";
                              }}
                              onMouseLeave={(e) => {
                                (e.currentTarget as HTMLElement).style.background = "transparent";
                              }}
                            >
                              <div
                                style={{
                                  fontFamily: "'Work Sans', sans-serif",
                                  fontWeight: 600,
                                  fontSize: "0.9375rem",
                                  color: "var(--navy)",
                                }}
                              >
                                {child.label}
                              </div>
                              {child.desc && (
                                <div
                                  style={{
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: "0.75rem",
                                    color: "var(--text-secondary)",
                                    marginTop: "0.125rem",
                                  }}
                                >
                                  {child.desc}
                                </div>
                              )}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    style={{
                      padding: "0.5rem 0.875rem",
                      fontFamily: "'Work Sans', sans-serif",
                      fontWeight: activeSection === link.href ? 600 : 500,
                      fontSize: "0.9375rem",
                      color: activeSection === link.href ? "var(--gold-dark)" : "var(--text-secondary)",
                      textDecoration: "none",
                      borderRadius: "0.5rem",
                      transition: "color 0.2s, background 0.2s",
                      borderBottom: activeSection === link.href ? "2px solid var(--gold)" : "2px solid transparent",
                      paddingBottom: "calc(0.5rem - 2px)",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.color = "var(--navy)";
                      (e.currentTarget as HTMLElement).style.background = "rgba(11,31,58,0.04)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.color = activeSection === link.href ? "var(--gold-dark)" : "var(--text-secondary)";
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </div>

            {/* CTA + Mobile toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div className="nav-desktop-cta">
                <a
                  href={PHONE_HREF}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    fontFamily: "'Work Sans', sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "var(--navy)",
                    textDecoration: "none",
                  }}
                >
                  <Phone size={14} />
                  {BUSINESS_PHONE}
                </a>
                <Link
                  href="/contact"
                  className="btn-primary"
                  style={{ padding: "0.625rem 1.25rem", fontSize: "0.875rem" }}
                >
                  Connect With Us
                </Link>
              </div>
              <button
                type="button"
                onClick={openMobileDrawer}
                aria-haspopup="dialog"
                className="nav-mobile-hamburger"
                style={{
                  background: "none",
                  border: "1px solid rgba(11,31,58,0.15)",
                  borderRadius: "0.5rem",
                  minWidth: "44px",
                  minHeight: "44px",
                  padding: "0.5rem",
                  cursor: "pointer",
                  color: "var(--navy)",
                }}
                aria-label="Open navigation menu"
                aria-expanded={isOpen}
                aria-controls="mobile-navigation-drawer"
              >
                <Menu size={22} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      <dialog
        ref={mobileDrawerRef}
        id="mobile-navigation-drawer"
        className="mobile-nav-dialog"
        aria-labelledby="mobile-navigation-title"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMobileDrawer();
        }}
      >
        <div className="mobile-nav-content">
          <div className="mobile-nav-header">
            <h2 id="mobile-navigation-title">Nexgen Finser</h2>
            <button
              type="button"
              className="mobile-nav-close"
              onClick={closeMobileDrawer}
              aria-label="Close navigation menu"
            >
              <X size={24} />
            </button>
          </div>

          <nav className="mobile-nav-links" aria-label="Mobile navigation">
            {navLinks.map((link) =>
              link.children ? (
                <details key={link.label} name="mobile-nav-group">
                  <summary className="mobile-nav-row">
                    {link.label}
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <div className="mobile-nav-sublinks">
                    {link.href === "/services" && (
                      <Link href={link.href} onNavigate={closeMobileDrawer}>
                        All services
                      </Link>
                    )}
                    {link.children.map((child) => (
                      <Link key={child.href} href={child.href} onNavigate={closeMobileDrawer}>
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </details>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  className="mobile-nav-row"
                  onNavigate={closeMobileDrawer}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          <div className="mobile-nav-actions">
            <Link href="/contact" onNavigate={closeMobileDrawer} className="btn-primary">
              Connect With Us
            </Link>
            <a href={PHONE_HREF} className="btn-outline">
              <Phone size={16} /> Call Now
            </a>
          </div>

          <p className="mobile-nav-disclosure">
            AMFI Reg. {AMFI_ARN} · Mutual Fund investments are subject to market risks. Read all scheme-related documents carefully.
          </p>
        </div>
      </dialog>
    </>
  );
}
