# Passline — Smart Restaurant Management System

**"Everything moves through the pass."**

Built for VibeAthon 6.0 (2K26) — Problem Statement: Smart Restaurant Management System.

Passline is a full-stack SaaS platform for restaurants: a live guest-facing menu and
queue, a real-time kitchen ticket rail, a management dashboard, and an AI layer for
demand forecasting and staff/guest assistance — built around the "pass," the counter
where every dish crosses from kitchen to floor.

---

## Team

- **Team name:** _fill in before submission_
- **Tech stack:** Next.js (App Router) · Tailwind CSS · Node.js/Express · MongoDB
  (Mongoose) · Socket.IO · JWT + Google OAuth · optional Gemini API
- **Hosted application link:** _fill in after deployment_

---

## User stories completed

| Level | Story | Status |
|---|---|---|
| Bronze | Modern, intuitive UI for guests + staff | ✅ |
| Silver | Email/password + OTP auth, Google OAuth, role-based access | ✅ |
| Silver | Digital menu, live availability, reservations/queue, order management, billing, notifications | ✅ |
| Gold | Management dashboard — orders, tables, inventory, staff, customers, sales, analytics | ✅ |
| Platinum | Demand forecasting, stockout prediction, AI assistant | ✅ |
| Bonus | Real-time Socket.IO ticket rail, inventory auto-deduction from orders, live "86 a dish" toggle | ✅ |

### Notes on scope
This is not a clone of an existing delivery app. The core idea is **the pass**: one
shared, real-time ticket rail that the kitchen, the floor staff, and the guest's own
order tracker all read from — so nobody has to ask "is table 5's order out yet?"

---

## AI usage

- **Demand forecasting** (`GET /api/ai/forecast`) and **stockout prediction**
  (`GET /api/ai/stockouts`) run entirely offline on the restaurant's own order
  history (weighted moving average + trend detection) — no external API key
  required, so these features work out of the box.
- **AI assistant** (`POST /api/ai/assistant`) answers guest and staff questions
  (recommendations, dietary filters, availability, prep guidance). It calls the
  Gemini API if `GEMINI_API_KEY` is set in the backend `.env`; otherwise it falls
  back to a rule-based assistant grounded in live menu/inventory data, so the
  feature still works with zero configuration.
- This README itself and the codebase were developed with AI assistance (Claude),
  per the hackathon's AI-usage disclosure requirement.

---

## Project structure

```
passline/
├── backend/           Express + MongoDB API (+ Socket.IO)
│   ├── server.js
│   ├── .env.example
│   └── src/
│       ├── config/       # DB connection
│       ├── models/       # Mongoose schemas
│       ├── controllers/  # Route handlers
│       ├── routes/       # Express routers
│       ├── middleware/   # Auth guard, error handler
│       ├── utils/        # JWT, OTP/email, forecasting engine
│       └── seed/         # Demo data seed script
└── frontend/           Next.js (App Router) + Tailwind
    ├── app/
    │   ├── page.jsx           # Landing page
    │   ├── login/, signup/    # Auth (email+OTP, Google)
    │   ├── menu/               # Live digital menu + ordering
    │   ├── reserve/            # Queue / reservation
    │   ├── track/              # Guest order tracking
    │   └── dashboard/          # Staff/manager/kitchen views
    │       ├── page.jsx        # Overview
    │       ├── orders/         # Kitchen ticket rail (KDS)
    │       ├── tables/         # Floor plan
    │       ├── inventory/      # Stock + live availability toggles
    │       ├── staff/
    │       ├── customers/
    │       ├── sales/
    │       └── ai/             # Demand forecast, stockout risk, assistant chat
    ├── components/
    └── lib/                    # API client, socket client, auth context
```

---

## Local setup

### 1. Backend

```bash
cd backend
cp .env.example .env      # fill in MONGO_URI and JWT_SECRET at minimum
npm install
npm run seed               # optional: creates demo accounts + sample menu/tables/inventory
npm run dev                 # starts the API on http://localhost:5000
```

Demo accounts created by the seed script (password `Passline@123`):

| Role | Email |
|---|---|
| Admin/Manager | admin@passline.app |
| Kitchen | chef@passline.app |
| Server/Staff | server@passline.app |
| Customer | customer@passline.app |

If `SMTP_HOST` is left blank, OTP codes are printed to the backend console (and
returned in the API response as `devOtp`) instead of emailed, so signup works
without any mail provider configured.

### 2. Frontend

```bash
cd frontend
cp .env.local.example .env.local   # point NEXT_PUBLIC_API_URL at your backend
npm install
npm run dev                          # starts the app on http://localhost:3000
```

### 3. Optional: Google OAuth

1. Create an OAuth 2.0 Client ID at the [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Set `GOOGLE_CLIENT_ID` in `backend/.env` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in
   `frontend/.env.local` to the same value.

### 4. Optional: Gemini-powered AI assistant

Set `GEMINI_API_KEY` in `backend/.env`. Without it, the assistant still works
using its built-in rule-based fallback.

---

## Deployment

- **Frontend:** Vercel or Netlify (set `NEXT_PUBLIC_API_URL` /
  `NEXT_PUBLIC_SOCKET_URL` to your deployed backend URL).
- **Backend:** Render, Railway, or similar (set all variables from
  `backend/.env.example`, using a MongoDB Atlas connection string for
  `MONGO_URI`).
- Update `CLIENT_URL` in the backend and the `NEXT_PUBLIC_*` variables in the
  frontend once both are deployed, so CORS and Socket.IO work across origins.

---

## Judging-criteria notes

- **Functionality:** Full order lifecycle (fired → preparing → ready → served →
  billed), with inventory auto-deducted when an order is marked ready.
- **Innovation:** The "pass" concept — one real-time ticket rail shared by
  kitchen, floor, and guest — plus an AI layer that works with zero external
  configuration.
- **Code quality:** Layered backend (routes → controllers → models), reusable
  frontend API client, and role-based access control throughout.
- **Scalability:** Stateless JWT auth, indexed Mongo queries, Socket.IO rooms
  scoped per user for targeted notifications.
