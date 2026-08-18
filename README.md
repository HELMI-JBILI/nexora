# Nivzora — Recruitment Platform

**Technology. People. Future.**

A production-oriented, full-stack recruitment platform for Nivzora. Candidates browse open
positions, submit multi-step applications with CV/certificate uploads, and receive automated
email updates. Admins review applications, manage the interview pipeline, and track everything
from a secure dashboard.

---

## 1. Overview

- **Frontend**: React + TypeScript + Vite + Tailwind CSS, deployed as a static SPA.
- **Backend**: Node.js + Express + TypeScript, a stateless REST API.
- **Database & Auth**: Supabase (PostgreSQL + Supabase Auth).
- **File Storage**: Supabase Storage — CVs and certificates live in **private** buckets, served
  only via short-lived signed URLs.
- **Email**: Resend, with all outbound email logged to the `email_logs` table.

This is not a static mockup — every candidate submission, admin action, and email is a real
operation against real infrastructure once you provide credentials.

---

## 2. Features

**Candidates**
- Landing page, open positions, job detail pages (data-driven, not hardcoded)
- 7-step application form (Personal → Professional/Links → Skills → Projects → Certificates →
  CV → Review) with per-step validation and a progress indicator
- Searchable multi-select skills picker
- Dynamic, repeatable Project and Certificate entries
- Drag-and-drop CV upload (PDF only, size-limited, validated by MIME type + file signature)
- Unique application number generation (`NVZ-2026-000123`)
- Automatic confirmation email on submission
- Success page with the application number

**Admins**
- Supabase Auth–backed login, protected `/admin/*` routes
- Dashboard: totals by status, applications by position/status/time (charts)
- Applications table: search, filter (position/status/current status), sort, paginate
- Applicant detail page: full profile, skills, projects, certificates, secure CV view/download
- Accept for Interview / Reject actions — each triggers the matching candidate email
- Interview scheduling and status management (Scheduled/Completed/Cancelled/No-show)
- Email log viewer (audit trail of every email attempt, sent or failed)

**Security**
- Admin routes protected by Supabase JWT verification + `role = ADMIN` check in `public.users`
- Service role key is used only in backend services, never sent to the frontend
- CVs/certificates are private storage objects, accessed only via time-limited signed URLs
- Zod validation on every input; file MIME/extension/magic-byte/size validation
- Rate limiting (general API, stricter on `/applications` submission and `/admin/login`)
- Helmet security headers, CORS locked to `FRONTEND_URL`
- Row Level Security enabled on all tables; only `jobs` (active) and `skills` are public-readable

---

## 3. Project Structure

```
nivzora/
├── backend/
│   ├── src/
│   │   ├── controllers/   # request/response handling
│   │   ├── services/      # business logic (Supabase, Resend, storage)
│   │   ├── routes/        # public.routes.ts, admin.routes.ts
│   │   ├── middleware/    # auth, error handling, rate limiting, upload
│   │   ├── validators/    # Zod schemas
│   │   ├── utils/         # AppError, file validation
│   │   ├── config/        # env, supabase clients
│   │   ├── types/         # shared TS types
│   │   ├── app.ts
│   │   └── server.ts
│   ├── database/
│   │   └── schema.sql     # full Postgres schema + seed data
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/    # Navbar, Footer, JobCard, SkillsSelector, etc.
│   │   ├── pages/          # public pages + pages/admin/*
│   │   ├── layouts/        # PublicLayout, AdminLayout
│   │   ├── features/application/  # multi-step form: schema, steps, indicator
│   │   ├── hooks/           # useAdminAuth
│   │   ├── services/        # publicApi.ts, adminApi.ts
│   │   ├── lib/api.ts        # axios client
│   │   └── types/
│   ├── .env.example
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 4. Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project (free tier is enough to start)
- A [Resend](https://resend.com) account and a verified sending domain (or their sandbox domain
  for testing)

---

## 5. Supabase Setup

1. Create a new Supabase project.
2. Go to **SQL Editor** and run the contents of `backend/database/schema.sql`. This creates all
   tables, enums, indexes, RLS policies, the application-number generator, and seeds the three
   jobs + skills list.
3. Go to **Authentication → Users** and create your first admin user (email + password).
4. Go to **SQL Editor** again and insert that user into `public.users` so they're recognized as
   an admin:
   ```sql
   insert into public.users (id, email, role, full_name)
   values ('<the-user-id-from-auth-users>', 'admin@nivzora.com', 'SUPER_ADMIN', 'Admin Name');
   ```
5. Go to **Project Settings → API** and copy:
   - `Project URL` → `SUPABASE_URL`
   - `anon public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ keep this secret, backend-only)

