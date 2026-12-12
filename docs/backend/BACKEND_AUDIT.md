# Nexgen Finser — Backend Technical Audit

**Audit Date:** 2026-12-12  
**Scope:** Read-only architectural, security, database, and readiness audit of the existing Next.js App Router backend (`src/app/api/`, `src/app/admin/`, `src/lib/`, `supabase/migrations/`, configuration, and tests).  
**Constraint:** No secrets, environment variable values, or private client records are exposed in this document.

---

## 1. Current Backend Architecture

Nexgen Finser currently runs as a **Next.js 16.2.7 (App Router, React 19, TypeScript)** application using Node.js Route Handlers (`export const runtime = 'nodejs'`).

- **Validation:** `zod` (`^4.4.3`) is used in API routes for request body validation.
- **Storage Abstraction (`src/lib/serverStorage.ts`):** Implements a 3-tier priority cascade:
  1. **Supabase PostgREST** (`src/lib/supabaseStorage.ts`) via direct `fetch` calls (no `@supabase/supabase-js` package installed yet).
  2. **Upstash / Vercel KV REST API** (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) via direct `fetch` calls.
  3. **Local JSON Filesystem** (`data/leads.json`, `data/newsletter.json`) for local development.
- **Email Notifications (`src/lib/leadEmail.ts`):** Direct `fetch` integration with Resend (`https://api.resend.com/emails`) using idempotency keys (`lead/${lead.id}/${kind}`).
- **Client Fallback (`src/lib/storage.ts`):** Browser `localStorage` (`nexgen_leads`) used as an offline/error backup on public forms and merged into the Admin UI.
- **Middleware / Proxy:** None (`src/middleware.ts` and `src/proxy.ts` do not exist). Security headers are configured statically in `next.config.ts`.

### Target Stack Compatibility Assessment
| Planned Technology | Current Status in Repo | Compatibility Notes |
| :--- | :--- | :--- |
| **Next.js App Router + TypeScript** | Installed (`next@16.2.7`, `react@19.2.4`, `typescript@^5`) | Fully compatible; Route Handlers already use `runtime = 'nodejs'`. |
| **Zod** | Installed (`zod@^4.4.3`) | Already in use in `/api/leads` and `/api/newsletter`. |
| **Vitest** | Installed (`vitest@^5.0.5`) | Already configured and passing (`npm test`). |
| **Supabase PostgreSQL / Auth / Storage** | Raw REST integration only (`supabaseStorage.ts`) + 1 SQL migration | Compatible. Installing `@supabase/supabase-js` and `@supabase/ssr` is recommended for Auth, Storage signed URLs, and typed queries. |
| **Resend** | Direct `fetch` integration (`leadEmail.ts`) | Compatible. Can keep lightweight `fetch` or adopt `resend` SDK if templates/attachments are needed. |
| **Vercel Deployment** | Compatible (`next.config.ts` ready) | **Blocker if unconfigured:** Local JSON fallback fails on Vercel's ephemeral/read-only FS, and in-memory `Map` rate limiters do not persist across serverless instances. |

---

## 2. Existing API Inventory

