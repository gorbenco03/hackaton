# ShowUp2Move

> *"Tap once. Play tonight."*

ShowUp2Move elimina cel mai mare obstacol din sportul recreativ: **gasirea oamenilor cu care sa joci**. O singura apasare de buton dimineata si seara te gasesti pe teren cu jucatori compatibili, la distanta de mers pe jos.

---

## Problema pe care o rezolvam

Ai vrut sa joci fotbal sambata, dar nu ai gasit 10 oameni disponibili. Ai scris in 4 grupuri de WhatsApp, ai primit 3 raspunsuri, 2 s-au razgandit si pana la urma nu s-a mai intamplat nimic.

**ShowUp2Move automatizeaza tot acest proces.**

---

## Cum functioneaza — Fluxul principal

```
1. PROFIL       → Alegi sporturile tale + nivel de skill
2. SHOW UP      → Dai "Yes, I'm in" in fiecare zi in care esti disponibil
3. MATCHING     → AI-ul te grupeaza automat cu jucatori compatibili din zona
4. CONFIRMARE   → Accepti sau refuzi in 30 de minute
5. CAPITAN      → Un jucator e ales automat capitan
6. ORGANIZARE   → Capitanul alege locul si ora, grupul voteaza prin poll
7. JOACA        → Apari pe teren
```

---

## Functionalitati principale

### Show Up Today
Mecanismul central al aplicatiei. In fiecare zi utilizatorul raspunde la o singura intrebare: **"Joci azi?"**. Daca are mai multe sporturi, i se arata un selector vizual (fotbal, tenis, baschet etc.) inainte sa confirme. Raspunsul expira la miezul noptii.

### Matching Engine cu AI
Cand se declanseaza ciclul de matching (automat la fiecare 15 minute sau manual in demo):
1. Colecteaza toti utilizatorii disponibili pentru fiecare sport
2. Ii filtreaza in clustere geografice (raza 15 km, algoritm Haversine)
3. Calculeaza un **scor de compatibilitate 0-100** pentru fiecare pereche de jucatori (prin Claude AI)
4. Selecteaza grupul optim prin algoritm greedy bazat pe scoruri
5. Trimite notificari + mesaj real-time (Socket.io) tuturor membrilor gasiti

### Confirmare si Captain
Dupa formare, membrii au **30 de minute** sa confirme. Daca sunt suficienti confirmati:
- Un capitan e ales aleator dintre cei confirmati
- Se creeaza automat un **Event** in aplicatie
- Se deblocheaza **achievement-uri** ("First Match!", "First Captain!")
- Capitanul primeste notificare speciala cu responsabilitatile sale

### Chat de grup + Polls
Fiecare match are un **chat real-time** (Socket.io) creat automat. In chat, capitanul sau oricine poate crea **poll-uri** pentru:
- Alegerea locatiei (VENUE poll — optiunile vin din lista de venue-uri)
- Alegerea orei (TIME poll)
- Orice alta decizie a grupului

### Venue Discovery
Pagina de venue-uri combina trei surse:
1. **Google Places API** — venue-uri reale din zona, cu rating si disponibilitate
2. **Venue-uri custom** — oricine poate adauga un teren nou (formular cu adresa, coordonate, pret/ora, tags)
3. **Fallback static** — venue-uri cu coordonate reale (pentru demo fara cheie Google)

Harta este **Leaflet.js** cu tile-uri CARTO dark (implementare directa cu useRef, fara react-leaflet, pentru compatibilitate maxima cu React 18).

### Weather-Aware Recommendations
La deschiderea paginii de venue-uri, se face un request la **OpenWeatherMap**. Daca prognoza contine "rain", "storm" sau "snow":
- Apare un banner portocaliu de avertizare
- Venue-urile cu tag "Indoor" sunt sortate primele automat

### Explorare Evenimente Publice
Pagina Explore arata toate evenimentele publice din zona (filtrate geographic). Oricine poate:
- Filtra dupa sport, timp (azi/maine/saptamana), distanta
- Da **Join** la un eveniment direct din pagina de detalii
- Vedea numarul de locuri ramase in timp real

### Calendar Integration
Din pagina unui eveniment sau a unui match confirmat, utilizatorul poate descarca un fisier **.ics** compatibil cu Google Calendar, Apple Calendar si Outlook. Include titlu, ora, locatie si descriere.