### Storage setup

1. Go to **Storage** and create two buckets:
   - `cvs` — **Private**
   - `certificates` — **Private**
2. Do not add public read policies. The backend uses the service role key to upload and to mint
   short-lived signed URLs for admin viewing — candidate files are never publicly reachable.

---

## 6. Resend Setup

1. Create a Resend account and verify a sending domain (or use their test/sandbox sender while
   developing).
2. Create an API key under **API Keys**.
3. Set in `backend/.env`:
   ```
   RESEND_API_KEY=re_xxxxxxxx
   EMAIL_FROM=Nivzora Recruitment <noreply@yourdomain.com>
   EMAIL_REPLY_TO=hr@yourdomain.com
   ```
   `EMAIL_FROM` must use a domain you've verified in Resend.

---

## 7. Environment Variables

Copy the examples and fill in real values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

`backend/.env` — see `backend/.env.example` for the full list and comments. Required:
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`,
`JWT_SECRET`, `FRONTEND_URL`.

`frontend/.env` is optional for local dev — Vite proxies `/api` straight to the backend.

---

## 8. Local Development

```bash
# Backend
cd backend
npm install
npm run dev        # http://localhost:4000

# Frontend (separate terminal)
cd frontend
npm install
npm run dev         # http://localhost:5173
```

Visit `http://localhost:5173` for the public site and `http://localhost:5173/admin/login` for the
admin dashboard, using the admin credentials you created in Supabase Auth.

### Typecheck / build

```bash
cd backend && npm run typecheck && npm run build
cd frontend && npm run build
```

---

## 9. Docker

```bash
# from the project root, after filling in backend/.env
docker compose up --build
```

- Frontend served at `http://localhost:8080`
- Backend API at `http://localhost:4000`

For local development with hot reload, prefer running `npm run dev` directly in each folder
instead of Docker.

---

## 10. Admin Setup Recap

1. Create the admin user in **Supabase Auth**.
2. Insert a matching row in `public.users` with `role = 'ADMIN'` or `'SUPER_ADMIN'`.
3. Log in at `/admin/login` with that user's email/password.

Only users present in `public.users` can access `/api/admin/*` routes — a valid Supabase Auth
login alone is not sufficient.

---

## 11. Deployment

- **Frontend**: Vercel or Netlify. Build command `npm run build`, output directory `dist`. Set
  `VITE_API_URL` if the backend is on a different domain, and update the Vite proxy / axios
  `baseURL` accordingly for production builds.
- **Backend**: Render, Railway, Azure App Service, or any VPS running Node 20. Set all variables
  from `backend/.env.example`. Ensure `FRONTEND_URL` matches your deployed frontend origin (used
  for CORS).
- **Database & Storage**: Supabase (already hosted).
- **Email**: Resend (already hosted).

---

## 12. Security Notes

- Never commit `.env` files — only `.env.example` files are tracked.
- The Supabase **service role key** must only ever live in the backend's environment. If it were
  exposed to the frontend, anyone could bypass RLS and read/write any table or file.
- CVs and certificates are stored in private buckets; every "Open CV" / "Download CV" link is a
  signed URL that expires (10 minutes by default) — it is never a permanent public link.
- Admin sessions are Supabase Auth JWTs; the backend re-verifies the token and the `role` on
  every admin request rather than trusting the frontend.
- Rate limits apply to general API traffic, application submission, and admin login to reduce
  abuse and brute-force risk.

---

## 13. What's Implemented vs. What Requires Your Credentials

Everything in this codebase runs end-to-end. The only remaining step is supplying real
credentials in `backend/.env` — Supabase project keys and a Resend API key — as described above.
Until then, API calls that touch the database/storage/email will correctly return descriptive
errors (this was verified during development: the backend starts cleanly, all routes respond,
and Supabase-dependent calls fail gracefully rather than crashing the server).
