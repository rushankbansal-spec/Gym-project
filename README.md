# 🏋️ GymPro — Premium Gym Management Platform

A full-stack gym management web application with a stunning dark-theme UI, glassmorphism effects, smooth animations, and a scalable backend.

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ — [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

### Installation

```bash
# 1. Install root dependencies
npm install

# 2. Install all project dependencies
npm run install:all

# 3. Seed the database with sample data (60 members, 5 trainers, etc.)
npm run seed

# 4. Start both frontend and backend
npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api

### Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@gympro.com | admin123 |
| **Trainer** | trainer1@gympro.com | trainer123 |

## 📁 Project Structure

```
gymproect/
├── client/                  # React + Vite Frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   └── layout/      # Sidebar, Topbar, Layout
│   │   ├── context/         # Auth & Theme providers
│   │   ├── pages/           # Route-level pages
│   │   ├── utils/           # API client, helpers
│   │   ├── App.jsx          # Root with routing
│   │   └── index.css        # Design system
│   ├── tailwind.config.js   # Custom theme
│   └── vite.config.js       # Dev server + API proxy
│
├── server/                  # Express + SQLite Backend
│   ├── src/
│   │   ├── db/              # Schema, seed, connection
│   │   ├── middleware/       # JWT auth
│   │   ├── routes/          # API endpoints
│   │   └── index.js         # Server entry
│   └── data/                # SQLite database (auto-created)
│
└── package.json             # Root workspace scripts
```

## ✨ Features

- **Dashboard** — Stats, charts, attendance trends, revenue analytics
- **Member Management** — Full CRUD, search, filter, pagination (500+ ready)
- **Membership Plans** — Pricing cards, comparison table, annual toggle
- **Trainers** — Profile cards, specializations, schedules, member assignments
- **Meal Plans** — Goal-based nutrition plans with macro tracking
- **Workouts** — Weekly schedules, muscle group filtering, exercise details
- **Authentication** — JWT-based with role-based access (Admin/Trainer/Member)
- **Dark/Light Theme** — Toggle with system preference detection
- **Responsive** — Mobile, tablet, and desktop optimized
- **CSV Export** — Download member reports

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v3, Framer Motion |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express |
| Database | SQLite (better-sqlite3) |
| Auth | JWT (jsonwebtoken + bcryptjs) |

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| POST | /api/auth/register | User registration |
| GET | /api/dashboard/stats | Dashboard statistics |
| GET | /api/members | List members (paginated) |
| POST | /api/members | Create member |
| GET | /api/trainers | List trainers |
| GET | /api/plans | List membership plans |
| GET | /api/meals | List meal plans |
| GET | /api/workouts | List workout plans |

## 🚀 Deployment

### Build for Production

```bash
cd client && npm run build
```

The built files will be in `client/dist/`. Serve them with any static file server.

### Environment Variables

Create a `server/.env` file:

```env
PORT=5000
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

### Production Considerations

1. Replace SQLite with PostgreSQL for higher concurrency
2. Use cloud storage (S3/Cloudinary) for profile photos
3. Add rate limiting and input validation
4. Set up HTTPS with proper SSL certificates
5. Use PM2 or Docker for process management
6. Integrate Stripe/Razorpay for real payments
