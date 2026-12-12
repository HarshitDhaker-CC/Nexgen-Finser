# Nexgen Finser — Local Backend Integration Test Report

**Test Date:** 2026-12-12  
**Target Environment:** Local Next.js 16.2.7 (`next dev`) connected to live `NexgenFinser` Supabase project  
**Scope:** End-to-end verification of Supabase database integration, lead submission flows, newsletter subscription, admin authentication/CRUD, persistence across server restarts, security controls, and email configuration.

---

## 1. Database Connection & Schema Verification

- **PostgREST OpenAPI (`GET /rest/v1/`):** **HTTP 200 OK**
- **Exposed Tables Verified:**
  - `public.leads`: `id, type, name, phone, email, message, status, created_at, updated_at` (`HEAD` HTTP 200)
  - `public.newsletter_subscribers`: `email, name, subscribed_at` (`HEAD` HTTP 200)
- **Column & Model Compatibility:** Application types (`LeadEntry`, `NewsletterEntry` in `src/lib/serverStorage.ts`) map cleanly to Snake Case columns in `src/lib/supabaseStorage.ts`.
- **No Silent Fallback:** Verified that `data/leads.json` does not contain any test lead IDs submitted during testing—all writes routed directly to Supabase.
- **Migration History Note:** Because `202612080001_create_submission_tables.sql` was applied manually via Supabase SQL Editor, it is active in the database but will not appear in `supabase_migrations.schema_migrations` if you later adopt Supabase CLI (`supabase db push`) unless baselined/reconciled via `supabase migration repair`.

---

## 2. Lead Submission Test Results

Tested `POST /api/leads` across all three enquiry types (`callback`, `portfolio_review`, `health_check`) using clearly identifiable `QA_TEST_` records:

| Test Case | Endpoint | Expected | Actual Result |
| :--- | :--- | :--- | :--- |
| Callback submission (`QA_TEST_callback_...`) | `POST /api/leads` | HTTP 200 + `id` | **PASS** (HTTP 200, `lead_fde71c20-eb4b-4ac9-ac67-7416e45b4f85`) |
| Portfolio Review submission (`QA_TEST_portfolio_review_...`) | `POST /api/leads` | HTTP 200 + `id` | **PASS** (HTTP 200, `lead_c7f69891-a8f9-4de9-af3b-8287bba79040`) |
| Health Check submission (`QA_TEST_health_check_...`) | `POST /api/leads` | HTTP 200 + `id` | **PASS** (HTTP 200, `lead_1a136fc6-1a98-4580-908e-bffc675bf4b3`) |
| Invalid short phone (`"123"`) | `POST /api/leads` | HTTP 400 | **PASS** (HTTP 400) |
| Oversized message (`1005` chars > 1000 max) | `POST /api/leads` | HTTP 400 | **PASS** (HTTP 400) |

---

## 3. Newsletter Subscription Test Results

| Test Case | Endpoint | Expected | Actual Result |
| :--- | :--- | :--- | :--- |
| Invalid email (`"not-an-email"`) | `POST /api/newsletter` | HTTP 400 | **PASS** (HTTP 400) |
| Valid subscription (`qa_test_1797078994960@example.com`) | `POST /api/newsletter` | HTTP 200 | **PASS** (HTTP 200, persisted in Supabase) |
| Duplicate uppercase email (`QA_TEST_1797078994960@EXAMPLE.COM`) | `POST /api/newsletter` | HTTP 200 (idempotent) | **PASS** (HTTP 200, normalized lowercase, 1 row total) |
| Rate limit (>5 req/min per IP) | `POST /api/newsletter` | HTTP 429 | **PASS** (HTTP 429 triggered) |

---

## 4. Admin Authentication & Persistence Test Results

| Test Case | Endpoint | Expected | Actual Result |
| :--- | :--- | :--- | :--- |
| Unauthenticated session check | `GET /api/admin/verify` | HTTP 401 | **PASS** |
| Unauthenticated lead read/update/delete | `GET/PATCH/DELETE /api/leads` | HTTP 401 | **PASS** (all 3 returned 401) |
| Wrong admin password | `POST /api/admin/verify` | HTTP 401 | **PASS** |
| Valid admin login | `POST /api/admin/verify` | HTTP 200 + `HttpOnly` cookie | **PASS** (`nexgen_admin_session` issued) |
| Read newly submitted leads | `GET /api/leads` | HTTP 200 + all 3 test IDs | **PASS** |
| Update lead status (`qualified`) | `PATCH /api/leads` | HTTP 200 + persisted | **PASS** |
| **Server Restart Persistence** | Stop & restart `next dev`, re-auth, `GET /api/leads` | All 3 leads & `'qualified'` status intact | **PASS** |
| Delete test leads | `DELETE /api/leads` | HTTP 200 + removed from Supabase | **PASS** (`public.leads` back to 0 rows) |
| Admin logout | `POST /api/admin/logout` | HTTP 200 + cookie expired (`Max-Age=0`) | **PASS** |

