# ModMate AI v2.0 🚀

> Production-grade Reddit Moderation Dashboard with AI insights, analytics, and bulk moderation tools.

---

## Features

- **📊 Analytics Dashboard** — Real-time charts: pie, bar, radar, radial bar, distribution
- **🛡️ Moderation Queue** — Filter by status, sort, search, bulk actions
- **🤖 AI Insights** — Toxicity/spam scores, recommendations per post
- **⚡ Animated UI** — Staggered fade-ins, count-up stats, shimmer loading states
- **📱 Responsive** — Works on mobile, tablet, and desktop
- **🎨 Dark Theme** — Reddit-inspired dark design system

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 2. Configure Backend

```bash
cd server
# Edit .env with your MongoDB URI:
# MONGO_URI=mongodb://localhost:27017/modmate
```

### 3. Install & Run

**Option A — Run both together (recommended):**
```bash
# From project root:
npm install        # installs concurrently
npm run install:all  # installs server + client deps
npm run dev        # starts both servers
```

**Option B — Run separately:**
```bash
# Terminal 1 — Backend (port 5000):
cd server
npm install
npm run dev

# Terminal 2 — Frontend (port 5174):
cd client
npm install
npm run dev
```

### 4. Open
- Frontend: http://localhost:5174
- Backend API: http://localhost:5000
- Seed demo data: http://localhost:5000/seed (or click "Seed Demo Data" in UI)

---

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/posts` | All posts (optional `?status=spam`) |
| GET | `/posts/:id` | Single post |
| POST | `/posts` | Create post |
| PATCH | `/posts/:id` | Update status / moderate |
| DELETE | `/posts/:id` | Delete post |
| GET | `/analytics` | Stats summary |
| POST | `/posts/bulk` | Bulk moderate |
| GET | `/seed` | Seed demo data |

---

## Project Structure

```
modmate-ai/
├── client/               # React + Vite frontend
│   ├── src/
│   │   ├── components/   # Sidebar, StatCard, PostCard
│   │   ├── pages/        # Dashboard, Moderation, Analytics
│   │   └── utils/        # API helper
│   ├── vite.config.js
│   └── package.json
├── server/               # Express backend
│   ├── models/Post.js
│   ├── server.js
│   └── package.json
└── package.json          # Root runner
```

---

## Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, Recharts, Lucide React  
**Backend:** Express, Mongoose, MongoDB  
**Design:** Custom dark theme, Syne + DM Sans fonts, animated components
