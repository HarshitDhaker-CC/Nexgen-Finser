# Nexgen Finser — Official Web Platform

**Proprietary & Private Project.** This repository contains the private source code for **Nexgen Finser**, an AMFI-registered Mutual Fund Distributor (`ARN-351221`) based in Kota, Rajasthan, founded by **Manoj Dhakar**.

> **Notice:** This is a private business platform and is not licensed for copying, redistribution, or external reuse. All rights reserved.

Built with Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase (PostgreSQL & Auth), and Vitest.

---

## Architecture Overview

- **Public Platform:** Goal-aligned mutual fund information, interactive financial calculators, Wealth Projection Studio, Knowledge Centre, enquiry forms, and newsletter sign-up.
- **Administration Portal (`/admin`):** Role-separated two-administrator workspace (`super_admin` for Developer, `business_admin` for Business Owner) with TOTP MFA support, Lead Management, Sales Pipeline, Newsletter Management, Activity Logs, and System Diagnostics.
- **Database & Security:** Supabase PostgreSQL with Row Level Security (RLS) enabled on `public.leads`, `public.newsletter_subscribers`, and `public.activity_logs`. Automated email delivery (Resend) is preserved and currently deferred.

---

## Internal Setup & Verification

1. **Dependencies:** `npm install --legacy-peer-deps`
2. **Environment:** Configure `.env.local` from `.env.example` (never commit `.env.local`).
3. **Database:** Apply the versioned SQL migrations in `supabase/migrations/`.
4. **Scripts:**

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts local Next.js development server |
| `npm run build` | Compiles optimized production bundle |
| `npm run start` | Runs the compiled production server |
| `npm run lint` | Runs ESLint across `src` |
| `npm test` | Runs the Vitest test suite |

---

## Repository Structure

```
├── docs/                    # Backend audit, security, setup, and deployment docs
├── public/                  # Static assets and images
├── src/
│   ├── app/                 # Next.js App Router pages, /admin portal, and /api routes
│   ├── components/          # Modular UI components (public & admin)
│   └── lib/                 # Calculations, validation, auth, activity logs, and storage
├── supabase/migrations/     # Version-controlled PostgreSQL & RLS migrations
├── .env.example             # Sanitized environment schema template
├── .gitignore               # Excludes .env*, /data, .next, and node_modules
└── SECURITY.md              # Security policy and secret hygiene guidelines
```

---

## Regulatory Compliance & Disclaimers

- **AMFI Registration Number (ARN):** `ARN-351221`
- **Registration Category:** AMFI-registered Mutual Fund Distributor
- **Mutual Fund investments are subject to market risks, read all scheme related documents carefully.**
- Past performance is not indicative of future returns. Calculations and projections provided by the calculators and Wealth Projection Studio are strictly hypothetical mathematical illustrations for educational purposes only.
