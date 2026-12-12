# Nexgen Finser — Two-Role Admin Auth & MFA Setup Guide

Follow these exact steps to configure Supabase Auth for the **Developer (`super_admin`)** and **Website Owner (`business_admin`)** accounts.

---

## Step 1: Disable Public Authentication Registration

1. Open your **NexgenFinser** project in the **Supabase Dashboard**.
2. Go to **Authentication → Providers → Email** and ensure **Email** is **Enabled**.
3. Go to **Authentication → Sign In / Providers** (or **User Signups**) and **disable** *"Allow new users to sign up"*. Public registration must remain OFF.
4. Under **Authentication → Multi-Factor Authentication**, ensure **TOTP (App Authenticator)** is enabled.

---

## Step 2: Create Both Authorized Administrator Accounts

1. Go to **Supabase Dashboard → Authentication → Users**.
2. **Create Developer Account (`super_admin`):**
   - Click **Add user → Create new user**.
   - Enter the developer's email and a strong password (16+ chars), check **Auto Confirm User**, and click **Create user**.
   - Copy the **User UID** → this is `SUPER_ADMIN_USER_ID`.
3. **Create Website Owner Account (`business_admin`):**
   - Click **Add user → Create new user**.
   - Enter the website owner's email (e.g., `nexgenfinser@gmail.com`) and a strong password (16+ chars), check **Auto Confirm User**, and click **Create user**.
   - Copy the **User UID** → this is `BUSINESS_ADMIN_USER_ID`.
   - *(Both UUIDs must be distinct.)*

---

## Step 3: Apply Pending Database Migrations

In **Supabase Dashboard → SQL Editor**, run:
1. `supabase/migrations/202612120001_grant_newsletter_delete.sql`
2. `supabase/migrations/202612120002_create_activity_logs.sql`

---

## Step 4: Configure `.env.local` (and Vercel)

Update `d:\Nexgen\.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-sb_publishable-key>
SUPER_ADMIN_USER_ID=<developer-user-uuid>
BUSINESS_ADMIN_USER_ID=<owner-user-uuid>
ALLOW_LEGACY_ADMIN_AUTH=false
```

*(If migrating from an older `ADMIN_USER_ID` entry, remove `ADMIN_USER_ID`.)*

---

## Step 5: Enroll TOTP MFA Independently for Both Accounts

1. Restart `npm run dev` and visit `http://localhost:3000/admin`.
2. **Developer Account:**
   - Sign in with the developer email/password.
   - Go to **Settings** (`/admin/settings`) → **Set Up Authenticator App**, scan the QR code in Google/Microsoft Authenticator, and verify the 6-digit code.
3. **Sign Out**, then **Website Owner Account:**
   - Sign in in a separate browser/session with the website owner's email/password.
   - Go to **Settings** (`/admin/settings`) → **Set Up Authenticator App**, scan the QR code on the owner's authenticator app, and verify the 6-digit code.

---

## Step 6: Verify Role Access & Isolation

1. **Verify Developer (`super_admin`):** Confirm access to `/admin`, `/admin/leads`, `/admin/pipeline`, `/admin/newsletter`, `/admin/settings`, `/admin/activity`, and `/admin/system`.
2. **Verify Business Owner (`business_admin`):** Confirm access to `/admin`, `/admin/leads`, `/admin/pipeline`, `/admin/newsletter`, and `/admin/settings`.
3. **Verify Restriction:** While signed in as `business_admin`, navigate directly to `/admin/system` and `/admin/activity` (and test `GET /api/admin/system` and `GET /api/admin/activity`) — confirm both return **HTTP 403** / `"Access Restricted"`.

---

## Step 7: Retire Legacy `ADMIN_PASSWORD`

Once Step 6 succeeds, remove `ADMIN_PASSWORD` and `ALLOW_LEGACY_ADMIN_AUTH` from `.env.local` and ensure neither is set in Vercel.

---

## Step 8: Secure Account Recovery

Automated email delivery is currently disabled:
- **Website Owner (`business_admin`) Recovery:** Contact the developer (`super_admin`), who can reset the password or remove a lost MFA factor via **Supabase Dashboard → Authentication → Users**.
- **Developer (`super_admin`) Recovery:** Recover via the authorized Supabase project owner account in **Supabase Dashboard → Authentication → Users**.

---

## Step 9: Run Automated Verification

```bash
npm test
npm run lint
npm run build
```
