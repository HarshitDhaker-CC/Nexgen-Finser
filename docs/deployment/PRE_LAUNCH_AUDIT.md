# Nexgen Finser — Version 1.0 Pre-Launch Audit Report

**Audit Date:** 2026-12-12  
**Target Domain:** `https://nexgenfinser.com`  
**Business Email:** `nexgenfinser@gmail.com`  
**AMFI Registration:** `ARN-351221` (AMFI-registered Mutual Fund Distributor)  
**Email Delivery Status:** Resend automated email delivery intentionally disabled (`RESEND_API_KEY` and `RESEND_FROM_EMAIL` unset).

---

## 1. Current Project Status & Scope Freeze

- **Implemented & Active for V1.0:** Public website (Home with 3D Goal Journey, About, Services, Contact, Blog, Resources, Privacy Policy, Terms, SIP Calculator, Wealth Projection Studio, custom 404), Supabase-backed Lead & Newsletter intake, and the two-role Admin Portal (`/admin`, `/admin/leads`, `/admin/pipeline`, `/admin/newsletter`, `/admin/settings`, `/admin/activity`, `/admin/system`).
- **Frozen / Excluded from V1.0:** Client CRM, Client Login Portal, Appointment Management, Employee Management, CAS Upload/Processing, Automated Portfolio Analysis/Reports, Advanced Analytics, and Automated Email Delivery. Planned sidebar items (`Clients`, `Appointments`, `Portfolio Reviews`, `CAS Documents`) are non-clickable (`aria-disabled="true"`) and expose zero public or broken routes.

---

## 2. Public Website & SEO Verification

- **Verified Live (`npx next start -p 3095`):**
  - All 10 public routes (`/`, `/about`, `/services`, `/contact`, `/blog`, `/resources`, `/privacy-policy`, `/terms`, `/tools/sip-calculator`, `/tools/wealth-studio`) returned **HTTP 200** with HSTS, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
  - `/robots.txt` returned **HTTP 200**, disallows `/admin` and `/admin/`, and references `https://nexgenfinser.com/sitemap.xml`.
  - `/sitemap.xml` returned **HTTP 200** with canonical `https://nexgenfinser.com` URLs and zero `localhost` or `vercel.app` references.
  - **Issue Fixed:** Created branded custom 404 page (`src/app/not-found.tsx`), verified returning **HTTP 404** on unknown routes.
  - **Static Assets:** All referenced images (`hero-bg.png`, `Manoj.jpeg`, `logo.png`, `founder.png`, `wealth-studio-bg.png`) exist in `public/images/`.

---

## 3. SEBI & AMFI Compliance Review

- **Identity & Disclosures:** Displays `"AMFI-registered Mutual Fund Distributor"` (`AMFI_TAGLINE`) and `ARN-351221` (`AMFI_ARN`), standard market risk warning (`MF_STANDARD_WARNING`), trail commission disclosure, and SEBI SCORES / SMART ODR links in the footer and `/terms`. Does **not** claim SEBI-registered Investment Adviser (RIA) status.
- **Calculators & Illustrations:** Homepage calculators and `/tools/*` display user-adjustable assumptions and hypothetical illustration disclaimers.
- **Items Requiring Business Owner Confirmation:**
  1. **Client Testimonials (`src/app/page.tsx`):** 4 client quotes with 5-star icons remain on the homepage; confirm written client consent and compliance comfort under AMFI MFD advertising guidelines before launch.
  2. **YouTube URL (`src/lib/constants.ts`):** `SOCIAL_LINKS.youtube` is currently empty (`""`) and hidden until an official URL is provided.
  3. *(Note: Automated code review does not constitute legal or SEBI/AMFI regulatory certification.)*

---

## 4. Backend, Database & Activity Log Verification

- **Database Migrations:** `202612080001_create_submission_tables.sql`, `202612120001_grant_newsletter_delete.sql`, and `202612120002_create_activity_logs.sql` (updated locally to match exact `REVOKE ALL ... FROM PUBLIC, anon, authenticated, service_role` + `GRANT SELECT, INSERT ... TO service_role`) are applied in Supabase.
- **Migration History Reconciliation:** Because all 3 migrations were executed manually via Supabase SQL Editor, run `supabase migration repair --status applied <version>` before using `supabase db push` in the future.
- **Live Workflows Verified:**
  - `POST /api/leads` (`callback`, `portfolio_review`, `health_check`) & `POST /api/newsletter` (valid + case-insensitive duplicate) persisted to Supabase and cleaned up cleanly via `DELETE`.
  - `public.activity_logs` `SELECT` verified with `service_role` (returned HTTP 200).
  - Resend remains disabled (`not_set`), and public enquiry success messages do not promise automatic email delivery.
