# MoneyTransfer — AI-Powered SAR to NGN Exchange Platform

An AI-powered foreign exchange platform for converting Saudi Riyal (SAR) to Nigerian Naira (NGN). Built with Next.js 16, React 19, Supabase, and Tailwind CSS. Features an AI chat assistant, full transaction management, admin dashboard, and audit logging.

---

## Overview

MoneyTransfer is a foreign exchange platform that allows customers to convert Saudi Riyal (SAR) to Nigerian Naira (NGN). An AI assistant serves as the virtual customer service representative, guiding users through the entire exchange process. All calculations, business rules, and transaction management are handled by the backend, with human administrators stepping in for payment verification and fund transfers when needed.

## Features

### For Customers
- **Account registration & login** — secure authentication with email and password
- **AI chat assistant** — Gemini AI-powered chat that guides users through the exchange process
- **Exchange requests** — submit SAR to NGN conversion requests with live rate lookup
- **Transaction dashboard** — view transaction history and status
- **Receipt generation** — download receipts for completed exchanges
- **Password reset** — forgot password flow with email verification

### For Administrators
- **Admin dashboard** — overview of platform activity and metrics
- **Customer management** — view and manage customer accounts
- **Transaction management** — review, approve, and process transactions
- **Exchange rate management** — configure and update SAR to NGN rates
- **Audit logs** — view system audit trails and login history
- **Knowledge base** — manage FAQ content for the AI assistant

### Technical
- **Next.js 16** (App Router) — React framework
- **Supabase** — PostgreSQL database, authentication, and real-time
- **Gemini AI** — conversational AI for customer support
- **Tailwind CSS** — utility-first styling
- **TypeScript** — type-safe code

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database/Auth | Supabase (PostgreSQL + Auth) |
| AI | Google Gemini AI |
| Icons | Lucide React |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites

- Node.js >= 20
- npm, yarn, pnpm, or bun
- A Supabase project
- A Gemini AI API key

### Installation

```bash
# Clone the repository
git clone https://github.com/IbnAbubakri/MoneyTransfer.git
cd MoneyTransfer

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local  # or create .env.local manually
# Edit .env.local with your Supabase and Gemini credentials
```

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

### Running the App

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
MoneyTransfer/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Landing page
│   │   ├── layout.tsx                # Root layout
│   │   ├── loading.tsx               # Loading UI
│   │   ├── globals.css               # Global styles
│   │   ├── login/                    # Login page
│   │   ├── forgot-password/          # Password reset
│   │   ├── dashboard/                # Customer dashboard
│   │   │   ├── page.tsx
│   │   │   └── new-transaction/      # New exchange request
│   │   ├── admin/                    # Admin section
│   │   │   ├── page.tsx              # Admin dashboard
│   │   │   ├── layout.tsx
│   │   │   ├── customers/            # Customer management
│   │   │   ├── transactions/         # Transaction management
│   │   │   ├── exchange-rate/        # Rate management
│   │   │   ├── audit-logs/           # Audit trail
│   │   │   └── knowledge-base/       # FAQ management
│   │   ├── api/                      # API routes
│   │   │   ├── chat/                 # AI chat endpoint
│   │   │   ├── receipt/              # Receipt generation
│   │   │   ├── auth/                 # Auth utilities
│   │   │   └── admin/                # Admin API routes
│   │   ├── not-found.tsx
│   │   ├── global-error.tsx
│   │   └── error.tsx
│   └── ...
├── supabase/
│   └── migrations/                   # Database migrations
│       ├── 001_rate_limits.sql
│       ├── 002_notifications_insert_policy.sql
│       └── 003_db_security_hardening.sql
├── supabase-schema.sql               # Full database schema
├── fix-rls.sql                       # RLS fix script
├── plan.md                           # Project plan and user journey
├── next.config.ts                    # Next.js configuration
├── tsconfig.json                     # TypeScript configuration
├── postcss.config.mjs                # PostCSS configuration
└── package.json
```

---

## Database Migrations

| Migration | Description |
|-----------|-------------|
| `001_rate_limits.sql` | Rate limiting tables and policies |
| `002_notifications_insert_policy.sql` | Notification insert policies |
| `003_db_security_hardening.sql` | Database security hardening |

See `supabase-schema.sql` for the complete schema.

---

## Deployment

### Vercel (Recommended)

1. Push the code to GitHub
2. Import the repository in Vercel
3. Add environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`)
4. Deploy — Vercel auto-detects Next.js

---

## License

This project is private and licensed under the terms specified in the repository.

---

## Author

**Abubakri Faaruq Adebowale**  
GitHub: [@IbnAbubakri](https://github.com/IbnAbubakri)  
Email: faruqsuzay@gmail.com