### Achievements
Sistem de badge-uri deblocate automat la actiuni cheie:

| Badge | Descriere | Puncte |
|---|---|---|
| First Match! | Prima participare confirmata | 10 |
| First Captain | Prima data capitan | 15 |
| 3-Day Streak | 3 zile consecutive | 20 |
| Week Warrior | 7 zile consecutive | 50 |
| All-Rounder | 3 sporturi diferite jucate | 30 |
| Regular | 10 meciuri completate | 40 |

### Profil cu AI Bio Analysis
La setup-ul profilului, utilizatorul poate:
- Scrie o bio libera ("Joc fotbal de 10 ani, ocazional tenis")
- Apasa **"AI detect sports from bio"** — Claude analizeaza textul si returneaza sporturile detectate
- Incarca o **poza de profil** — Claude analizeaza imaginea si detecteaza echipamente/activitati sportive vizibile
- Folosi detectia automata de locatie (Nominatim reverse geocoding)

---

## Arhitectura Tehnica

```
+-----------------------+         +--------------------------+
|   React 18 + Vite     |<------->|   Express + TypeScript   |
|   TypeScript          |  REST   |   Node.js backend        |
|   Zustand (state)     |  + WS   |                          |
|   React Query v5      |         |   +------------------+   |
|   Leaflet.js          |         |   |  Prisma ORM      |   |
+-----------------------+         |   |  PostgreSQL       |   |
                                  |   +------------------+   |
                                  |   +------------------+   |
                                  |   |  Redis + BullMQ  |   |
                                  |   |  (queue + cache) |   |
                                  |   +------------------+   |
                                  |   +------------------+   |
                                  |   |  Socket.io       |   |
                                  |   |  (real-time)     |   |
                                  |   +------------------+   |
                                  +--------------------------+
                                                |
                         +--------------------+-+-------------------+
                         v                    v                     v
                  +-------------+    +--------------+    +------------------+
                  | Anthropic   |    | OpenWeather  |    |   Cloudinary     |
                  | Claude API  |    |    API       |    |  (avatar upload) |
                  +-------------+    +--------------+    +------------------+
```

### Stack complet

| Layer | Tehnologie |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | CSS custom properties (dark theme), zero framework CSS |
| State | Zustand (auth), React Query v5 (server state) |
| Maps | Leaflet.js + CARTO dark tiles (plain, fara react-leaflet) |
| Backend | Node.js, Express, TypeScript |
| ORM | Prisma 5 + PostgreSQL |
| Cache | Redis (ioredis) |
| Queue | BullMQ (job scheduling) |
| Real-time | Socket.io |
| AI | Anthropic Claude (claude-haiku-4-5-20251001) |
| Auth | JWT access + refresh tokens |
| Storage | Cloudinary (avatare) |
| Weather | OpenWeatherMap API |

---

## Integrarea AI — Detalii Tehnice

Toate apelurile AI folosesc **claude-haiku-4-5-20251001** (Anthropic), cel mai rapid si eficient model Claude.

### 1. Analiza Bio (Text → Sporturi)

```
Input:  "Joc fotbal de 10 ani, ocazional tenis, mi-ar placea sa incerc rugby"
Prompt: Extrage sporturile din aceasta bio. Returneaza JSON array din lista predefinita.
Output: ["Football", "Tennis", "Rugby"]
```

Folosit in: ProfileSetupPage, butonul "AI detect sports from bio"

### 2. Analiza Poza de Profil (Imagine → Sporturi)

```
Input:  poza de profil (base64 JPEG/PNG)
Prompt: Analizeaza imaginea. Identifica echipamente sportive, imbracaminte, venue-uri.
        Returneaza JSON array de sporturi din lista predefinita.
Output: ["Basketball"]
```

Claude primeste imaginea encoded base64 ca `image/jpeg` sau `image/png` in mesajul multimodal.

### 3. Scor de Compatibilitate (User A + User B → 0-100)

```
Input:  { sports: [...], bio: "..." } pentru ambii utilizatori
Prompt: Scoreaza compatibilitatea sportiva 0-100. Considera: sporturi comune,
        nivel de skill similar, personalitate din bio. Returneaza DOAR un numar.
Output: 78
```

- **Cached in Redis 24h** per pereche de utilizatori (cheia: MD5 al ID-urilor sortate)
- Fallback heuristic daca API-ul esueaza: `50 + 10 * sporturi_comune`
- Rulat pentru fiecare pereche din cluster → O(n²) apeluri, ameliorat de cache

