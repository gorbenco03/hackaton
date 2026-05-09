# 🏃 ShowUp2Move

> **Hackathon Project** — Smart Social Sports Matching Platform  
> Organize spontaneous sports activities with people nearby. Fast. Low-friction. Social.

---

## 📌 Problem

Modern schedules make it nearly impossible to maintain fixed sports groups. People want to stay active but:
- Can't commit to recurring schedules
- Don't have enough friends available at the same time
- Coordinating logistics takes more effort than the sport itself

**ShowUp2Move** solves this by turning "I want to play today" into a matched group, chat, and confirmed event — in minutes.

---

## 💡 How It Works

1. **Create a lightweight profile** — sport preferences, skill level, short bio
2. **Respond to "ShowUpToday?"** — one tap: Yes or No
3. **Get auto-matched** into a group with compatible nearby players
4. **A captain is randomly assigned** — they coordinate venue & time
5. **Chat, confirm, vote** — group decides details together
6. **Show up and play** ✅

---

## ✨ Features

### 👤 User Profiles
- Registration & login (email/password + OAuth optional)
- Profile photo upload
- Short bio / description
- Sports preferences (multi-select)
- Skill level per sport (Beginner / Intermediate / Advanced)
- AI extraction of sports interests from profile description

### 📅 Availability System
- Daily "ShowUpToday?" push notification / in-app prompt
- One-tap Yes/No response
- Weekly availability calendar (optional time slots)
- Availability expires after 24h automatically

### 🤖 Smart Matching Engine
- Matches users based on: sport, availability, skill level, proximity
- Group-size aware (Football: 10–14, Basketball: 6–10, Tennis: 2–4, etc.)
- AI compatibility scoring based on profile descriptions
- Confirms match when minimum group size is reached
- Sends match notifications with accept/decline flow

### 👑 Captain System
- Captain randomly selected from confirmed group members
- Captain gets coordination dashboard:
  - Suggest time slots
  - Search nearby venues
  - Create group poll for decisions

### 💬 Group Chat
- Auto-created when group is matched
- Real-time messaging (WebSocket)
- Event-specific chat per match
- System messages (match formed, captain selected, event confirmed)

### 📍 Event & Location Coordination
- Venue suggestions via Google Places API
- Price estimates per venue
- In-chat voting/polling for venue & time
- Maps integration for directions
- Auto-event created when poll resolves

### 🗓️ Manual Event Creation
- Any user can create an open event
- Set sport / location / date / time / max players
- Share invite link
- Public or friends-only visibility

### 🔔 Notifications
- Match found
- Captain assigned
- Event confirmed
- Reminder 2h before event
- "ShowUpToday?" daily prompt

### 🤖 AI Features
- Extract sports interests from text bio (GPT / Claude API)
- Extract sports from profile photo (vision model)
- AI compatibility score between matched users
- Smart teammate recommendations

### 🎮 Bonus Features
- Achievements & gamification (streak, matches played, sports variety)
- Weather-aware event suggestions
- Calendar export (iCal / Google Calendar)
- Team balancing by skill level
- Social sharing / invite link

---

## 🏗️ Tech Stack

### Frontend
| Layer | Technology |
|---|---|
| Framework | React (Vite) + TypeScript |
| Styling | Tailwind CSS |
| State Management | Zustand |
| Real-time | Socket.io client |
| Maps | Google Maps JS API / Mapbox |
| Routing | React Router v6 |
| HTTP Client | Axios + React Query |
| Forms | React Hook Form + Zod |

### Backend
| Layer | Technology |
|---|---|
| Runtime | Node.js + TypeScript |
| Framework | Express.js |
| Real-time | Socket.io |
| Auth | JWT (access + refresh tokens via httpOnly cookies) |
| ORM | Prisma |
| Database | PostgreSQL |
| Cache | Redis (sessions, availability flags, match queue) |
| File Storage | Cloudinary (profile photos) |
| Email | Resend / Nodemailer |
| Job Queue | BullMQ (matching cron, notifications) |

### AI / External APIs
| Service | Usage |
|---|---|
| OpenAI GPT-4o | Profile description parsing, compatibility scoring |
| OpenAI Vision | Sport detection from profile photo |
| Google Places API | Venue search & pricing |
| Google Maps API | Location, directions, proximity |
| OpenWeatherMap API | Weather-aware suggestions |

### Infrastructure
| Layer | Technology |
|---|---|
| Hosting (Backend) | Railway / Render |
| Hosting (Frontend) | Vercel |
| Database | Railway PostgreSQL / Supabase |
| Redis | Railway Redis / Upstash |
| CI/CD | GitHub Actions |

---

## 📁 Project Structure

