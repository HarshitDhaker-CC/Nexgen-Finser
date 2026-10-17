# Security Policy — Nexgen Finser

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| Latest  | :white_check_mark: |
| < 0.1   | :x:                |

## Reporting a Vulnerability

We take the security of Nexgen Finser and our clients' privacy seriously. If you identify a security issue or potential vulnerability in this repository, please report it privately:

- **Email**: nexgenfinser@gmail.com
- **Response SLA**: Initial triage within 48 hours.

Please do not report security vulnerabilities via public GitHub issues, discussions, or pull requests.

## Secret Management & Hygiene Guidelines

1. **Environment Variables**:
   - Never commit `.env`, `.env.local`, or `.env.production` files to version control.
   - Use `.env.example` strictly as a schema template with sanitized placeholder values.
   - For cloud deployments (e.g. Vercel), configure production secrets strictly in the platform's encrypted environment variables console.

2. **Admin Access Credentials**:
   - `ADMIN_PASSWORD` must be a high-entropy secret (min 16 characters).
   - If a credential is ever accidentally shared or exposed, rotate it immediately in your hosting dashboard and in `.env.local`.

3. **Lead & Personal Information Protection**:
   - The `/data` directory is strictly excluded from version control in `.gitignore`.
   - Never stage or commit client lead records (`data/leads.json`) or subscriber email lists (`data/newsletter.json`).