- **Legacy Files:** `data/leads.json` (3 records) and `data/newsletter.json` (16 records) are confirmed excluded from Git (`git ls-files data/ .env*` returned only `.env.example`) and untouched.

---

## 5. Authentication, Authorization & Admin Portal Audit

- **Two-Role Architecture:** `SUPER_ADMIN_USER_ID` (`super_admin`) and `BUSINESS_ADMIN_USER_ID` (`business_admin`) are configured in `.env.local`.
- **Verified Live in Production Mode (`next start`):**
  - `GET /api/admin/verify` returned `401` with `authMode: "supabase"`.
  - Legacy `ADMIN_PASSWORD` login was rejected (`400`/`401`); all 10 private admin endpoints returned **HTTP 401** unauthenticated; all 7 `/admin*` pages enforced `Cache-Control: no-store, private` and `noindex`.
- **Deferred MFA Risk:** TOTP MFA is implemented and enforced (`aal2`) once enrolled, but enrollment is currently deferred by the project owner. Leaving an internet-facing financial admin portal without mandatory MFA increases account-takeover risk if a password is compromised; enrolling TOTP on both accounts immediately after launch is strongly recommended.
- **Tailwind CSS v4 Fix:** The `@layer base` reset fix in `src/app/globals.css` remains intact and verified in the production build.

---

## 6. Security Audit Summary

| Severity | Finding | Status |
| :--- | :--- | :--- |
| **Critical** | `next` (`16.2.7` → `16.5.1`) production advisories | **Resolved** (`npm audit --omit=dev` = 0 critical) |
| **High** | `dompurify` (`3.5.1`), `postcss` (`8.5.23`), `sharp` (`0.35.6`), `zod` (`4.6.7`) | **Resolved** (`npm audit --omit=dev` = 0 high; see `DEPENDENCY_SECURITY_REPORT.md`) |
| **High** | In-memory `Map` rate limiting (`/api/admin/verify`, `/api/leads`, `/api/newsletter`) resets across Vercel serverless instances | **Unresolved** — Replace with Upstash Ratelimit post-launch. |
| **High** | TOTP MFA enrollment currently deferred by owner | **Mitigated in code (`aal2` enforced once enrolled)** — Complete manual enrollment on both accounts. |
| **Medium** | Public `/api/leads` and `/api/newsletter` lack CAPTCHA / Cloudflare Turnstile | **Unresolved** — Monitor spam; add Turnstile if needed. |
| **Medium** | No `Content-Security-Policy` header in `next.config.ts` | **Unresolved** — Add report-only then enforced CSP post-launch. |
| **Low** | `baseline-browser-mapping` (`2.10.34` → `2.11.44`) | **Resolved** (`npm audit --omit=dev` = 0 moderate) |

---

## 7. Database Hosting, Backup & Governance Assessment

- **Current Supabase Region:** Sydney (`ap-southeast-2`) on **Free Plan**.
- **Operational Risks for an Indian Financial Services Business:**
  1. **Free Plan Backups:** 0 automated backups and 0 Point-in-Time Recovery (PITR).
  2. **Free Plan Inactivity Pausing:** Pauses after 7 days of low database activity, causing downtime.
  3. **Region & India DPDP Act:** Sydney adds higher latency for Indian users compared to Mumbai (`ap-south-1`). While India's DPDP Act does not universally ban cross-border storage, hosting Indian client financial/PII data in **Mumbai (`ap-south-1`)** on a **Supabase Pro Plan** (automated daily backups, no inactivity pausing, commercial SLA) is recommended before scaling client/CAS workflows.

---

## 8. Vercel Commercial Terms & Hosting Assessment

- **Important Terms Finding:** Under Vercel's Terms of Service, the **Hobby Plan is strictly for personal, non-commercial use** (and permits AI model training on hosted content). A commercial financial distribution business (`nexgenfinser.com`) requires the **Vercel Pro Plan** (\$20/month) to comply with commercial hosting terms.

---

## 9. Actual Automated Test, Lint & Build Results

- `npm test` (`vitest run`): **5 test files, 35 tests passed**.
- `npm run lint` (`eslint src`): **Passed (exit code 0)**.
- `npm run build` (`next build`): **Passed (exit code 0)** — TypeScript passed; 32 static pages + 9 dynamic API routes + `ƒ Proxy` built.
- **Browser & Performance Limitation:** Automated headless browser (Chrome DevTools MCP) and Lighthouse CLI were unavailable in this environment, so Core Web Vitals (LCP/CLS/INP) and interactive visual screenshots must be verified manually in your browser.