---

## 5. Security & Bundle Exposure Findings

- **Client Bundle Secret Scan (`.next/static/`):** **0 matches** for `sb_secret_` or `SUPABASE_SECRET_KEY`.
- **Direct Public Database Access:** Publishable key was not added to `.env.local` and was not tested directly; however, `202612080001_create_submission_tables.sql` revokes all privileges from `public`, `anon`, and `authenticated` and enables RLS on both tables.
- **XSS Handling:** Test payload containing `<script>alert(1)</script>` was stored as plain text; React JSX auto-escapes rendered output in `/admin`.
- **Remaining Security Gaps (from earlier audit, out of scope for minimal fix):**
  1. In-memory `Map` rate limiting resets on serverless cold starts / multi-instance deployments.
  2. Single-admin `ADMIN_PASSWORD` auth lacks 2FA, server-side session revocation, account recovery, and activity logs for production.
  3. Client `localStorage` fallback in `src/lib/storage.ts` still stores lead PII on network error; `exportLeadsCSV` still lacks formula-injection sanitization.
  4. Public forms lack CAPTCHA / Turnstile bot protection.

---

## 6. Email Integration Status (Resend)

- `RESEND_API_KEY`: **not_set**
- `RESEND_FROM_EMAIL`: **not_set**
- `LEAD_NOTIFICATION_EMAIL`: **not_set**
- **Behavior Verified:** `sendLeadEmails()` in `src/lib/leadEmail.ts` safely returned early without sending real emails and without causing valid `POST /api/leads` submissions to fail.

---

## 7. Bugs Identified & Fixed

- **Bug Fixed in `src/lib/supabaseStorage.ts` (`hasSupabaseConfiguration()`):**
  - *Issue:* Used `Boolean(process.env.SUPABASE_URL || process.env.SUPABASE_SECRET_KEY)`. If only one of the two variables was configured, `hasSupabaseConfiguration()` returned `true` and caused all lead/newsletter requests to fail with HTTP 503 instead of checking that both are present.
  - *Fix:* Changed `||` to `&&` (`Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY)`).
- **Files Modified:** `src/lib/supabaseStorage.ts` (1 line).

---

## 8. Automated Tests, Lint & Build Results

Executed after the final edit to `src/lib/supabaseStorage.ts`:
- `npm test` (`vitest run`): **4 test files, 28 tests passed** (`calculations.test.ts`: 14, `calculatorFormulas.test.ts`: 7, `socialLinks.test.ts`: 3, `serverStorage.test.ts`: 4).
- `npm run lint` (`eslint src`): **Passed (exit code 0)**.
- `npm run build` (`next build`): **Passed (exit code 0)** — TypeScript check passed, all 21 static pages generated.

---

## 9. Test Record Identifiers for Safe Cleanup

- **`public.leads`:** All 3 test leads (`lead_fde71c20-eb4b-4ac9-ac67-7416e45b4f85`, `lead_c7f69891-a8f9-4de9-af3b-8287bba79040`, `lead_1a136fc6-1a98-4580-908e-bffc675bf4b3`) were deleted via `DELETE /api/leads`. Current row count: **0**.
- **`public.newsletter_subscribers`:** 1 test record remains (no `DELETE` endpoint exists yet):
  - `email`: `qa_test_1797078994960@example.com`

---

## 10. Remaining Blockers & Manual Actions Required

1. **Optional Cleanup:** Delete `qa_test_1797078994960@example.com` from `public.newsletter_subscribers` in Supabase Table Editor.
2. **Browser UI Verification:** Chrome remote debugging (`DevToolsActivePort`) was not active in this environment; manually verify `/admin` login, status dropdown, and `/contact` form submission in your browser.
3. **Resend Setup (When Ready for Live Emails):** Verify your sending domain in Resend and add `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `LEAD_NOTIFICATION_EMAIL` to `.env.local` and Vercel.
4. **Supabase CLI History Reconciliation (Optional):** If you adopt `supabase db push` in future phases, run `supabase migration repair --status applied 202612080001` so CLI history matches the manually applied migration.
