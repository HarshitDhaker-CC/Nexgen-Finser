# Nexgen Finser — Backend Hardening Report

**Date:** 2026-12-12  
**Scope:** Eliminated browser `localStorage` lead synchronization, hardened production storage configuration against silent fallback, cleaned up `/admin`, protected CSV exports against formula injection, and verified database/security posture.

---

## 1. Root Cause of the `localStorage` Synchronization Issue

Previously, the admin dashboard (`src/app/admin/page.tsx`) and public enquiry forms (`src/components/home/LeadFormCard.tsx`, `src/app/contact/page.tsx`) used `src/lib/storage.ts` (`nexgen_leads` in `window.localStorage`):
1. `Dashboard.loadLeads()` fetched `/api/leads` and **merged** `getLeads()` from `window.localStorage`, causing stale or browser-local records (including seeded sample leads) to appear alongside database records.
2. On `/api/leads` errors or offline states, `Dashboard` fell back to `localStorage` for reads, updates, and deletes, and public forms wrote client PII into `localStorage`.
3. The admin footer explicitly displayed: *"Leads are synced from server storage + this browser's localStorage. Export CSV regularly as a backup."*

---

## 2. Existing vs. Updated Storage Architecture

| Layer | Before Hardening | After Hardening |
| :--- | :--- | :--- |
| **Public Forms (`LeadFormCard.tsx`, `contact/page.tsx`)** | `POST /api/leads` with `localStorage` PII backup on error | `POST /api/leads` only; no client PII saved in `localStorage` on error. |
| **Admin Dashboard (`admin/page.tsx`)** | Merged `/api/leads` + `localStorage`; fell back to `localStorage`; included `Add Sample Leads` | Reads/updates/deletes strictly via `/api/leads` (Supabase); purges legacy `nexgen_leads` `localStorage` on load & logout; sample seeding removed. |
| **CSV Export (`src/lib/storage.ts`)** | Quoted fields only | Hardened `escapeCsvField()` against spreadsheet formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`). |
| **Server Storage (`src/lib/serverStorage.ts`)** | Silently fell back to KV or `data/*.json` even in production if Supabase wasn't configured | Production (`NODE_ENV === 'production'` or `VERCEL === '1'`) **requires** both `SUPABASE_URL` and `SUPABASE_SECRET_KEY`; fails securely with config error instead of falling back. Dev/test fallback preserved for local `NODE_ENV !== 'production'`. |
| **UI Preferences (`ComplianceBanner.tsx`)** | `sessionStorage` (`compliance-banner-dismissed`) | **Preserved** (non-PII UI state). |

---

## 3. Historical Data Findings & Safe Migration Strategy

- **`data/leads.json`:** Exists locally with **3 historical records** (untouched, not modified or deleted).
- **`data/newsletter.json`:** Exists locally with **16 historical records** (untouched, not modified or deleted).
- **Recommended Safe Migration Strategy (Manual / One-Time Script):**
  1. Export or read `data/leads.json` and `data/newsletter.json` locally in a one-off Node script using `SUPABASE_URL` + `SUPABASE_SECRET_KEY`.
  2. For `leads`: upsert by `id` (`on_conflict=id`, `Prefer: resolution=ignore-duplicates`) preserving original `id`, `status`, `created_at`, and `updated_at`.
  3. For `newsletter_subscribers`: normalize `email` to `lower(trim(email))`, deduplicate in memory, and upsert (`on_conflict=email`, `Prefer: resolution=ignore-duplicates`).
  4. Verify row counts in Supabase Table Editor before archiving or removing local `data/*.json`. *(Importing directly into Supabase does not trigger Resend emails.)*

---

## 4. Security Verification & Database Permissions

Based on `supabase/migrations/202612080001_create_submission_tables.sql` and live PostgREST checks:

| Role | `public.leads` | `public.newsletter_subscribers` | Assessment |
| :--- | :--- | :--- | :--- |
| `PUBLIC` | Revoked | Revoked | **Secure** |
| `anon` | Revoked + RLS enabled (no policies) | Revoked + RLS enabled (no policies) | **Secure** — Publishable key cannot read/write/delete records. *(Publishable key is not in `.env.local` and was not tested live.)* |
| `authenticated` | Revoked + RLS enabled (no policies) | Revoked + RLS enabled (no policies) | **Secure** — No direct client access until future Client Portal RLS policies are added. |
| `service_role` | `SELECT, INSERT, UPDATE, DELETE` | `SELECT, INSERT` | **Appropriate** for current admin CRUD on `leads` and append-only `newsletter_subscribers`. |

- **Recommended Future `service_role` Review:** Maintain strict `service_role` access for the single-administrator backend APIs and public intake; keep any future Client Portal authentication, routes, and RLS policies completely separate.

---

## 5. Migration History Reconciliation

- `202612080001_create_submission_tables.sql` was executed manually via Supabase SQL Editor, so the tables and RLS are active, but `supabase_migrations.schema_migrations` does not record it automatically.
- **Before future Supabase CLI deployments (`supabase db push`):** Run `supabase migration repair --status applied 202612080001` (do not re-run the SQL file).

---

## 6. Files Modified

- [src/lib/serverStorage.ts](file:///d:/Nexgen/src/lib/serverStorage.ts) — Enforced production guard preventing silent JSON/KV fallback when Supabase is unconfigured.
- [src/lib/storage.ts](file:///d:/Nexgen/src/lib/storage.ts) — Added CSV formula-injection sanitization in `escapeCsvField()` and `clearLegacyLocalLeads()`.
- [src/components/home/LeadFormCard.tsx](file:///d:/Nexgen/src/components/home/LeadFormCard.tsx) — Removed `localStorage` PII backup on network error.
- [src/app/contact/page.tsx](file:///d:/Nexgen/src/app/contact/page.tsx) — Removed `localStorage` PII backup on network error.
- [src/app/admin/page.tsx](file:///d:/Nexgen/src/app/admin/page.tsx) — Removed `localStorage` merging/fallback, removed `Add Sample Leads`, updated footer note, added error handling & `localStorage` purge on load/logout.
- [src/lib/__tests__/serverStorage.test.ts](file:///d:/Nexgen/src/lib/__tests__/serverStorage.test.ts) — Added unit test verifying production config guard and partial Supabase config rejection.

---

## 7. Tests Performed & Actual Results

- **`npm test` (`vitest run`):** **4 test files, 29 tests passed** (including new production config guard test).
- **`npm run lint` (`eslint src`):** **Passed (exit code 0)**.
- **`npm run build` (`next build`):** **Passed (exit code 0)** — TypeScript check passed, 21 static pages generated.
- **Live Production Server Integration (`npx next start -p 3098` against Supabase):**
  - Unauthenticated `GET /api/admin/verify` and `GET/PATCH/DELETE /api/leads`: **HTTP 401**.
  - Valid submissions (`callback`, `portfolio_review`, `health_check`): **HTTP 200** (`lead_ad0d5eef-e38d-4e1c-9ac1-7a33414fe73e`, `lead_14bcab60-1371-4743-a1dc-3163a6f56634`, `lead_7854a800-e1a1-4391-aae1-32d3edc99c8a`), invalid/oversized rejected with **HTTP 400**.
  - Admin login, `GET /api/leads`, `PATCH /api/leads` (`qualified`), `DELETE /api/leads` cleanup, and `POST /api/admin/logout`: **All PASSED**.
  - Newsletter valid/duplicate/invalid/429 rate-limit: **All PASSED** (test email `qa_test_1797079724599@example.com` remains in `public.newsletter_subscribers` as no `DELETE` API exists).
  - `data/leads.json` remained untouched (3 historical records, 0 test records).

---

## 8. Remaining Security Concerns & Manual Actions

- **Remaining Concerns:** In-memory `Map` rate limiters reset on serverless cold starts; development `ADMIN_PASSWORD` auth lacks 2FA, session revocation, account recovery, and activity logs; public forms lack CAPTCHA/Turnstile; negative `anon`/publishable-key test was not run live without the publishable key in `.env.local`.
- **Manual Actions Required:**
  1. Decide whether to import the **3** records in `data/leads.json` and **16** records in `data/newsletter.json` into Supabase.
  2. Optionally remove the 2 QA test emails (`qa_test_1797078994960@example.com`, `qa_test_1797079724599@example.com`) from `public.newsletter_subscribers` in Supabase Table Editor.
  3. Verify `/admin` visually in your browser (now showing database-only leads without sample seeding or `localStorage` sync).
