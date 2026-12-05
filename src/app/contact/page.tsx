"use client";

import { useState, useEffect, useRef } from "react";
import { Phone, Mail, MapPin, MessageCircle, Clock, CheckCircle2, ChevronDown, Send } from "lucide-react";
import { addLead, type LeadType } from "@/lib/storage";
import { BUSINESS_PHONE, BUSINESS_PHONE_RAW, BUSINESS_EMAIL, BUSINESS_ADDRESS } from "@/lib/constants";
import SocialMediaButtons from "@/components/common/SocialMediaButtons";

interface ToastState { message: string; visible: boolean }

function useToast() {
  const [toast, setToast] = useState<ToastState>({ message: "", visible: false });
  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 3500);
  };
  return { toast, showToast };
}

interface LeadFormCardProps {
  title: string;
  subtitle: string;
  type: LeadType;
  fields: { name: string; label: string; type: string; placeholder: string; required?: boolean; options?: string[] }[];
  accentColor: string;
  onSuccess: (msg: string) => void;
}

function LeadFormCard({ title, subtitle, type, fields, accentColor, onSuccess }: LeadFormCardProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = (values.name || '').trim();
    const phone = (values.phone || '').trim();

    if (!name || !phone) {
      setError('Name and phone number are required.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          name,
          phone,
          email: values.email?.trim() || undefined,
          message: Object.entries(values)
            .filter(([k]) => !['name', 'phone', 'email'].includes(k))
            .map(([k, v]) => `${k}: ${v}`)
            .join(' | '),
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Unable to submit your request. Please try again.');
      }

      setSubmitted(true);
      setError(null);
      onSuccess(`Thank you! We'll contact you within 24 hours.`);
      setTimeout(() => { setSubmitted(false); setValues({}); }, 4000);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Network error';
      // Local backup attempt
      try {
        addLead({
          type,
          name,
          phone,
          email: values.email?.trim() || undefined,
          message: Object.entries(values)
            .filter(([k]) => !['name', 'phone', 'email'].includes(k))
            .map(([k, v]) => `${k}: ${v}`)
            .join(' | '),
        });
      } catch {
        // ignore
      }
      setError(errMsg.includes('fetch') || errMsg.includes('Network')
        ? 'Connection error. A backup was saved, but please also WhatsApp or call us directly.'
        : errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <details className="contact-assistance-card" name="contact-assistance">
      <summary>
        <span><strong>{title}</strong><span>{subtitle}</span></span>
        <ChevronDown size={19} aria-hidden="true" />
      </summary>
      <div className="contact-assistance-body">
        {error && (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '0.75rem', color: '#dc2626', fontSize: '0.8125rem', marginBottom: '1rem', lineHeight: 1.4 }}>
            <span>⚠️ {error}</span>
          </div>
        )}
        {submitted ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "2rem 0", gap: "0.75rem" }}>
            <CheckCircle2 size={40} style={{ color: "var(--emerald)" }} />
            <p style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 600, color: "var(--navy)", textAlign: "center" }}>Request submitted! We&apos;ll be in touch soon.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {fields.map((f) => (
              <div key={f.name}>
                <label htmlFor={`contact-${type}-${f.name}`} style={{ display: "block", fontFamily: "'Work Sans', sans-serif", fontWeight: 600, fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "0.375rem", letterSpacing: "0.02em" }}>{f.label}{f.required && <span style={{ color: "var(--gold)" }}>*</span>}</label>
                {f.type === "select" ? (
                  <select id={`contact-${type}-${f.name}`} name={f.name} value={values[f.name] || ""} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} required={f.required} className="input-premium" style={{ cursor: "pointer" }}>
                    <option value="">Select…</option>
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === "textarea" ? (
                  <textarea id={`contact-${type}-${f.name}`} name={f.name} rows={3} value={values[f.name] || ""} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} placeholder={f.placeholder} className="input-premium" style={{ resize: "vertical" }} />
                ) : (
                  <input id={`contact-${type}-${f.name}`} name={f.name} autoComplete={f.name === "phone" ? "tel" : f.name} type={f.type} value={values[f.name] || ""} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} placeholder={f.placeholder} required={f.required} className="input-premium" />
                )}
              </div>
            ))}
            <button
              type="submit"
              disabled={loading}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.875rem", background: loading ? 'rgba(11,31,58,0.4)' : accentColor, color: "white", border: "none", borderRadius: "0.625rem", fontFamily: "'Work Sans', sans-serif", fontWeight: 700, fontSize: "0.9375rem", cursor: loading ? 'not-allowed' : 'pointer', marginTop: "0.5rem", transition: "all 0.2s ease" }}
            >
              {loading ? (
                <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Submitting…</>
              ) : (
                <><Send size={16} /> Submit Request</>
              )}
            </button>
          </form>
        )}
      </div>
    </details>
  );
}

