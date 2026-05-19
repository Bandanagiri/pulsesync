# PulseSync AI 🚀
### Align Goals. Accelerate Performance.

A production-ready, AI-powered Goal Setting & Performance Tracking Portal built for ATOMQUEST HACKATHON 1.0.

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js API Routes, Prisma ORM |
| Database | PostgreSQL (Supabase / Railway) |
| Auth | NextAuth v5 (JWT + RBAC) |
| AI | Anthropic Claude (claude-sonnet-4-20250514) |
| Export | ExcelJS (CSV + Excel) |
| Notifications | Sonner |

---

## 🚀 Quick Deploy to Vercel

### 1. Clone & Install
```bash
git clone <your-repo>
cd pulsesync
npm install
```

### 2. Set up Database (Supabase — free tier)
1. Go to [supabase.com](https://supabase.com) → New Project
2. Copy the **Connection String** (URI format) from Settings → Database
3. It looks like: `postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres`

### 3. Configure Environment
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
DATABASE_URL="postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres"
NEXTAUTH_SECRET="your-random-32-char-secret"
NEXTAUTH_URL="http://localhost:3000"
ANTHROPIC_API_KEY="sk-ant-api03-..."
```

Generate a secret: `openssl rand -base64 32`

### 4. Run Migrations & Seed
```bash
npm run db:push      # Push schema to database
npm run db:seed      # Seed with demo data
```

### 5. Run Locally
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000)

---

## ☁️ Deploy to Vercel

### Option A: Vercel CLI
```bash
npm i -g vercel
vercel
```

### Option B: GitHub Integration
1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Project
3. Add Environment Variables:
   - `DATABASE_URL` — your Supabase connection string
   - `NEXTAUTH_SECRET` — random 32-char string
   - `NEXTAUTH_URL` — your Vercel URL (e.g. `https://pulsesync.vercel.app`)
   - `ANTHROPIC_API_KEY` — your Claude API key
4. Deploy!

After deploy, run seed:
```bash
# Set DATABASE_URL in your local .env.local pointing to prod DB
npm run db:seed
```

---

## 👥 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin / HR | admin@pulsesync.ai | admin123 |
| Manager (Eng) | david@pulsesync.ai | david123 |
| Manager (Sales) | sara@pulsesync.ai | sara123 |
| Manager (Ops) | james@pulsesync.ai | james123 |
| Employee (Eng) | alice@pulsesync.ai | alice123 |
| Employee (Sales) | bob@pulsesync.ai | bob123 |
| Employee (Ops) | priya@pulsesync.ai | priya123 |
| Employee (Eng) | vikram@pulsesync.ai | vikram123 |
| Employee (Sales) | lena@pulsesync.ai | lena123 |

---

## ✅ Features

### Phase 1 — Goal Creation & Approval
- ✅ Employee goal sheet with thrust area, UoM, target, weightage
- ✅ Live weightage tracker (must equal exactly 100%)
- ✅ Min 10% per goal, max 8 goals enforced
- ✅ Manager approval workflow with inline editing
- ✅ Goal lock after approval + audit log
- ✅ Notifications on every status change

### Phase 2 — Achievement Tracking
- ✅ Quarterly check-in form (Q1–Q4)
- ✅ All 4 UoM score formulas (Min, Max, Timeline, Zero)
- ✅ Mood pulse (1–5 emoji per goal)
- ✅ Manager structured feedback comments
- ✅ Active cycle window enforcement

### AI Features (Claude API)
- ✅ SMART Goal Analyzer — score + criteria breakdown + suggestions
- ✅ AI Quarterly Summary Generator — manager-ready paragraph
- ✅ Goal Health Score / Achievement Confidence predictor
- ✅ Strengths analysis

### Admin
- ✅ Command center dashboard
- ✅ Cycle management with date override
- ✅ Org hierarchy viewer
- ✅ Full audit trail with before/after diffs
- ✅ Escalation engine with configurable rules
- ✅ CSV + Excel export

### Analytics
- ✅ QoQ trends by department
- ✅ Department × Quarter heatmap
- ✅ Thrust area distribution
- ✅ Manager effectiveness leaderboard
- ✅ Status distribution charts

---

## 🗂 Project Structure

```
src/
├── app/
│   ├── login/              # Separate login for each role
│   ├── dashboard/
│   │   ├── page.tsx        # Role-based dashboard
│   │   ├── goals/          # Goal management
│   │   ├── checkins/       # Quarterly check-ins
│   │   ├── insights/       # AI insights
│   │   ├── approvals/      # Manager approvals
│   │   ├── team/           # Team view
│   │   ├── cycles/         # Admin cycle mgmt
│   │   ├── users/          # Org hierarchy
│   │   ├── audit/          # Audit trail
│   │   ├── escalations/    # Escalation log
│   │   ├── reports/        # Export center
│   │   └── analytics/      # Charts & analytics
│   └── api/
│       ├── auth/           # NextAuth handlers
│       ├── goals/          # CRUD + submit + approve
│       ├── checkins/       # Achievement tracking
│       ├── cycles/         # Window management
│       ├── ai/             # Claude API proxy
│       ├── reports/        # Export generation
│       ├── escalations/    # Escalation CRUD
│       ├── audit/          # Audit log API
│       └── users/          # User listing
├── components/
│   ├── ui/                 # Shared primitives
│   ├── layout/             # Sidebar + topbar
│   ├── dashboard/          # Dashboard components
│   ├── goals/              # Goal management
│   ├── checkins/           # Check-in forms
│   └── ai/                 # AI insight panels
├── lib/
│   ├── prisma.ts           # DB client
│   ├── auth.ts             # NextAuth config
│   ├── scoring.ts          # UoM score formulas
│   ├── ai.ts               # Claude API wrapper
│   └── export.ts           # ExcelJS report generator
└── middleware.ts            # RBAC route protection

prisma/
├── schema.prisma           # Complete data model
└── seed.ts                 # Realistic demo data
```

---

## 🔒 Security

- JWT sessions via NextAuth
- RBAC middleware on all routes
- Zod validation on all API inputs
- Prisma parameterized queries (no SQL injection)
- bcrypt password hashing

---

## 💡 Architecture

```
Browser ──→ Next.js 15 (Vercel)
              │
              ├──→ PostgreSQL (Supabase) via Prisma
              ├──→ Claude API (Anthropic) for AI features
              ├──→ NextAuth for JWT sessions
              └──→ ExcelJS for report generation
```