| Endpoint | Method | Auth | Purpose | Validation & Rate Limit | Frontend Callers |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/leads` | `POST` | Public | Create a new lead (`callback`, `portfolio_review`, `health_check`) & trigger Resend emails | Zod schema; in-memory 5 req/min per IP | `src/components/home/LeadFormCard.tsx`, `src/app/contact/page.tsx` |
| `/api/leads` | `GET` | Admin Cookie | Retrieve all leads (`Cache-Control: no-store`) | `requireAdminAuth()` | `src/app/admin/page.tsx` |
| `/api/leads` | `PATCH` | Admin Cookie | Update lead `status` (`new`, `contacted`, `qualified`, `converted`) | `requireAdminAuth()`; Zod schema | `src/app/admin/page.tsx` |
| `/api/leads` | `DELETE` | Admin Cookie | Permanently delete a lead by `id` | `requireAdminAuth()`; Zod schema | `src/app/admin/page.tsx` |
| `/api/newsletter` | `POST` | Public | Subscribe/deduplicate newsletter email & optional name | Zod schema; in-memory 5 req/min per IP | `src/components/blog/NewsletterSection.tsx`, `src/app/blog/page.tsx` |
| `/api/admin/verify` | `GET` | Cookie check | Verify `nexgen_admin_session` cookie validity | `verifyToken()` | `src/app/admin/page.tsx` |
| `/api/admin/verify` | `POST` | Public | Authenticate admin via `ADMIN_PASSWORD`, set HttpOnly cookie | Timing-safe compare; in-memory 10 req/15m per IP | `src/app/admin/page.tsx` |
| `/api/admin/logout` | `POST` | Public | Expire `nexgen_admin_session` cookie (`maxAge: 0`) | Clears cookie | `src/app/admin/page.tsx` |

---

## 3. Feature Classification Matrix

| Feature / Component | Classification | Notes |
| :--- | :--- | :--- |
| Lead Submission API (`POST /api/leads`) | **Implemented & tested (unit)** | Validated with Zod; storage tested via `serverStorage.test.ts` (HTTP route handler itself has no integration test). |
| Admin Lead CRUD (`GET/PATCH/DELETE /api/leads`) | **Implemented & tested (unit)** | Protected by `requireAdminAuth()`; storage operations tested in `serverStorage.test.ts`. |
| Newsletter Subscription (`POST /api/newsletter`) | **Implemented & tested (unit)** | Deduplication tested in `serverStorage.test.ts`. |
| Newsletter Admin Management (List/Export/Unsubscribe) | **Missing** | No API route or admin UI exists to view or manage subscribers. |
| Supabase Storage Adapter (`supabaseStorage.ts`) | **Implemented but not verified** | Built against PostgREST; requires live `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and applied migration to verify end-to-end. |
| Supabase Migration (`202612080001_create_submission_tables.sql`) | **Implemented, requires external config** | Defines `leads` and `newsletter_subscribers` with RLS; must be applied in Supabase SQL Editor / CLI. |
| KV (Upstash/Vercel KV) Fallback | **Partially implemented / Legacy** | Uses non-atomic `kvGet`/`kvSet` array overwrites; superseded by Supabase when configured. |
| Local JSON Fallback (`data/*.json`) | **Mock / Temporary (Dev-only)** | Not safe for concurrent writes or Vercel serverless production. |
| Client `localStorage` Lead Backup (`src/lib/storage.ts`) | **Mock / Temporary** | Stores PII in browser `localStorage` on network failure; also powers sample data seeding in `/admin`. |
| Resend Email Notifications (`src/lib/leadEmail.ts`) | **Implemented but not verified** | Sends business & visitor emails with idempotency keys; silently no-ops if `RESEND_API_KEY` & `RESEND_FROM_EMAIL` are unset. |
| Admin Authentication (`/api/admin/verify`, `adminAuth.ts`) | **Partially implemented (Single-admin password)** | Uses `ADMIN_PASSWORD` + HMAC cookie. Lacks 2FA, session revocation, account recovery, and activity logs required before production. |
| Admin Dashboard (`src/app/admin/page.tsx`) | **Partially implemented** | Supports lead filtering, status updates, deletion, sample seeding, and CSV export. No CRM notes, assignments, client records, or newsletter view. |
| Rate Limiting & Anti-Spam | **Partially implemented** | In-memory `Map` per IP only; no distributed store (Redis/Upstash) and no CAPTCHA/honeypot. |
| Client Management, Portfolio Reviews, CAS Processing, Report Generation, Client Portal | **Missing** | Planned for upcoming backend phases. |

---

## 4. Current Database Schema

Defined in `supabase/migrations/202612080001_create_submission_tables.sql`:

1. **`public.leads`**
   - `id` (`text primary key`)
   - `type` (`text not null`, check in `'callback'`, `'portfolio_review'`, `'health_check'`)
   - `name` (`text not null`, length 1–100)
   - `phone` (`text not null`, length 10–15)
   - `email` (`text`, length <= 254)
   - `message` (`text`, length <= 1000)
   - `status` (`text not null default 'new'`, check in `'new'`, `'contacted'`, `'qualified'`, `'converted'`)
   - `created_at` (`timestamptz not null default now()`)
   - `updated_at` (`timestamptz`)
   - **Index:** `leads_created_at_id_idx` on `(created_at desc, id desc)`
   - **RLS:** Enabled; `public`, `anon`, `authenticated` revoked; `service_role` granted `select, insert, update, delete`.

2. **`public.newsletter_subscribers`**
   - `email` (`text primary key`, length 3–254, `email = lower(trim(email))`)
   - `name` (`text`, length <= 100)
   - `subscribed_at` (`timestamptz not null default now()`)
   - **Index:** `newsletter_subscribers_subscribed_at_email_idx` on `(subscribed_at desc, email)`
   - **RLS:** Enabled; `public`, `anon`, `authenticated` revoked; `service_role` granted `select, insert`.

**Schema Gaps for Planned Platform:** No tables exist yet for `clients`, `appointments`, `tasks`, `lead_notes` / `activities`, `portfolio_reviews`, `cas_documents`, `generated_reports`, or `activity_logs`. (Employee/RBAC tables are intentionally out of scope for this single-administrator platform.)

---

## 5. Authentication Architecture