function OfficeHoursWidget() {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    const now = new Date();
    // Convert to IST (UTC+5:30)
    const istOffset = 5.5 * 60 * 60 * 1000;
    const ist = new Date(now.getTime() + istOffset);
    const day = ist.getUTCDay(); // 0=Sun, 6=Sat
    const hour = ist.getUTCHours();
    setIsOpen(day >= 1 && day <= 6 && hour >= 9 && hour < 19);
  }, []);
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.375rem 0.875rem', borderRadius: '2rem', background: isOpen ? 'rgba(74,222,128,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${isOpen ? 'rgba(74,222,128,0.25)' : 'rgba(239,68,68,0.25)'}`, marginTop: '0.5rem' }}>
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: isOpen ? '#4ade80' : '#ef4444', animation: isOpen ? 'pulse-dot 2s infinite' : 'none' }} />
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isOpen ? '#16a34a' : '#dc2626', fontFamily: "'Work Sans', sans-serif" }}>
        {isOpen ? 'Open Now' : 'Currently Closed'}
      </span>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'Inter, sans-serif' }}>Mon–Sat 9am–7pm IST</span>
    </div>
  );
}

export default function ContactPage() {
  const { toast, showToast } = useToast();

  const contactMethods = [
    { icon: Phone, label: "Call Us", value: BUSINESS_PHONE, href: `tel:${BUSINESS_PHONE_RAW}`, external: false },
    { icon: MessageCircle, label: "WhatsApp", value: BUSINESS_PHONE, href: `https://wa.me/${BUSINESS_PHONE_RAW}`, external: true },
    { icon: Mail, label: "Email Us", value: BUSINESS_EMAIL, href: `mailto:${BUSINESS_EMAIL}`, external: false },
  ];

  const [formState, setFormState] = useState({ name: "", phone: "", email: "", service: "", message: "" });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [mainFormLoading, setMainFormLoading] = useState(false);
  const [mainFormError, setMainFormError] = useState("");
  const successHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (formSubmitted) successHeading.current?.focus();
  }, [formSubmitted]);

  const handleMainForm = async (e: React.FormEvent) => {
    e.preventDefault();

    setMainFormError("");
    const name = formState.name.trim();
    const phone = formState.phone.trim();

    if (!name || !phone) {
      setMainFormError("Enter your name and phone number.");
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      setMainFormError("Enter a phone number with at least 10 digits.");
      return;
    }

    const message = [formState.service && `Service: ${formState.service}`, formState.message.trim()].filter(Boolean).join("\n");
    setMainFormLoading(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'callback',
          name,
          phone,
          email: formState.email.trim() || undefined,
          message: message || undefined,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to submit form. Please try again.');
      }

      setFormSubmitted(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "";
      setMainFormError(
        !message || err instanceof TypeError
          ? "We couldn’t send your message. Try again or contact us by phone or WhatsApp."
          : message
      );
    } finally {
      setMainFormLoading(false);
    }
  };

  return (
    <div style={{ background: "var(--bg-light)", minHeight: "100vh" }}>
      <section className="contact-intro">
        <div className="container-custom">
          <h1>Contact Nexgen Finser</h1>
          <p>Talk with Manoj Dhakar about SIP planning, a portfolio review, or your next financial goal.</p>
          <div className="contact-intro-actions">
            <a href="#send-message" className="btn-gold">Send a message</a>
            <a href="#investor-assistance" className="btn-outline-gold">Investor assistance</a>
          </div>
        </div>
      </section>

      <nav className="container-custom contact-channel-section" aria-label="Ways to contact us">
        <div className="contact-channels">
          {contactMethods.map(({ icon: Icon, label, value, href, external }) => (
            <a key={label} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
              <span className="contact-channel-icon"><Icon size={20} aria-hidden="true" /></span>
              <span className="contact-channel-text"><strong>{label}</strong><span>{value}</span></span>
            </a>
          ))}
        </div>
      </nav>

      {/* Main Form + Map */}
      <div className="container-custom contact-main">
        <div className="contact-main-grid">
          {/* Contact Form */}
          <section id="send-message" className="page-anchor" aria-labelledby="contact-form-heading" style={{ background: "white", borderRadius: "1.25rem", padding: "clamp(1.25rem, 4vw, 2.5rem)", boxShadow: "0 4px 24px rgba(11,31,58,0.07)", border: "1px solid rgba(11,31,58,0.06)" }}>
            <div style={{ borderLeft: "4px solid var(--gold)", paddingLeft: "1rem", marginBottom: "2rem" }}>
              <h2 id="contact-form-heading" style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.5rem", fontWeight: 700, color: "var(--navy)", marginBottom: "0.25rem" }}>Send a Message</h2>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.875rem", color: "var(--text-secondary)" }}>Leave a phone number so we can follow up on your request.</p>
            </div>
            {formSubmitted ? (
              <div className="contact-form-success">
                <CheckCircle2 size={48} style={{ color: "var(--emerald)" }} />
                <h3 ref={successHeading} tabIndex={-1} style={{ fontSize: "1.25rem", color: "var(--navy)" }}>Message received</h3>
                <p style={{ color: "var(--text-secondary)" }}>We’ve received your request and will use the contact details you provided.</p>
                <button type="button" className="btn-outline" onClick={() => {
                  setFormState({ name: "", phone: "", email: "", service: "", message: "" });
                  setFormSubmitted(false);
                }}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={handleMainForm} className="contact-form">
                {mainFormError && <p role="alert" className="contact-form-error">{mainFormError}</p>}
                <div className="contact-form-fields">
                  {[
                    { key: "name", label: "Full Name", type: "text", placeholder: "Your full name", required: true },
                    { key: "phone", label: "Phone Number", type: "tel", placeholder: "+91-XXXXX-XXXXX", required: true },
                    { key: "email", label: "Email Address", type: "email", placeholder: "your@email.com" },
                  ].map((f) => (
                    <div key={f.key}>
                      <label htmlFor={`contact-main-${f.key}`} style={{ display: "block", fontFamily: "'Work Sans', sans-serif", fontWeight: 600, fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "0.375rem" }}>
                        {f.label} {f.required && <span style={{ color: "var(--gold)" }}>*</span>}
                      </label>
                      <input id={`contact-main-${f.key}`} name={f.key} autoComplete={f.type === "text" ? "name" : f.type} type={f.type} value={formState[f.key as keyof typeof formState]} onChange={(e) => setFormState((s) => ({ ...s, [f.key]: e.target.value }))} placeholder={f.placeholder} required={f.required} maxLength={f.type === "tel" ? 15 : f.type === "email" ? 254 : 100} className="input-premium" />
                    </div>
                  ))}
                  <div>
                    <label htmlFor="contact-main-service" style={{ display: "block", fontFamily: "'Work Sans', sans-serif", fontWeight: 600, fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "0.375rem" }}>Service Interest</label>
                    <select id="contact-main-service" name="service" value={formState.service} onChange={(e) => setFormState((s) => ({ ...s, service: e.target.value }))} className="input-premium" style={{ cursor: "pointer" }}>
                      <option value="">Select a service…</option>
                      {["Mutual Fund Investments", "SIP Planning", "Retirement Planning", "Tax Saving (ELSS)", "Child Education Planning", "Goal-Based Planning", "General Inquiry"].map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-main-message" style={{ display: "block", fontFamily: "'Work Sans', sans-serif", fontWeight: 600, fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "0.375rem" }}>Message</label>
                  <textarea id="contact-main-message" name="message" rows={4} maxLength={900} value={formState.message} onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))} placeholder="Tell us about your financial goals…" className="input-premium" style={{ resize: "vertical" }} />
                </div>
                <button type="submit" disabled={mainFormLoading} className="btn-primary" style={{ justifyContent: "center", marginTop: "0.25rem", opacity: mainFormLoading ? 0.7 : 1, cursor: mainFormLoading ? 'not-allowed' : 'pointer' }}>
                  {mainFormLoading ? (
                    <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /> Sending…</>
                  ) : (
                    <><Send size={16} /> Send Message</>
                  )}
                </button>
                <p style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center" }}>
                  Please keep account numbers and other sensitive details out of your message.
                </p>
              </form>
            )}
          </section>

          {/* Right: Info + Map */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {/* Office Info */}
            <div style={{ background: "white", borderRadius: "1.25rem", padding: "2rem", boxShadow: "0 4px 24px rgba(11,31,58,0.07)", border: "1px solid rgba(11,31,58,0.06)" }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.25rem", fontWeight: 700, color: "var(--navy)", marginBottom: "1.5rem", borderBottom: "2px solid rgba(200,167,93,0.2)", paddingBottom: "0.75rem" }}>Office Details</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {[
                  { icon: MapPin, label: "Address", value: BUSINESS_ADDRESS.full },
                  { icon: Clock, label: "Working Hours", value: "Mon – Sat: 9:00 AM – 7:00 PM\nSunday: By Appointment Only" },
                  { icon: Phone, label: "Phone", value: BUSINESS_PHONE },
                  { icon: Mail, label: "Email", value: BUSINESS_EMAIL },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                    <div style={{ width: 36, height: 36, background: "rgba(200,167,93,0.1)", borderRadius: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "0.125rem" }}>
                      <Icon size={16} style={{ color: "var(--gold-dark)" }} />
                    </div>
                    <div>
                      <div style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 700, fontSize: "0.75rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "0.25rem" }}>{label}</div>
                      <div style={{ fontFamily: "'Inter', sans-serif", fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6, whiteSpace: "pre-line" }}>{value}</div>
                    </div>
                  </div>
                ))}
              </div>
              <OfficeHoursWidget />
              <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid rgba(11,31,58,0.08)" }}>
                <div style={{ fontFamily: "'Work Sans', sans-serif", fontWeight: 700, fontSize: "0.75rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                  Connect With Us
                </div>
                <SocialMediaButtons theme="light" size="default" align="left" />
              </div>
            </div>
            {/* Map */}
            <div style={{ borderRadius: "1.25rem", overflow: "hidden", boxShadow: "0 4px 24px rgba(11,31,58,0.07)", border: "1px solid rgba(11,31,58,0.06)", height: "280px" }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d57659.86775048427!2d75.79037895820315!3d25.15151!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396f86de7dc4f009%3A0xcaaa7a22c7af5c08!2sKota%2C+Rajasthan!5e0!3m2!1sen!2sin!4v1620000000000!5m2!1sen!2sin"
                width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Nexgen Finser Location"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Lead Generation Forms */}
      <section id="investor-assistance" className="contact-assistance page-anchor" aria-labelledby="investor-assistance-heading">
        <div className="container-custom">
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <h2 id="investor-assistance-heading" style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.75rem, 3.5vw, 2.5rem)", fontWeight: 700, color: "var(--navy)" }}>Request Investor Assistance</h2>
            <p style={{ fontFamily: "'Inter', sans-serif", color: "var(--text-secondary)", marginTop: "0.5rem" }}>Choose how our team can assist you with mutual funds</p>
          </div>
          <div className="contact-assistance-list">
            <LeadFormCard
              title="Callback Request"
              subtitle="We'll call you at your preferred time"
              type="callback"
              accentColor="var(--navy)"
              onSuccess={showToast}
              fields={[
                { name: "name", label: "Full Name", type: "text", placeholder: "Your name", required: true },
                { name: "phone", label: "Phone Number", type: "tel", placeholder: "+91-XXXXX-XXXXX", required: true },
                { name: "preferred_time", label: "Preferred Call Time", type: "select", placeholder: "", options: ["Morning (9AM–12PM)", "Afternoon (12PM–4PM)", "Evening (4PM–7PM)"] },
                { name: "message", label: "Query (optional)", type: "textarea", placeholder: "What would you like to discuss?" },
              ]}
            />
            <LeadFormCard
              title="Portfolio Holding Review"
              subtitle="Review your mutual fund scheme holdings for goal alignment"
              type="portfolio_review"
              accentColor="var(--gold-dark)"
              onSuccess={showToast}
              fields={[
                { name: "name", label: "Full Name", type: "text", placeholder: "Your name", required: true },
                { name: "phone", label: "Phone Number", type: "tel", placeholder: "+91-XXXXX-XXXXX", required: true },
                { name: "current_investment", label: "Current Investment Approx.", type: "select", placeholder: "", options: ["< ₹1 Lakh", "₹1–5 Lakh", "₹5–20 Lakh", "₹20–50 Lakh", "> ₹50 Lakh"] },
                { name: "message", label: "Investment Details", type: "textarea", placeholder: "Brief description of your current portfolio" },
              ]}
            />
            <LeadFormCard
              title="Goal Assessment"
              subtitle="Evaluate mutual fund scheme allocation against your goals"
              type="health_check"
              accentColor="var(--emerald)"
              onSuccess={showToast}
              fields={[
                { name: "name", label: "Full Name", type: "text", placeholder: "Your name", required: true },
                { name: "phone", label: "Phone Number", type: "tel", placeholder: "+91-XXXXX-XXXXX", required: true },
                { name: "age", label: "Age Range", type: "select", placeholder: "", options: ["20–30", "30–40", "40–50", "50–60", "60+"] },
                { name: "income", label: "Annual Income Range", type: "select", placeholder: "", options: ["< ₹5 LPA", "₹5–10 LPA", "₹10–25 LPA", "₹25–50 LPA", "> ₹50 LPA"] },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Toast */}
      {toast.visible && <div className="toast">{toast.message}</div>}
    </div>
  );
}
