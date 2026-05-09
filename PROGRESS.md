# ShowUp2Move — Implementation Progress

> Status curent al proiectului: ce e gata, ce mai rămâne.

---

## Stare generală

| Layer | Status |
|---|---|
| Backend API | **Complet** — toate rutele funcționale |
| Baza de date | **Complet** — migrații aplicate, seed rulat |
| Frontend UI | **Complet** — toate paginile implementate |
| Frontend ↔ Backend | **Complet** — toate paginile wire-uite la date reale |
| Socket.io real-time | **Parțial** — chat funcțional, notificări globale lipsesc |
| AI features | **Parțial** — servicii implementate, UI neconectat |

---

## Backend

### Implementat

| Endpoint | Descriere |
|---|---|
| `POST /api/auth/register` | Înregistrare cont nou |
| `POST /api/auth/login` | Login cu email + parolă |
| `POST /api/auth/logout` | Invalidare refresh token |
| `POST /api/auth/refresh` | Reînnoire access token |
| `GET /api/users/me` | Profil propriu |
| `PUT /api/users/me` | Actualizare bio, city, locație |
| `GET /api/users/me/sports` | Sporturi selectate cu nivel |
| `PUT /api/users/me/sports` | Salvare sporturi + skill level |
| `GET /api/users/me/stats` | Statistici (meciuri, streak, achievements) |
| `POST /api/users/me/avatar` | Upload foto profil (Cloudinary) |
| `POST /api/users/me/analyze-bio` | AI: extragere sporturi din bio (GPT-4o) |
| `POST /api/availability/today` | Setare disponibilitate zilnică (YES/NO) |
| `GET /api/availability/today` | Status disponibilitate curentă |
| `GET /api/matches/active` | Meciul activ al userului curent |
| `GET /api/matches/:id` | Detalii meci |
| `POST /api/matches/:id/confirm` | Confirmare participare |
| `POST /api/matches/:id/decline` | Renunțare la meci |
| `POST /api/matches/trigger` | *(dev only)* Declanșare manuală matching engine |
| `GET /api/groups/:id/chat` | Mesaje chat grup |
| `POST /api/groups/:id/chat` | Trimitere mesaj |
| `GET /api/groups/:id/members` | Lista membri grup |
| `GET /api/groups/:id/polls` | Sondaje active |
| `POST /api/groups/:id/polls` | Creare sondaj (doar căpitan) |
| `POST /api/groups/:id/polls/:pollId/vote` | Vot în sondaj |
| `GET /api/events/nearby` | Evenimente publice în apropiere |
| `GET /api/events/:id` | Detalii eveniment |
| `POST /api/events` | Creare eveniment manual |
| `PUT /api/events/:id` | Actualizare eveniment |
| `DELETE /api/events/:id` | Anulare eveniment |
| `GET /api/sports` | Lista tuturor sporturilor din DB |
| `GET /api/notifications` | Notificări (stub — returnează `[]`) |
| `POST /api/notifications/mark-all-read` | Marcare citite (stub) |
| `GET /api/venues/search` | Căutare terenuri (Google Places) |

### Servicii background

| Serviciu | Status |
|---|---|
| Matching engine (BullMQ, cron 15min) | Implementat — Haversine + GPT-4o scoring |
| Confirmation timeout job | Implementat — 30min fereastră |
| Socket.io server | Implementat — join_group, send_message, typing |
| AI bio analysis (GPT-4o) | Implementat — cached în Redis |
| Prisma schema (17 modele) | Complet + migrații + seed |

### Lipsă / TODO backend

- [ ] Notificări reale în DB (model `Notification` există în schemă, nu e folosit)
- [ ] Push notifications (FCM / Web Push)
- [ ] Email notificări (Resend)
- [ ] Refresh token rotation complet sigur (revocation list)
- [ ] Rate limiting per user pe matching trigger

---

## Frontend

### Pagini implementate și wire-uite

| Pagină | Rută | Date reale |
|---|---|---|
| **AuthPage** (login/register) | `/auth` | JWT + Zustand store |
| **SportsSetupPage** | `/onboarding/sports` | Fetch sporturi din API, salvare cu skill level |
| **ProfileSetupPage** | `/onboarding/profile` | Salvare bio + city via `PUT /api/users/me` |
| **DashboardPage** | `/app` | Disponibilitate reală, meci activ real, evenimente nearby via geolocation |
| **ProfilePage** | `/app/profile` | Sporturi reale, statistici reale (matches, streak, achievements) |
| **ChatPage** | `/app/chat` | Mesaje reale via API + Socket.io live (send/receive) |
| **MatchDetailPage** | `/app/match/:id` | Membri reali, confirm/decline funcționale |
| **CreateEventPage** | `/app/create-event` | Sport ID real din API, datetime corect |
| **NotificationsPage** | `/app/notifications` | API conectat, fallback la mock |

### Componente UI

| Componentă | Status |
|---|---|
| `Sidebar` cu navigație | Complet |
| `TopBar` cu greeting | Complet |
| `Avatar` cu inițiale / ring captain | Complet |
| `Icons` set complet SVG | Complet |
| `Logo` | Complet |
| Design system (CSS variables, dark theme, lime accent) | Complet |

### Lipsă / TODO frontend

- [ ] **ExplorePage** (`/app/explore`) — listare evenimente cu filtre sport/distanță
- [ ] **VenuesPage** (`/app/venues/:id`) — căutare terenuri via Google Places
- [ ] **Socket.io global** — handler pentru `match_found` (popup/toast când ești pus în meci)
- [ ] **Avatar upload** — butonul există în UI, nu face nimic (endpoint `POST /api/users/me/avatar` există)
- [ ] **Matching trigger buton** în Dashboard (dev mode) — `POST /api/matches/trigger`
- [ ] **Stats reale în Dashboard** — matches/streak/points sunt hardcoded
- [ ] **Activity feed** în Dashboard — hardcodat, ar putea folosi notificări reale
- [ ] **Recent matches** în ProfilePage — lipsă endpoint backend pentru istoricul meciurilor
- [ ] **Polls UI** în ChatPage — butonul de poll există, nu deschide nimic
- [ ] **Share invite link** — generat din match ID, nu e implementat

---

## Flux demo (pentru prezentare)

```
1. Înregistrare 2 conturi cu sporturi diferite (ex: ambii Basketball)
2. Ambii apasă "Yes, I'm in" pe Dashboard
3. POST /api/matches/trigger (dev endpoint) → grup format
4. Ambii primesc meci → confirmă din MatchDetailPage
5. Căpitanul intră în chat → coordonează locație
6. Creare eveniment manual din CreateEventPage
7. Se vede în DashboardPage → Nearby events
```

---

## Cum rulezi local

```bash
# Prerechiziți: Node 20+, PostgreSQL, Redis, pnpm

# 1. Instalare dependențe
pnpm install

# 2. Pornire servicii (Docker sau local Homebrew)
brew services start postgresql@16
brew services start redis

# 3. Migrații + seed
cd apps/api
npx prisma migrate dev
pnpm prisma:seed

# 4. Pornire dev servers
cd ../..
pnpm dev
# Backend: http://localhost:3001
# Frontend: http://localhost:5173
```

---

## Variabile de mediu necesare

**`apps/api/.env`**
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/showup2move"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
PORT=3001
CLIENT_URL="http://localhost:5173"

# Opționale (AI / integrări)
OPENAI_API_KEY="sk-..."
CLOUDINARY_URL="cloudinary://..."
```

**`apps/web/.env`**
```env
VITE_API_URL="http://localhost:3001"
VITE_SOCKET_URL="http://localhost:3001"
```
