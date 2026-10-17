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