```
showup2move/
├── apps/
│   ├── web/                        # React frontend (Vite + TS)
│   │   ├── src/
│   │   │   ├── components/         # Shared UI components
│   │   │   ├── pages/              # Route pages
│   │   │   ├── features/           # Feature modules (profile, match, chat, events)
│   │   │   ├── hooks/              # Custom React hooks
│   │   │   ├── store/              # Zustand stores
│   │   │   ├── services/           # API calls
│   │   │   ├── socket/             # Socket.io client setup
│   │   │   └── types/              # Shared TypeScript types
│   │   └── public/
│   │
│   └── api/                        # Express backend (Node + TS)
│       ├── src/
│       │   ├── routes/             # Express route handlers
│       │   ├── controllers/        # Business logic
│       │   ├── services/           # Core services (matching, AI, notifications)
│       │   ├── middleware/         # Auth, validation, error handling
│       │   ├── jobs/               # BullMQ background jobs
│       │   ├── socket/             # Socket.io server handlers
│       │   ├── prisma/             # Schema + migrations
│       │   └── utils/
│       └── .env.example
│
├── packages/
│   └── shared/                     # Shared types between frontend & backend
│
├── docker-compose.yml              # Local dev: postgres + redis
├── README.md
├── ARCHITECTURE.md
└── DESIGN_BRIEF.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Docker + Docker Compose (for local DB)
- pnpm (recommended) or npm

### 1. Clone & Install
```bash
git clone https://github.com/your-team/showup2move.git
cd showup2move
pnpm install
```

### 2. Start Local Services
```bash
docker-compose up -d
# Starts PostgreSQL on :5432 and Redis on :6379
```

### 3. Configure Environment

**Backend** (`apps/api/.env`):
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/showup2move"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"

OPENAI_API_KEY="sk-..."
GOOGLE_PLACES_API_KEY="..."
GOOGLE_MAPS_API_KEY="..."
OPENWEATHER_API_KEY="..."
CLOUDINARY_URL="cloudinary://..."
RESEND_API_KEY="..."

PORT=3001
CLIENT_URL="http://localhost:5173"
```

**Frontend** (`apps/web/.env`):
```env
VITE_API_URL="http://localhost:3001"
VITE_SOCKET_URL="http://localhost:3001"
VITE_GOOGLE_MAPS_KEY="..."
```

### 4. Setup Database
```bash
cd apps/api
pnpm prisma migrate dev
pnpm prisma db seed       # optional: seed with demo users & sports
```

### 5. Run Dev Servers
```bash
# From root
pnpm dev
# Starts both web (:5173) and api (:3001) concurrently
```

---

## 🔑 Key API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login |
| GET/PUT | `/users/me` | Get/update own profile |
| POST | `/availability/today` | Set ShowUpToday response |
| GET | `/matches/active` | Get current active match |
| POST | `/matches/confirm` | Confirm participation in match |
| GET | `/groups/:id/chat` | Get group chat messages |
| POST | `/groups/:id/chat` | Send message |
| POST | `/events` | Create manual event |
| GET | `/events/nearby` | Get nearby open events |
| GET | `/venues/search` | Search venues by sport + location |
| POST | `/groups/:id/poll` | Create venue/time poll |
| POST | `/groups/:id/vote` | Submit vote |

---

## 🧠 Matching Algorithm

```
Every 15 minutes (BullMQ cron job):

1. Fetch all users with availability = YES for today
2. Group by sport preference
3. For each sport:
   a. Filter by proximity (< 15km radius, configurable)
   b. Sort by compatibility score (AI + skill match)
   c. Form groups respecting min/max size per sport
   d. If group size reached → create Match record
   e. Notify all members via WebSocket + push notification
   f. Start 30-minute confirmation window
4. Unconfirmed users after window → return to pool or unmatch
```

---

## 🎯 Scoring Maximization Strategy

| Category | Approach |
|---|---|
| AI Features | GPT-4o for bio parsing + compatibility + vision for photo |
| Maps | Full Google Maps integration with venue markers + directions |
| Real-time | Socket.io for chat + live match notifications |
| Auto-event | Auto-created when poll resolves (captain confirms) |
| Gamification | Points per match, streaks, sport achievements |
| Weather | Show weather at event time/location before confirming |
| Proximity | Haversine formula or PostGIS for geo-matching |

---

## 👥 Team Roles Suggestion

| Role | Responsibilities |
|---|---|
| **Frontend Lead** | Pages: Home, Profile, Match, Chat, Events, Map |
| **Backend Lead** | Auth, Matching engine, Events API, BullMQ jobs |
| **Full Stack** | Group chat (Socket.io), Polling system, Notifications |
| **AI / Integrations** | OpenAI calls, Google Places/Maps, Weather API |

---

## 📊 Demo Flow (for presentation)

1. Register 2 accounts with different sports profiles
2. Both tap "ShowUpToday: YES" for Basketball
3. Trigger matching manually (dev endpoint) → group formed
4. Show match notification → both confirm
5. Captain opens venue search → suggests a court
6. Create poll → group votes
7. Event auto-confirmed → chat shows location + time
8. Show map with directions to venue

---

## 🔮 Future Improvements

- Native mobile app (React Native)
- Wearables integration (Apple Health, Fitbit)
- League/tournament mode
- Post-match ratings & reviews
- Stripe payments for venue booking
- Sponsor integrations for sports brands

---

## 📄 License

MIT — Built for hackathon purposes.
