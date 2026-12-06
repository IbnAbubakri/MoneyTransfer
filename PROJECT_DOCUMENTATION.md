# MoneyTransfer — AI-Powered SAR to NGN Exchange Platform — Complete Documentation

## 1. Project Overview

**MoneyTransfer** is an AI-powered foreign exchange platform for converting Saudi Riyal (SAR) to Nigerian Naira (NGN). Built with Next.js 16, React 19, Supabase, and Tailwind CSS. Features an AI chat assistant (Gemini AI), full transaction management, admin dashboard, and audit logging.

### What problem does it solve?
Customers needing to convert SAR to NGN often face:
- Opaque exchange rates
- Slow manual communication
- No real-time tracking of transactions
- No customer support automation

MoneyTransfer automates the exchange process with an AI assistant, provides transparent rates, tracks all transactions, and gives administrators oversight of the entire platform.

---

## 2. Key Features

### For Customers
| Feature | Description |
|---------|-------------|
| Account registration | Secure sign-up with email and password |
| Login | Secure authentication via Supabase Auth |
| AI chat assistant | Gemini AI guides users through the exchange process |
| Exchange requests | Submit SAR to NGN conversion requests |
| Live rates | Current exchange rate configured by administrator |
| Transaction dashboard | View transaction history and status |
| Receipt generation | Download receipts for completed exchanges |
| Password reset | Forgot password flow with email verification |

### For Administrators
| Feature | Description |
|---------|-------------|
| Admin dashboard | Overview of platform activity and metrics |
| Customer management | View and manage customer accounts |
| Transaction management | Review, approve, and process transactions |
| Exchange rate management | Configure and update SAR to NGN rates |
| Audit logs | View system audit trails and login history |
| Knowledge base | Manage FAQ content for AI assistant |

### Technical
- Next.js 16 (App Router)
- React 19
- Supabase (PostgreSQL + Auth)
- Gemini AI (conversational AI)
- Tailwind CSS (styling)
- TypeScript (type safety)

---

## 3. User Journey

### Step 1 — Account Registration
A new customer creates an account using:
- Full Name
- Email Address
- Phone Number
- Password

After registration, the customer logs in.

### Step 2 — AI Welcome Message
The AI greets the customer professionally:
> Hello! Welcome to **[Company Name]**. I'm your AI exchange assistant. I can help you convert Saudi Riyal (SAR) to Nigerian Naira (NGN). How much Saudi Riyal would you like to exchange today?

The AI answers questions using the company's knowledge base (business hours, exchange policies, payment procedures, FAQs).

### Step 3 — Exchange Request
The customer enters the SAR amount they want to exchange. The backend retrieves the current exchange rate configured by the administrator.

### Step 4 — Payment & Verification
The customer makes payment. Human administrators verify payments and approve fund transfers when manual intervention is needed.

---

## 4. Tech Stack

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

## 5. Getting Started

### Prerequisites
- Node.js >= 20
- npm, yarn, pnpm, or bun
- Supabase project
- Gemini AI API key

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/IbnAbubakri/MoneyTransfer.git
cd MoneyTransfer

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# 4. Start development server
npm run dev

# 5. Open http://localhost:3000
```

### Environment Variables

Create a `.env.local` file:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous key |
| `GEMINI_API_KEY` | Yes | Google Gemini AI API key |

### Available Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## 6. Project Structure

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
├── supabase/
│   └── migrations/
│       ├── 001_rate_limits.sql
│       ├── 002_notifications_insert_policy.sql
│       └── 003_db_security_hardening.sql
├── supabase-schema.sql               # Full database schema
├── fix-rls.sql                       # RLS fix script
├── plan.md                           # Project plan and user journey
├── next.config.ts                    # Next.js configuration
├── tsconfig.json                     # TypeScript configuration
├── postcss.config.mjs                # PostCSS configuration
├── package.json                      # Dependencies and scripts
└── README.md                         # Project README
```

---

## 7. Database Migrations

| Migration | Description |
|-----------|-------------|
| `001_rate_limits.sql` | Rate limiting tables and policies |
| `002_notifications_insert_policy.sql` | Notification insert policies |
| `003_db_security_hardening.sql` | Database security hardening |

See `supabase-schema.sql` for the complete schema.

---

## 8. Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy — Vercel auto-detects Next.js

---

## 9. License

This project is public and licensed under the terms specified in the repository.

---

## 10. Contact

**Abubakri Faaruq Adebowale**  
GitHub: [@IbnAbubakri](https://github.com/IbnAbubakri)  
Email: faruqsuzay@gmail.com
