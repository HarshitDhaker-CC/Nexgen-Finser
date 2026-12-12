# Nexgen Finser — Version 1.0 Production Deployment Checklist

**Target Production URL:** `https://nexgenfinser.com`  
**Final Launch-Readiness Verdict:** **CONDITIONAL GO** — Codebase, build, security headers, SEO routes, and Supabase integration are ready for Version 1.0 launch once the **Launch Blockers** and **Required Before Launch** items below are completed by the project owner/developer.

---

## 1. Classification of Remaining Tasks

### Launch Blockers (Must Complete Before Public Launch)
1. **Vercel Pro Plan (Commercial Compliance):** Deploy on a **Vercel Pro** team/account (Vercel Hobby prohibits commercial business use).
2. **Configure Production Environment Variables in Vercel (Names Only):**
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY` *(Server-only — never prefix with `NEXT_PUBLIC_`)*
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPER_ADMIN_USER_ID`
   - `BUSINESS_ADMIN_USER_ID`
   - *(Do **NOT** set `ADMIN_PASSWORD` or `ALLOW_LEGACY_ADMIN_AUTH` in Vercel Production.)*
   - *(Optional / Deferred Email Variables — omit until authorized: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `LEAD_NOTIFICATION_EMAIL`)*
3. **Disable Public Signups in Supabase Auth:** Confirm *"Allow new users to sign up"* is **OFF** in Supabase Dashboard → Authentication.
4. **Manual Browser Verification:** Test live `super_admin` and `business_admin` logins, `/admin` spacing/light-dark themes, `/admin/system` 403 restriction for `business_admin`, and mobile responsiveness on `390px` / `768px` / `1280px`.

### Required Before Launch (Owner & Compliance Sign-Off)
1. **Confirm Homepage Testimonials:** Business owner to confirm written consent and AMFI compliance approval for the 4 testimonials in `src/app/page.tsx`.
2. **Enforce TOTP MFA on Both Accounts:** Enroll Google/Microsoft Authenticator in `/admin/settings` for both `super_admin` and `business_admin` immediately after first production login.
3. **Verify Domain & SSL:** Point `nexgenfinser.com` and `www.nexgenfinser.com` DNS to Vercel and verify valid HTTPS certificate.

### Recommended Improvements (Near-Term Post-Launch)
1. **Supabase Pro Plan & Mumbai Region (`ap-south-1`):** Upgrade from Sydney Free Plan to prevent 7-day inactivity pausing, enable automated daily backups/PITR, and reduce latency for Indian visitors.
2. **Distributed Rate Limiting & Bot Protection:** Add Upstash Ratelimit and Cloudflare Turnstile on `/api/leads` and `/api/newsletter`.
3. **Historical Data Import:** Safely import the 3 leads (`data/leads.json`) and 16 subscribers (`data/newsletter.json`) if needed.
*(Note: All 6 production dependency vulnerabilities were resolved — `npm audit --omit=dev` reports 0 vulnerabilities; see `DEPENDENCY_SECURITY_REPORT.md`.)*

### Post-Launch Enhancements (Frozen for V1.0)
- Activate Resend automated emails (after DNS/SPF/DKIM verification).
- Client CRM, Client Portal, Appointments, CAS Upload & Analysis, PDF Reports, and Blog CMS.

---

## 2. Step-by-Step Deployment & Verification

### A. GitHub Preparation
1. Review `git status` and confirm `.env.local` and `data/*.json` are **not** staged.
2. Commit and push the audited Version 1.0 changes to `main`.

### B. Vercel Deployment & Domain Setup
1. Import `HarshitDhaker-CC/Nexgen-Finser` into **Vercel Pro**.
2. Add all 6 required environment variables above to **Production** (and Preview if testing).
3. Trigger production deployment and verify build succeeds.
4. Under **Project Settings → Domains**, add `nexgenfinser.com` and `www.nexgenfinser.com`, configure DNS `A` / `CNAME` records at your registrar, and verify HTTPS/SSL is active.

### C. Production Smoke Tests (After DNS + SSL)
1. Visit `https://nexgenfinser.com`, `/services`, `/tools/wealth-studio`, `/contact`, and `/nonexistent-page` (confirm custom 404).
2. Submit 1 identifiable test enquiry on `/contact` → confirm it appears in `/admin/leads` and `activity_logs` (then delete test lead).
3. Sign in to `/admin` as `super_admin` and `business_admin`; verify `business_admin` is denied `/admin/system` and `/admin/activity`.
4. Verify `https://nexgenfinser.com/robots.txt` and `https://nexgenfinser.com/sitemap.xml`.

### D. Google Search Console & Rollback
1. Add `https://nexgenfinser.com` to **Google Search Console**, verify ownership via DNS TXT record, and submit `https://nexgenfinser.com/sitemap.xml`.
2. **Rollback Plan:** In **Vercel → Deployments**, click **Promote to Production** on the previous known-good deployment if any regression occurs. Reconcile Supabase CLI migration history (`supabase migration repair --status applied ...`) before future CLI migrations.