### 4. Motivational Match Tip

```
Input:  sport="Football", memberCount=8
Prompt: Scrie un mesaj motivational de 1 propozitie, fara emoji, pentru grupul de jucatori.
Output: "Eight players, one goal — leave everything on the pitch tonight!"
```

### De ce Claude Haiku?
- Latenta sub 1 secunda per apel (critic pentru UX in matching real-time)
- Cost eficient pentru volume de scoruri de compatibilitate
- Suport nativ multimodal (text + imagini in acelasi API)
- Output JSON predictibil si usor de parseiat

---

## Modelul de Date (Schema Prisma)

```
User
  ├── UserSport[]        (sport + skill: BEGINNER/INTERMEDIATE/ADVANCED)
  ├── Availability[]     (YES/NO pe data, expira la miezul noptii)
  ├── GroupMember[]      → Match (rol: CAPTAIN/MEMBER, status: PENDING/CONFIRMED/DECLINED)
  ├── EventParticipant[] → Event (join la evenimente publice standalone)
  ├── UserAchievement[]  → Achievement
  └── Notification[]

Match
  ├── status: FORMING → CONFIRMED → EVENT_SET → COMPLETED/CANCELLED
  ├── GroupMember[]   (cu window de confirmare de 30 min)
  ├── Event?          (creat automat la confirmare)
  ├── Chat → Message[] (real-time via Socket.io)
  └── Poll[] → PollVote[]

Event
  ├── Legat de Match (auto-creat) SAU standalone (creat manual din Explore)
  ├── EventParticipant[] (join public)
  ├── venueName, latitude/longitude, scheduledAt, durationMins
  └── status: PENDING → CONFIRMED → COMPLETED/CANCELLED
```

---

## Matching Engine — Algoritm pas cu pas

```typescript
async runMatchingCycle() {
  for (const sport of allSports) {

    // 1. Gaseste candidati eligibili
    const candidates = users.where({
      availability: { today: YES },           // a zis ca vine azi
      sportProfiles: { includes: sport },     // joaca sportul curent
      groupMembers: { none: { activeMatch } } // nu e deja intr-un match activ
    })

    if (candidates.length < sport.minPlayers) continue

    // 2. Clusterizeaza geographic (Haversine great-circle distance, raza 15km)
    const clusters = clusterByProximity(candidates, radiusKm=15)

    for (const cluster of clusters) {
      if (cluster.length < sport.minPlayers) continue

      // 3. Matrice de compatibilitate AI — apel Claude pentru fiecare pereche
      const scores = await computeCompatibilityMatrix(cluster) // O(n^2)

      // 4. Greedy selection — porneste cu primul user, adauga cel cu scor mediu maxim
      const group = greedyGroupSelect(cluster, scores, sport.maxPlayers)

      // 5. Creeaza match in DB + notifica via Socket.io + push notification
      const match = await createMatch(sport.id, group)
      io.to(`user:${userId}`).emit('match_found', { match, members })
    }
  }
}
```

**Complexitate:** O(n²) pentru matricea de compatibilitate, dar Redis cache reduce la O(perechi_noi) la rulari repetate.

**Fallback geografic:** Utilizatorii fara coordonate primesc locatia default (centrul orasului) si sunt inclusi in cel mai apropiat cluster.

---

## API Endpoints Principale

| Method | Endpoint | Descriere |
|---|---|---|
| POST | `/api/auth/register` | Inregistrare |
| POST | `/api/auth/login` | Login |
| GET | `/api/availability/today` | Status disponibilitate azi |
| POST | `/api/availability/today` | Seteaza YES/NO |
| POST | `/api/matches/trigger` | Declanseaza matching manual (dev/demo) |
| GET | `/api/matches/active` | Match-ul activ al userului curent |
| POST | `/api/matches/:id/confirm` | Confirma participarea |
| POST | `/api/matches/:id/decline` | Refuza participarea |
| GET | `/api/events/nearby` | Evenimente publice in zona |
| POST | `/api/events` | Creeaza eveniment manual |
| POST | `/api/events/:id/join` | Intra intr-un eveniment |
| POST | `/api/events/:id/leave` | Iesi din eveniment |
| GET | `/api/venues/search` | Cauta venue-uri (Google Places) |
| GET | `/api/venues/custom` | Venue-uri adaugate manual |
| POST | `/api/venues` | Adauga venue nou |
| POST | `/api/users/me/analyze-bio` | AI analiza bio text |
| GET | `/api/weather` | Prognoza meteo (OpenWeatherMap) |
| GET | `/api/notifications` | Notificari utilizator |