- **Mechanism:** Single shared password (`ADMIN_PASSWORD`) verified via `crypto.timingSafeEqual` in `POST /api/admin/verify`.
- **Session Token:** Stateless HMAC-SHA256 token (`base64url(timestamp).base64url(hmac)`) signed using `ADMIN_PASSWORD` as the HMAC secret, stored in an `HttpOnly`, `SameSite=Strict`, `Secure` (in production) cookie named `nexgen_admin_session` with an 8-hour TTL.
- **Server Guard:** `requireAdminAuth()` in `src/lib/adminAuth.ts` validates the cookie on `GET/PATCH/DELETE /api/leads`.
- **Client State:** `src/app/admin/page.tsx` calls `GET /api/admin/verify` on mount and also writes a `sessionStorage` key (`nexgen_admin_auth`), though server authorization relies on the HttpOnly cookie.
- **Code Duplication:** `verifyToken()` in `src/app/api/admin/verify/route.ts` and `verifyAdminToken()` in `src/lib/adminAuth.ts` duplicate the exact same HMAC verification logic.

---

## 6. Environment Configuration Checklist (Variable Names Only)

| Variable Name | Required For | Status / Notes |
| :--- | :--- | :--- |
| `ADMIN_PASSWORD` | Admin login & HMAC session signing | Required for `/admin` and `/api/leads` admin endpoints. |
| `SUPABASE_URL` | Primary PostgreSQL & future Auth/Storage | Must be paired with `SUPABASE_SECRET_KEY`. |
| `SUPABASE_SECRET_KEY` | Server-side Supabase REST (`service_role` / `sb_secret_`) | Server-only; never expose to browser. |
| `RESEND_API_KEY` | Transactional lead notification & confirmation emails | Optional; emails are skipped if both Resend vars are unset. |
| `RESEND_FROM_EMAIL` | Verified sender address in Resend | Must match a verified Resend domain. |
| `LEAD_NOTIFICATION_EMAIL` | Business inbox for lead alerts | Optional; defaults to `BUSINESS_EMAIL` (`constants.ts`). |
| `KV_REST_API_URL` | Legacy Upstash / Vercel KV fallback | Optional; not needed once Supabase is active. |
| `KV_REST_API_TOKEN` | Legacy Upstash / Vercel KV fallback | Optional; not needed once Supabase is active. |

