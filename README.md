# Rakt Rahasya

**Private menstrual cycle tracking, insights, and health awareness.**

A dark-first (with light theme support) menstrual cycle companion built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and an **Express + MongoDB** REST API.

---

## Screenshots

### Landing Page & Interactive Cycle Dial
![Rakt Rahasya Landing Page](docs/landing.png)

### Cycle Overview Dashboard
![Rakt Rahasya Dashboard](docs/dashboard.png)

### Cycle Insights & Trends
![Rakt Rahasya Insights](docs/insights.png)

---

## Key Features

- **Landing Hero & Cycle Dial (`/`, `/onboarding`)**: Asymmetric editorial landing page (`Instrument Serif` + `Instrument Sans` + `JetBrains Mono`) with a live interactive 28-day segmented cycle dial and a 4-step introduction flow.
- **Authentication & Sync (`/login`, `/register`, `lib/api.ts`)**: Sign in or register against the Express backend (`POST /api/auth/login`, `POST /api/auth/register`) with JWT tokens and automatic browser-local fallback when running standalone without MongoDB.
- **Cycle Dashboard (`/dashboard`)**: Compact `tabular-nums` KPI cards, 28-segment cycle sequence bar, upcoming cycle calendar strip, and live mood check-in synced via `/api/user/profile` and `/api/cycle-logs`.
- **Cycle Calendar (`/calendar`)**: Interactive monthly grid (`CycleCalendar`) with modal logging (`DayLogModal`) and persisted recent log history.
- **Daily Log (`/log`)**: Structured logging for flow intensity, mood, symptoms, self-care routines, and notes (`POST /api/cycle-logs` when signed in, `localStorage` fallback locally).
- **Insights & Predictions (`/insights`)**: Multi-series smooth Recharts visualization paired with cycle observations, symptom breakdown, and phase predictions.
- **Education Hub (`/education`)**: Searchable, category-filtered menstrual hygiene and health modules with interactive reader drawers.
- **Truth Circle Community (`/community`)**: Moderated discussion feed with category filters, search, like toggles, and anonymous post composer.
- **Reminders (`/reminders`) & Support Resources (`/resources`)**: Notification schedules, emergency helpline quick dial (`108`, `181`), and verified Indian clinics and guides.
- **Profile & Settings (`/profile`, `/settings`)**: Initials badge picker, editable cycle baseline (`PUT /api/user/profile`), CSV/JSON export, dark/light theme toggle (`ThemeProvider`), and notification/privacy controls.

> **Backend & Database Note:** All frontend routes work immediately with local browser persistence. To persist data across sessions via `server/index.js`, start MongoDB and configure `MONGODB_URI` plus `NEXT_PUBLIC_API_URL` (and `FRONTEND_URL` on the API server if hosted on a separate domain).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Instrument Sans / Instrument Serif / JetBrains Mono |
| **UI & Charts** | Lucide React, Recharts, Framer Motion, date-fns, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, MongoDB, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `node-cron` |

---

## Getting Started

### Prerequisites
- **Node.js** 18+
- **npm**
- **MongoDB** (optional, required only for `server/index.js` database persistence)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yaaashh2/Rakt-Rahasya.git
   cd Rakt-Rahasya
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional for standalone frontend)**
   ```bash
   cp env.example .env.local
   ```
   Variables defined in `env.example`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/rakt-rahasya
   JWT_SECRET=your-super-secret-jwt-key-here
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
   ```

4. **Run locally**
   ```bash
   # Frontend only (http://localhost:3000)
   npm run dev

   # Backend API only (http://localhost:5000)
   npm run server

   # Both frontend and backend concurrently
   npm run dev:full
   ```

### Verification & Production Build

```bash
node --check server/index.js
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

---

## Project Structure

```text
Rakt-Rahasya/
├── app/
│   ├── calendar/          # Interactive cycle calendar
│   ├── community/         # Truth Circle community feed
│   ├── dashboard/         # Main cycle overview dashboard
│   ├── education/         # Educational modules and tips
│   ├── insights/          # Recharts cycle analytics
│   ├── log/               # Daily symptom & flow logging
│   ├── login/             # Sign in page (Express JWT auth)
│   ├── onboarding/        # 4-step welcome flow
│   ├── profile/           # Profile badge & cycle baseline editor
│   ├── register/          # Account registration page
│   ├── reminders/         # Cycle & wellness reminders
│   ├── resources/         # Helplines and clinic resources
│   ├── settings/          # Theme, notifications, and privacy settings
│   ├── globals.css        # Design tokens and Tailwind component styles
│   ├── layout.tsx         # Root layout with ThemeProvider, fonts & Toaster
│   └── page.tsx           # Landing hero with interactive 28-day cycle dial
├── components/            # Shared UI components (AppShell, CycleCalendar, DayLogModal, Logo, MoodTracker, QuickLog, ThemeProvider)
├── docs/                  # Verified localhost application screenshots
├── lib/
│   └── api.ts             # Express API client + local browser fallback helpers
├── server/
│   └── index.js           # Express + Mongoose REST API
├── types/                 # TypeScript type definitions
├── env.example            # Environment variable template
├── next.config.js         # Next.js configuration
├── package.json           # Dependencies and npm scripts
└── tailwind.config.js     # Tailwind CSS theme configuration
```

---

Built by [Yash Chauhan](https://github.com/yaaashh2).  
UI redesign guided by **unslop** by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), licensed under CC BY 4.0.