---

## Setup Local

### Prerequisite
- Node.js 18+, pnpm, PostgreSQL 14+, Redis 7+

### Instalare
```bash
git clone <repo> && cd showup2move
pnpm install

# Configureaza variabilele de mediu
cp apps/api/.env.example apps/api/.env
# Editeaza .env cu cheile tale API

# Initializeaza baza de date
cd apps/api
npx prisma db push
npx tsx src/prisma/seed.ts        # sporturi + achievements
npx tsx src/prisma/seed-demo.ts   # 8 useri demo in Timisoara

# Porneste aplicatia
pnpm dev   # API pe :3001 + Web pe :5173
```

### Variabile de mediu necesare
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/showup2move"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="..."
JWT_REFRESH_SECRET="..."
ANTHROPIC_API_KEY="sk-ant-..."
OPENWEATHER_API_KEY="..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
```

---

## Demo Script — Pitch Live (10 minute)

### Conturi demo (Timisoara, parola: `password123`)

| Email | Sporturi | Nivel |
|---|---|---|
| alex@demo.com | Football, Running | Intermediate |
| cosmin@demo.com | Football | Advanced |
| mihai@demo.com | Football, Basketball | Advanced |
| ioana@demo.com | Volleyball, Football | Intermediate |
| bogdan@demo.com | Basketball, Football | Intermediate |
| maria@demo.com | Tennis, Running | Intermediate |
| elena@demo.com | Badminton, Tennis | Intermediate |
| andreea@demo.com | Running, Cycling | Intermediate |

Toti au **availability YES** pentru azi, Timisoara (lat/lng reale).

### Scenariul recomandat

**1. Landing + Onboarding (1 min)**
- Arata landing page-ul
- Login: `alex@demo.com` / `password123`
- Arata dashboard-ul cu "Show Up Today" hero

**2. AI Bio Analysis (1 min)**
- Mergi la Profile → Edit profile
- Scrie in bio: *"Joc fotbal de 5 ani, iubesc tenisul, mai incerc si baschet"*
- Apasa "AI detect sports from bio"
- Claude extrage automat ["Football", "Tennis", "Basketball"]

**3. Matching Engine (2 min)**
- Dashboard → "⚡ Trigger Matching Engine" (buton dev tools)
- Se grupeaza: Alex + Cosmin + Mihai + Ioana + Bogdan = 5 jucatori de Football
- Apare "Match Found!" in notificari si banner pe dashboard

**4. Confirmare + Captain (2 min)**
- Click "View Match" → pagina match-ului
- "Yes, I'm in" → confirma participarea
- Deschide incognito cu `cosmin@demo.com` → confirma si el
- Dupa ambele confirmari: capitan asignat automat, event creat

**5. Venue + Poll (2 min)**
- Ca capitan: "Choose Venue" → harta Leaflet cu venue-uri reale
- Arata weather banner (conditii meteo)
- "Suggest to group" → poll creat automat in chat
- Deschide Chat → arata poll-ul cu optiunile de venue

**6. Event Public + Join (1 min)**
- Explore → evenimentul creat e vizibil
- Din incognito (alt cont): "Join event"
- Numarul de locuri se actualizeaza live

**7. Calendar + Achievements (1 min)**
- EventPage → "Add to calendar" → download .ics
- ProfilePage → sectiunea Achievements: "First Match!" si "First Captain!" deblocate

---

## De ce ShowUp2Move?

| | |
|---|---|
| **Problema reala** | Coordonarea pentru sport recreativ pierde 30+ minute per sesiune in medie |
| **AI cu impact real** | Claude nu e decorativ — determina cine joaca cu cine prin scor de compatibilitate |
| **UX minimal** | 1 click pe zi. Restul e automat. Zero WhatsApp necesar |
| **Stack modern** | React 18, Prisma, BullMQ, Socket.io, Anthropic SDK |
| **Scalabil** | Queue-based matching, Redis cache, clusterizare geografica |
| **Demo complet** | 8 useri reali, date reale, flux end-to-end demonstrabil live in 10 minute |
