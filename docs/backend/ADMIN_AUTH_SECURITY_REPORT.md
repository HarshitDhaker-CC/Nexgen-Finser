# Nexgen Finser — Phase 8: Two-Role Administration & Security Report

**Date:** 2026-12-12  
**Architecture:** Two Fixed Administrative Roles (`super_admin` for Developer, `business_admin` for Website Owner)  
**Email Delivery Status:** Resend automated email delivery remains intentionally disabled.

---

## 1. Architecture Overview

Nexgen Finser operates with exactly **two** authorized administrative accounts (no employee management, no dynamic RBAC, no public admin registration):

1. **`super_admin` (Developer & Technical Administrator):** Complete access to all business modules plus `/admin/system`, `/admin/activity`, `/api/admin/system`, and `GET /api/admin/activity`.
2. **`business_admin` (Website Owner & Business Administrator):** Intuitive, non-technical access to all business operations (`/admin`, `/admin/leads`, `/admin/pipeline`, `/admin/newsletter`, `/admin/settings`) without access to technical infrastructure diagnostics or raw system logs.

---

## 2. Server-Side Authentication & Authorization

- **Immutable Role Resolution (`src/lib/supabaseAuth.ts`):**
  - `isSupabaseAuthConfigured()` requires `NEXT_PUBLIC_SUPABASE_URL` (or `SUPABASE_URL`), `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPER_ADMIN_USER_ID`, and `BUSINESS_ADMIN_USER_ID`, and rejects configuration if both IDs are identical.
  - `resolveAdminRole(userId)` maps the verified Supabase Auth `user.id` strictly on the server to `'super_admin'`, `'business_admin'`, or `null`. Client headers, request bodies, `localStorage`, editable metadata, and email strings are never trusted for role resolution.
- **Centralized Guards (`src/lib/adminAuth.ts`):**
  - `requireAdmin()`: Allows `'super_admin'` or `'business_admin'`; enforces `aal2` TOTP verification once MFA is enrolled.
  - `requireSuperAdmin()`: Allows `'super_admin'` only; rejects `'business_admin'` with **HTTP 403 Forbidden**.
- **Controlled Migration Safety:**
  - Legacy `ADMIN_PASSWORD` fallback (`isLegacyAuthAllowed()`) is strictly prohibited in `NODE_ENV === 'production'` or `VERCEL === '1'`, and automatically disabled once both Supabase user IDs are configured.
- **TOTP Multi-Factor Authentication (`/api/admin/mfa`):**
  - Both accounts maintain independent sessions and enroll TOTP MFA independently in `/admin/settings`.
  - Factor removal (`unenroll`) strictly requires `aal2`.
- **Activity Logging (`supabase/migrations/202612120002_create_activity_logs.sql`, `src/lib/activityLog.ts`):**
  - Records `actor_id`, `actor_role` (`super_admin` | `business_admin` | `unknown`), `event_type`, `target_type`, `target_id`, `ip_address`, and sanitized `metadata`.
  - Technical log viewer (`/admin/activity` and `GET /api/admin/activity`) is restricted to `super_admin`.

---

## 3. Files Created & Modified

- **Created:** `src/app/api/admin/system/route.ts`, `src/app/admin/system/page.tsx`, `src/lib/supabaseAuth.ts`, `src/lib/activityLog.ts`, `src/proxy.ts`, `src/app/api/admin/mfa/route.ts`, `src/app/api/admin/activity/route.ts`, `src/app/admin/activity/page.tsx`, `supabase/migrations/202612120002_create_activity_logs.sql`
- **Modified:** `src/lib/adminAuth.ts`, `src/app/api/admin/verify/route.ts`, `src/app/api/admin/logout/route.ts`, `src/app/api/admin/settings/route.ts`, `src/app/api/leads/route.ts`, `src/app/api/newsletter/route.ts`, `src/components/admin/AdminShell.tsx`, `src/app/admin/settings/page.tsx`, `src/app/admin/activity/page.tsx`, `src/app/admin/page.tsx`, `src/app/admin/leads/page.tsx`, `src/app/admin/pipeline/page.tsx`, `src/app/admin/newsletter/page.tsx`, `.env.example`, `.env.local`, `src/lib/__tests__/adminAuth.test.ts`

---

## 4. Environment Variables Required

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPER_ADMIN_USER_ID` (server-side only — Developer UUID)
- `BUSINESS_ADMIN_USER_ID` (server-side only — Business Owner UUID)
- `SUPABASE_URL` & `SUPABASE_SECRET_KEY` (server-side only — already configured)
- `ALLOW_LEGACY_ADMIN_AUTH` (dev-only migration bridge; `false` or unset in production)

*(Migration from `ADMIN_USER_ID`: Replace `ADMIN_USER_ID` with `SUPER_ADMIN_USER_ID` and `BUSINESS_ADMIN_USER_ID` in `.env.local` and Vercel.)*

---

## 5. Actual Verification Results

- **`npm test` (`vitest run`):** **5 test files, 35 tests passed** (includes mocked Supabase session tests verifying: unauthorized user `401`, `business_admin` `403` on `requireSuperAdmin`, `business_admin` allowed on `requireAdmin` at `aal2`, `aal1` blocked with `403` when MFA enrolled, `super_admin` allowed on both, duplicate UUID rejection, production prohibition of legacy auth, and cross-origin CSRF `403`).
- **`npm run lint` (`eslint src`):** **Passed (exit code 0)**.
- **`npm run build` (`next build`):** **Passed (exit code 0)** — TypeScript passed; 32 static pages + 9 dynamic API routes + `ƒ Proxy` built.
- **Note on Live Accounts:** Live Supabase Auth logins for both accounts and `activity_logs` DB writes have not been tested live yet because the two Supabase Auth accounts have not been created by the project owner.
