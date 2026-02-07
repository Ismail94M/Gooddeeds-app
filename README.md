# 💛 GoodDeeds — Rewarding Kindness Through Community

A polished, modern, production-ready full-stack web application where users can submit good deeds for **other users**, earning points and climbing leaderboards. Built with React, TypeScript, Node.js, Express, and MongoDB.

![GoodDeeds](https://img.shields.io/badge/GoodDeeds-Spread%20Kindness-yellow?style=for-the-badge)

---

## 🌟 Features

- **Log Good Deeds** — Submit deeds for others via User ID or QR code scanning
- **Self-Submission Prevention** — Enforced at both frontend AND backend
- **Point System** — Giver earns 1 point, Receiver earns 2 points
- **Live Feed** — Real-time community feed with category filters
- **Leaderboard** — Weekly and all-time rankings with Gold/Silver/Bronze badges
- **Analytics Dashboard** — Charts showing trends, category breakdown, top contributors
- **QR Code System** — Each user gets a unique QR code for easy deed logging
- **Gamified UX** — Confetti celebrations, badges, emojis, animations
- **Mobile-First** — Fully responsive design

---

## 🏗️ Tech Stack

### Frontend

- **React 18** + **TypeScript**
- **Vite** — Build tool
- **Tailwind CSS** — Styling
- **shadcn/ui** — Component system
- **Framer Motion** — Animations
- **Recharts** — Charts and analytics
- **React Query** — Data fetching
- **React Router** — Routing
- **canvas-confetti** — Celebration effects
- **html5-qrcode** — QR scanning

### Backend

- **Node.js** + **Express**
- **MongoDB** + **Mongoose**
- **JWT** — Authentication
- **Joi** — Validation
- **qrcode** — QR generation
- **Helmet** + **CORS** + **Rate Limiting** — Security

---

## 🏆 Point System

| Action                         | Points Earned |
| ------------------------------ | :-----------: |
| Log a good deed (giver)        |    **+1**     |
| Receive a good deed (receiver) |    **+2**     |

### Badge Thresholds

| Badge     | Min Points |
| --------- | :--------: |
| 🥉 Bronze |     20     |
| 🥈 Silver |     50     |
| 🥇 Gold   |    100     |

---

## 📁 Project Structure

```
Good deeds app/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection, constants
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routes
│   │   ├── tests/          # Jest tests
│   │   ├── index.js        # Server entry
│   │   └── seed.js         # Sample data seeder
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # UI components
│   │   │   ├── layout/     # Navbar, Footer, Layout
│   │   │   └── ui/         # Button, Card, Input, etc.
│   │   ├── context/        # AuthContext
│   │   ├── hooks/          # useToast
│   │   ├── lib/            # API client, types, utils
│   │   ├── pages/          # All page components
│   │   ├── App.tsx         # Router setup
│   │   └── main.tsx        # Entry point
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
└── package.json            # Root monorepo scripts
```

---

## 🚀 Local Setup

### Prerequisites

- **Node.js** 18+
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### 1. Clone & Install

```bash
# Install root dependencies
npm install

# Install all project dependencies
npm run install:all
```

### 2. Configure Environment

Create `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gooddeeds
JWT_SECRET=your-secret-key-here
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Seed Sample Data

```bash
npm run seed
```

This creates 20 sample users and 100 sample good deeds.

### 4. Start Development

```bash
# Start both frontend and backend
npm run dev

# Or separately:
npm run dev:backend    # http://localhost:5000
npm run dev:frontend   # http://localhost:5173
```

---

## 📡 API Reference

### Auth

| Method | Endpoint                      | Description                   |
| ------ | ----------------------------- | ----------------------------- |
| POST   | `/api/auth/register`          | Create anonymous account      |
| GET    | `/api/auth/profile`           | Get current user profile (🔒) |
| GET    | `/api/auth/validate/:user_id` | Check if user ID exists       |
| POST   | `/api/auth/qr/regenerate`     | Regenerate QR code (🔒)       |

### Good Deeds

| Method | Endpoint              | Description                               |
| ------ | --------------------- | ----------------------------------------- |
| POST   | `/api/deeds`          | Create good deed (🔒)                     |
| GET    | `/api/deeds`          | Get feed (filter by category, pagination) |
| GET    | `/api/deeds/:deed_id` | Get single deed                           |

### Leaderboard

| Method | Endpoint           | Description                       |
| ------ | ------------------ | --------------------------------- |
| GET    | `/api/leaderboard` | Get leaderboard (weekly/all-time) |

### Analytics

| Method | Endpoint                             | Description         |
| ------ | ------------------------------------ | ------------------- |
| GET    | `/api/analytics/stats`               | Overall statistics  |
| GET    | `/api/analytics/deeds-over-time`     | Trend data          |
| GET    | `/api/analytics/categories`          | Category breakdown  |
| GET    | `/api/analytics/top-contributors`    | Top contributors    |
| GET    | `/api/analytics/points-distribution` | Points distribution |

### Categories

| Method | Endpoint          | Description         |
| ------ | ----------------- | ------------------- |
| GET    | `/api/categories` | List all categories |

🔒 = Requires `Authorization: Bearer <token>` header

---

## 🗄️ Database Schema

### Users Collection

```javascript
{
  user_id: String,          // Unique, e.g., "GD-abc123xyz"
  display_name: String,
  total_points: Number,
  deeds_given: Number,
  deeds_received: Number,
  points_as_giver: Number,
  points_as_receiver: Number,
  qr_code: String,          // Base64 QR data URL
  badges: [String],         // ["bronze", "silver", "gold"]
  created_at: Date
}
```

### Good Deeds Collection

```javascript
{
  deed_id: String,           // Unique
  giver_user_id: String,
  receiver_user_id: String,
  category: String,
  description: String,
  giver_points: Number,      // Always 1
  receiver_points: Number,   // Always 2
  timestamp: Date
}
```

---

## 🚢 Deployment

### Frontend → Vercel

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set root directory to `frontend`
4. Build command: `npm run build`
5. Output directory: `dist`
6. Environment variable: `VITE_API_URL=https://your-backend.onrender.com`

### Backend → Render

1. Create new **Web Service** on [Render](https://render.com)
2. Set root directory to `backend`
3. Build command: `npm install`
4. Start command: `npm start`
5. Environment variables:
   - `MONGODB_URI` — Your MongoDB Atlas connection string
   - `JWT_SECRET` — A strong random secret
   - `NODE_ENV` — `production`
   - `FRONTEND_URL` — Your Vercel frontend URL

### MongoDB Atlas

1. Create free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create database user
3. Whitelist IP addresses (0.0.0.0/0 for Render)
4. Get connection string and set as `MONGODB_URI`

---

## 🧪 Testing

```bash
# Run backend validation tests
cd backend
npm test
```

---

## 📱 Pages

1. **Home** — Hero section, live counters, feature cards, points explanation
2. **Get Started** — Anonymous registration with optional display name
3. **Submit Deed** — QR scanner or manual ID, category select, description, celebration on success
4. **Feed** — Filterable, paginated feed of all community deeds
5. **Leaderboard** — Podium + ranked list, weekly/all-time toggle
6. **Categories** — Grid of all categories with deed counts
7. **Analytics** — Area charts, pie charts, bar charts, top contributors
8. **Profile** — User stats, QR code, badges, points breakdown

---

## 💛 Categories

| ID           | Label             | Emoji |
| ------------ | ----------------- | ----- |
| helping_hand | Helping Hand      | 🤝    |
| environment  | Environment       | 🌱    |
| education    | Education         | 📚    |
| community    | Community         | 🏘️    |
| health       | Health & Wellness | 💪    |
| kindness     | Acts of Kindness  | 💛    |
| mentoring    | Mentoring         | 🧑‍🏫    |
| donation     | Donation          | 🎁    |
| volunteering | Volunteering      | 🙋    |
| other        | Other             | ✨    |

---

## 🔒 Security

- **Self-submission prevention** at frontend (UI blocking) and backend (API rejection)
- **JWT token-based** authentication
- **Helmet** HTTP headers
- **Rate limiting** (200 req/15min)
- **Input validation** with Joi
- **CORS** configured for frontend origin
- **Masked user IDs** in public feed/leaderboard

---

Built with 💛 for spreading kindness in the community.
