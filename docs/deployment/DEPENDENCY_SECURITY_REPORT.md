# Nexgen Finser — Production Dependency Security Report

**Date:** 2026-12-12  
**Scope:** Remediation of all 6 production dependency vulnerabilities reported by `npm audit --omit=dev` prior to Version 1.0 launch.  
**Result:** **0 remaining production vulnerabilities** (`critical: 0, high: 0, moderate: 0, low: 0`).

---

## 1. Original Vulnerability Findings & Advisories

| Package | Severity | Direct / Transitive | Original Version | Key Advisories | Actual Application Exposure |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `next` | **Critical** | Direct | `16.2.7` | `GHSA-2464-fhr4-w9xw` (Image Optimization SVG RCE), `GHSA-673q-mjm6-r5xr` (`use cache` RCE), `GHSA-6gpp-xcg3-4w24` (Proxy/Middleware bypass), `GHSA-p3m5-59mp-jv5r` (Server Actions DoS), `GHSA-f3mh-rxg3-f5g2` (Cookie exposure) | **High/Direct:** App uses Next.js App Router, `proxy.ts`, and Image Optimization. |
| `postcss` | **High** | Transitive (`next/node_modules/postcss`) | `<=8.5.22` (nested) | `GHSA-6g55-p6wh-862q`, `GHSA-r28c-9q8g-f849` (arbitrary `.map` file read via `sourceMappingURL`) | **Low (Build-time):** Used during CSS compilation, not runtime user input. |
| `sharp` | **High** | Transitive (`next`) | `0.34.5` | `GHSA-f88m-g3jw-g9cj`, `GHSA-rgj7-g3m4-5g8c`, `GHSA-wq5f-xc86-pv6w` (`libvips`/`libheif`/`librsvg`) | **Medium:** Image optimization pipeline if processing external/untrusted images. |
| `zod` | **High** | Direct | `4.4.3` | `GHSA-mrhx-c7xc-m3w5` (memory exhaustion on oversized constrained collections) | **Medium:** Used directly to validate public `/api/leads` and `/api/newsletter` JSON payloads. |
| `dompurify` | **High** | Transitive (`jspdf`) | `3.4.8` | `GHSA-hrxw-jjj6-2g2j` (`SAFE_FOR_TEMPLATES` bypass) & 9 moderate/low advisories | **Low:** Optional dependency of client-side `jspdf` in Wealth Studio PDF export. |
| `baseline-browser-mapping` | **Moderate** | Transitive (`browserslist` / `next`) | `2.10.34` | `GHSA-w5vr-8v7q-w6rv` (process termination DoS on invalid input) | **Low (Build-time):** Browser support metadata lookup. |

---

## 2. Remediation Performed (Zero Major Breaking Upgrades)

Applied minimal SemVer-compatible minor/patch upgrades using `--legacy-peer-deps` (due to pre-existing `vitest@5.0.5` / `@types/node@^20` peer optional warning) without running `npm audit fix --force` and without adding overrides:

| Package | Original Version | Updated Version | How Resolved |
| :--- | :--- | :--- | :--- |
| `next` | `16.2.7` | **`16.5.1`** | `npm install next@16.5.1 eslint-config-next@16.5.1 zod@^4.6.6 --legacy-peer-deps` |
| `eslint-config-next` | `16.2.7` | **`16.5.1`** | Kept in lockstep with `next` |
| `zod` | `4.4.3` | **`4.6.7`** | Direct minor upgrade |
| `sharp` | `0.34.5` | **`0.35.6`** | Automatically updated via `next@16.5.1` |
| `next/node_modules/postcss` | `<=8.5.22` | **`8.5.23`** | Automatically updated via `next@16.5.1` (top-level `postcss` is `8.5.30`) |
| `dompurify` | `3.4.8` | **`3.5.1`** | `npm update dompurify baseline-browser-mapping --legacy-peer-deps` |
| `baseline-browser-mapping` | `2.10.34` | **`2.11.44`** | `npm update dompurify baseline-browser-mapping --legacy-peer-deps` |

**Files Changed:** `package.json`, `package-lock.json`.

---

## 3. Verification Results After Remediation

- **`npm audit --omit=dev`:** **0 vulnerabilities** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0`).
- **`npm test` (`vitest run`):** **5 test files, 35 tests passed**.
- **`npm run lint` (`eslint src`):** **Passed (exit code 0)**.
- **`npm run build` (`next build`):** **Passed (exit code 0)** — TypeScript passed; Next.js `16.5.1` (Turbopack) built 32 static pages + 9 dynamic API routes + `ƒ Proxy`.
- **Tailwind CSS v4 Cascade Check:** Verified compiled `.next/static/chunks/1eux29wf-qzgs.css` contains both `@layer base` and `@layer utilities` (`@layer base` reset fix intact).
- **Live Production Regression (`npx next start -p 3094`):**
  - All 10 public routes returned **HTTP 200** with security headers.
  - `/robots.txt`, `/sitemap.xml`, and custom `/nonexistent-v1-check` (**HTTP 404**) verified.
  - All 7 `/admin*` routes enforced `Cache-Control: no-store, private` and `noindex`.
  - All 10 private admin endpoints returned **HTTP 401** unauthenticated; legacy `ADMIN_PASSWORD` rejected.
  - Public lead & newsletter persistence + Supabase cleanup + `activity_logs` `SELECT` verified.

---

## 4. Remaining Launch Blockers (Unchanged Infrastructure/Owner Items)

1. Deploy on **Vercel Pro Plan** (commercial terms) and configure the 6 production environment variables.
2. Disable public signups in Supabase Auth and complete manual browser verification of `super_admin` & `business_admin` logins + TOTP MFA enrollment.
3. Business owner confirmation of homepage testimonials under AMFI guidelines.
