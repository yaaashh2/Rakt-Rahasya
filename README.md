# Rakt Rahasya

**Track Your Cycle. Own Your Power.**

A responsive dark-themed menstrual health tracking, insights, and awareness web application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and an **Express + MongoDB** REST API.

---

## Screenshots

### Landing Page
![Rakt Rahasya Landing Page](docs/landing.png)

### Cycle Dashboard
![Rakt Rahasya Dashboard](docs/dashboard.png)

### Cycle Insights & Analytics
![Rakt Rahasya Insights](docs/insights.png)

---

## Key Features

- **Landing & Onboarding (`/`, `/onboarding`)**: Guided 4-step introduction leading straight into profile setup or the dashboard.
- **Dashboard (`/dashboard`)**: Cycle phase and day counter, next-period countdown, daily quick metrics (flow, mood, symptoms), interactive mood selector (`MoodTracker`), calendar preview, and mobile-first bottom navigation.
- **Cycle Calendar (`/calendar`)**: Interactive monthly calendar (`CycleCalendar`) with per-day modal logging (`DayLogModal`) and recent log history.
- **Daily Log (`/log`)**: Detailed logging for flow intensity, moods, physical symptoms, self-care activities, and notes.
- **Insights & Analytics (`/insights`)**: Cycle regularity highlights and multi-series trend visualization powered by `recharts`.
- **Education Hub (`/education`)**: Searchable and category-filtered educational modules and health tips.
- **Truth Circle Community (`/community`)**: Supportive discussion board with topic tabs, search, and anonymous posting toggle.
- **Reminders (`/reminders`)**: Active period, ovulation, hydration, and self-care reminders with toggle/delete controls.
- **Resources & Helplines (`/resources`)**: Emergency helpline numbers (`108`, `181`) alongside categorized clinics and educational guides.
- **Profile & Settings (`/profile`, `/settings`)**: Avatar selection, notification and privacy toggles, theme switching (`ThemeProvider`), and data controls.
- **Backend REST API (`server/index.js`)**: Express + Mongoose API with `bcryptjs` password hashing and JWT authentication (`/api/auth/register`, `/api/auth/login`, `/api/user/profile`, `/api/cycle-logs`, `/api/community/posts`, `/api/resources`, `/api/education/modules`, `/api/insights`, `/api/health`).

> **Note:** The frontend pages render interactively out of the box with built-in client state and sample cycle data; connect a MongoDB instance via `MONGODB_URI` when running the Express backend (`npm run server` / `npm run dev:full`) for persistent API storage.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS |
| **UI & Charts** | Framer Motion, Lucide React, Recharts, React Hook Form, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, MongoDB, JWT (`jsonwebtoken`), `bcryptjs`, `node-cron` |

---

## Getting Started

### Prerequisites
- **Node.js** 18+
- **npm**
- **MongoDB** (optional, required only for `server/index.js` API persistence)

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

3. **Configure environment variables (optional for standalone UI)**
   ```bash
   cp env.example .env.local
   ```
   Variables defined in `env.example`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/rakt-rahasya
   JWT_SECRET=your-super-secret-jwt-key-here
   NEXT_PUBLIC_API_URL=http://localhost:5000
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
│   ├── onboarding/        # 4-step welcome flow
│   ├── profile/           # User profile and avatar selector
│   ├── reminders/         # Cycle & wellness reminders
│   ├── resources/         # Helplines and clinic resources
│   ├── settings/          # Theme, notifications, and privacy settings
│   ├── globals.css        # Global Tailwind styles
│   ├── layout.tsx         # Root layout with ThemeProvider & Toaster
│   └── page.tsx           # Landing page
├── components/            # Shared UI components (CycleCalendar, DayLogModal, Logo, MoodTracker, QuickLog, ThemeProvider)
├── docs/                  # Verified application screenshots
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