*(Future additions for planned architecture: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` for Supabase Auth / Client Portal, and distributed rate-limit credentials if Upstash is retained for rate limiting.)*

---

## 7. Security Findings Categorized by Severity

### High Severity
1. **In-Memory Rate Limiting Fails in Serverless Production:** `attempts`, `postRateMap`, and `rateMap` use process-local `Map` instances (`verify/route.ts`, `leads/route.ts`, `newsletter/route.ts`). On Vercel, cold starts and concurrent serverless instances reset/bypass limits, exposing `/api/admin/verify` to brute-force and public forms to spam. Additionally, `x-forwarded-for` is read without trusted proxy validation.
2. **Development Admin Auth Lacks 2FA, Revocation & Activity Logs:** Using `ADMIN_PASSWORD` alone (which also doubles as the HMAC token-signing secret) without 2FA, server-side session revocation, account recovery, and administrative activity logs is insufficient for handling financial/CAS PII in production.
3. **Duplicated Token Verification Logic:** `verifyToken` (`verify/route.ts`) and `verifyAdminToken` (`adminAuth.ts`) duplicate cryptographic verification code, increasing risk of security drift.

### Medium Severity
4. **Client-Side PII Stored in `localStorage`:** `LeadFormCard.tsx` and `contact/page.tsx` persist submitted lead PII (name, phone, email, message) into browser `localStorage` on network error, and `admin/page.tsx` merges `localStorage` leads into the dashboard. On shared devices, this leaves unencrypted client PII in the browser.
5. **Partial Supabase Configuration Check:** `hasSupabaseConfiguration()` (`supabaseStorage.ts:24`) uses `||` instead of `&&` (`SUPABASE_URL || SUPABASE_SECRET_KEY`). If only one is set, all lead/newsletter requests fail with HTTP 503 instead of failing cleanly or falling back.
6. **Non-Atomic Read-Modify-Write in KV & JSON Fallbacks:** `serverStorage.ts` reads the entire array, mutates it in memory, and writes it back. Concurrent requests can silently drop leads or subscribers.
7. **CSV Formula Injection Risk:** `exportLeadsCSV()` in `src/lib/storage.ts` escapes double quotes (`""`) but does not sanitize leading formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`) in user-supplied `name`/`message` fields.
8. **No Bot/CSRF Protection on Public Endpoints:** `POST /api/leads` and `POST /api/newsletter` lack CAPTCHA/Turnstile or honeypot protection.
9. **Missing `Content-Security-Policy` Header:** `next.config.ts` sets HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`, but lacks a `Content-Security-Policy`.

### Low Severity
10. **No Row-Existence Check on `deleteLead` in Supabase:** `supabaseStorage.deleteLead()` issues a `DELETE` without `Prefer: return=representation`, so deleting a non-existent ID still returns `{ success: true }`.
11. **No Unsubscribe / Subscriber Management Endpoint:** `newsletter_subscribers` lacks `DELETE` / unsubscribe handling and admin read access.
12. **Plaintext PII in Notification Emails:** `leadEmail.ts` emails client phone/email/name directly; acceptable for initial enquiries, but future CAS/portfolio workflows must **never** email sensitive financial documents or PAN/folio details as plaintext—use authenticated portal links instead.

---

## 8. Existing Automated Tests & Baseline Verification

Executed on current working tree (`2026-12-12`):
- **`npm test` (`vitest run`):** **4 test files, 28 tests passed** (`calculatorFormulas.test.ts`: 7, `socialLinks.test.ts`: 3, `calculations.test.ts`: 14, `serverStorage.test.ts`: 4).
  - *Coverage Gap:* Zero tests exist for `/api/leads`, `/api/newsletter`, `/api/admin/verify`, `/api/admin/logout`, `adminAuth.ts`, `supabaseStorage.ts`, or `leadEmail.ts`.
- **`npm run lint` (`eslint src`):** **Passed (exit code 0)**.

---

## 9. Migration & Cleanup Requirements

1. **Apply Existing Migration:** Run `supabase/migrations/202612080001_create_submission_tables.sql` in the target Supabase project if not yet applied.
2. **Historical Data Backfill:** Per `README.md`, any existing records in `data/leads.json`, `data/newsletter.json`, or Upstash KV must be migrated to `public.leads` and `public.newsletter_subscribers` (preserving IDs, statuses, and timestamps) before disabling fallback storage.
3. **Remove Client `localStorage` PII Backup & Sample Seeding in Production:** Replace browser `localStorage` lead persistence with proper server retry UX and disable `SAMPLE_LEADS` seeding in production builds.
4. **Consolidate Auth Helper:** Remove duplicate `verifyToken` from `verify/route.ts` and import `verifyAdminToken` from `src/lib/adminAuth.ts` (until replaced by Supabase Auth).

---

## 10. Recommended Backend Development Sequence

1. **Phase 1 — Foundation & Hardening:**
   - Install `@supabase/supabase-js` and `@supabase/ssr`.
   - Fix `hasSupabaseConfiguration()` (`&&` check) and add distributed rate limiting (e.g., Upstash Ratelimit or Supabase-backed throttle) + bot protection on public forms.
   - Add integration tests for `/api/leads`, `/api/newsletter`, and auth helpers.
2. **Phase 2 — Two-Role Administration Auth & Security:**
   - Authorize two fixed roles (`super_admin` via `SUPER_ADMIN_USER_ID` and `business_admin` via `BUSINESS_ADMIN_USER_ID`) using Supabase Auth + independent TOTP MFA (`aal2`) + `activity_logs` (public admin registration disabled).
   - Keep any future Client Portal authentication, routes, and RLS policies completely separate from the Admin Portal.
3. **Phase 3 — CRM & Lead Lifecycle:**
   - Extend `leads` with `notes` (`lead_activities` table), `source`, and tasks/follow-ups for the business administrator (no employee assignment or multi-user RBAC).
   - Harden CSV export against formula injection.
4. **Phase 4 — Client Management & Private Storage:**
   - Add `clients` table (linked to converted leads and future portal users) with strict RLS.
   - Configure private Supabase Storage buckets for CAS PDFs and generated reports using short-lived signed URLs.
5. **Phase 5 — CAS Processing, Portfolio Reviews & Report Generation:**
   - Build server-side CAS parsing/validation pipeline, `portfolio_reviews` workflow, PDF/report generation, and Resend status notifications (without attaching sensitive PII).
6. **Phase 6 — Client Portal:**
   - Enable authenticated client login to view holdings summaries, review statuses, and download reports securely.

---

## 11. Manual Configuration Required from Project Owner

1. **Supabase Project Setup:** Create/confirm the Supabase project, apply `202612080001_create_submission_tables.sql`, and configure `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local` and Vercel.
2. **Resend Domain Verification:** Verify the sending domain in Resend and configure `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `LEAD_NOTIFICATION_EMAIL`.
3. **Vercel Environment Variables:** Ensure `ADMIN_PASSWORD` (high-entropy, >= 16 chars) and all Supabase/Resend keys are set in Vercel Project Settings before deployment.
4. **Historical Data Decision:** Confirm whether any existing local `data/leads.json` or `data/newsletter.json` records should be imported into Supabase.
