# Nexgen Finser — Official Web Platform

The official web platform for **Nexgen Finser**, an AMFI-registered Mutual Fund Distributor (ARN-351221) based in Kota, Rajasthan, founded by **Manoj Dhakar**.

Built with modern web technologies: Next.js (App Router), React 19, TypeScript, Vanilla CSS design system, and Vitest.

---

## Getting Started

### Prerequisites

- Node.js: >= 20.x
- npm: >= 10.x

### 1. Clone the Repository

```bash
git clone https://github.com/HarshitDhaker-CC/Nexgen-Finser.git
cd Nexgen-Finser
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the sanitized environment template:

```bash
cp .env.example .env.local
```

Edit `.env.local` to define your local admin password:

```env
ADMIN_PASSWORD=your_local_secure_password
```

> **Security Note:** Never commit `.env` or `.env.local` to Git. Ensure all secrets are kept private.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the website.

---

## Supabase storage and enquiry emails

1. In your Supabase project, open **SQL Editor** and run
   [the submission tables migration](supabase/migrations/202612080001_create_submission_tables.sql) once.
   In **Table Editor**, open `leads` for all enquiry types or
   `newsletter_subscribers` for mailing-list sign-ups. These tables are private.
2. Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in your local `.env.local`.
   Use the project's server-side secret key. Keep production keys in Vercel's
   environment settings when you are ready to deploy.
3. Verify a sending domain in Resend, then set `RESEND_API_KEY` and
   `RESEND_FROM_EMAIL`. Business notifications default to `nexgenfinser@gmail.com`.
   Set `LEAD_NOTIFICATION_EMAIL` to use a different inbox.
4. Submit an enquiry with a test email address you control. Check the `leads`
   table, the business inbox and the visitor inbox. An enquiry without an email
   address still generates a business notification. A failed email does not undo
   a saved enquiry. Check server logs for rejected or failed sends.

Existing JSON and Redis records remain in their original storage. Bring any
historical records you want to retain into the two tables before switching
production storage. Preserve lead IDs, statuses and timestamps and deduplicate
subscriber email addresses. Importing records directly in Supabase does not
send emails.

## Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts local Next.js development server with Turbopack |
| `npm run build` | Compiles optimized production bundle |
| `npm run start` | Runs the compiled production server |
| `npm run lint` | Runs ESLint across source files |
| `npm test` | Runs the Vitest test suite |

---

## Repository Structure

```
├── .github/workflows/ci.yml # Automated CI pipeline
├── data/                    # Local storage (ignored by git for privacy)
├── public/                  # Static assets and images
├── src/
│   ├── app/                 # Next.js App Router pages and API routes
│   │   ├── admin/           # Admin leads portal
│   │   ├── api/             # API endpoints (leads, newsletter, auth)
│   │   ├── tools/           # SIP calculator & Wealth Projection Studio
│   │   └── globals.css      # Core brand design tokens and responsive utilities
│   ├── components/          # Modular UI components (layout, home, blog)
│   └── lib/                 # Calculations, validation, formatters, and storage
├── .env.example             # Sanitized environment template
├── .gitattributes           # Line ending and binary asset rules
├── .gitignore               # Strict ignore rules for security and hygiene
└── SECURITY.md              # Security policy and disclosure guidelines
```

---

## Regulatory Compliance & Disclaimers

- **AMFI Registration Number (ARN)**: ARN-351221
- **Registration Category**: Individual AMFI-registered Mutual Fund Distributor
- **Mutual Fund investments are subject to market risks, read all scheme related documents carefully.**
- Past performance is not indicative of future returns. Calculations and projections provided by the SIP Calculator and Wealth Projection Studio are for illustrative and educational purposes only.
