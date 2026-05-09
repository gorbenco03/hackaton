# ShowUp2Move — Progress & Status

## Stare generala: DEMO-READY

---

## Functionalitati implementate

### Autentificare & Utilizatori
- [x] Register / Login cu JWT (access + refresh token)
- [x] 8 conturi demo Timisoara (alex, maria, bogdan, ioana, cosmin, elena, mihai, andreea @demo.com / password: `password123`)
- [x] Profiluri cu sport preferat, nivel, oras, coordonate GPS (Timisoara)

### Disponibilitate (I'm In)
- [x] Utilizatorul seteaza "I'm In" pentru un sport si o data
- [x] Stocat in DB ca UTC midnight (fix timezone bug Romania UTC+3)
- [x] Expira automat a doua zi

### Matching Engine (AI-powered)
- [x] BullMQ job care ruleaza la fiecare 15 minute
- [x] Trigger manual: `POST /api/matches/trigger`
- [x] Grupeaza useri cu acelasi sport + aceeasi data + proximitate geografica
- [x] Creeaza Match + grup de chat automat
- [x] Notifica membrii prin AI (Claude genereaza mesajul de bun venit)
- [x] Cache Redis pentru disponibilitati

### Events (Create & Explore)
- [x] Create event cu sport, locatie, data, max jucatori
- [x] Explore page cu filtru sport / timp / distanta
- [x] Join / Leave event (EventParticipant model)
- [x] Afisare numar locuri ramase
- [x] Harta SVG decorativa cu pin-uri

### Match Page (Captain View)
- [x] Detalii match: sport, membri, data
- [x] Chat de grup in timp real (polling)
- [x] AI Suggestions (Claude): recomandare teren, mesaj motivational, repartizare echipe
- [x] Buton "Choose Venue" → deschide VenuesPage

### Venues (Captain alege terenul)
- [x] Venue-uri reale din Google Places API (key configurat)
- [x] Fallback la 6 venue-uri reale din Timisoara cu coordonate GPS reale
- [x] Coordonate centrate pe orasul match-ului (media lat/lng a membrilor)
- [x] Weather API (OpenWeather) — daca ploua → indoor-urile apar primele
- [x] Badge "Real venues near you (Google Places)" cand API-ul functioneaza
- [x] Harta Leaflet interactiva (plain leaflet, fara react-leaflet)
- [x] Marcare venue pe harta la click + flyTo animat
- [x] Adauga venue custom (salvat in custom-venues.json)
- [x] "Suggest to group" → creeaza poll in grupul de chat

### Dashboard
- [x] Upcoming events ale utilizatorului
- [x] Active matches
- [x] Quick actions: Set availability, Create event, Explore

### Explore Page
- [x] Evenimente nearby bazate pe GPS
- [x] Filtre: sport, timp (azi/maine/saptamana), distanta (1/5/10km)
- [x] Cards cu info complet + Join button

---

## Stack tehnic

| Layer      | Tehnologie                             |
|------------|----------------------------------------|
| Frontend   | React 18 + Vite + TypeScript           |
| Styling    | CSS Variables (dark theme custom)      |
| State      | TanStack Query + Zustand               |
| Backend    | Node.js + Express + TypeScript         |
| DB         | PostgreSQL + Prisma ORM                |
| Cache      | Redis (BullMQ + query cache)           |
| AI         | Anthropic Claude (claude-sonnet-4-6)  |
| Maps       | Leaflet (plain, fara react-leaflet)    |
| Weather    | OpenWeather API                        |
| Venues     | Google Places API (Nearby Search)      |
| Auth       | JWT (access 15min + refresh 7d)        |
| Media      | Cloudinary                             |

---

## AI Use Cases (Claude claude-sonnet-4-6)

1. **Matching message** — la creare match, Claude genereaza mesajul de bun venit in grup
2. **Venue recommendation** — Captain apasa "Get AI Suggestion", Claude recomanda terenul optim bazat pe sport + vreme + buget
3. **Team split** — Claude imparte echipele echilibrat pe baza nivelului jucatorilor
4. **Motivational message** — Claude genereaza un mesaj de motivatie pentru grup inainte de meci

---

## API Keys configurate in .env

| Key                      | Status      |
|--------------------------|-------------|
| ANTHROPIC_API_KEY        | Configurat  |
| GOOGLE_PLACES_API_KEY    | Configurat  |
| OPENWEATHER_API_KEY      | Configurat  |
| CLOUDINARY_*             | Configurat  |
| DATABASE_URL             | PostgreSQL local |
| REDIS_URL                | Redis local |

---

## Conturi demo (toate cu password `password123`)

| Email              | Nume               | Sport principal |
|--------------------|--------------------|----------------|
| alex@demo.com      | Alexandru Ionescu  | Football       |
| maria@demo.com     | Maria Constantin   | Tennis         |
| bogdan@demo.com    | Bogdan Popa        | Basketball     |
| ioana@demo.com     | Ioana Dinu         | Volleyball     |
| cosmin@demo.com    | Cosmin Radu        | Football       |
| elena@demo.com     | Elena Marin        | Tennis         |
| mihai@demo.com     | Mihai Gheorghe     | Football       |
| andreea@demo.com   | Andreea Stan       | Basketball     |

Toti sunt in Timisoara cu coordonate GPS reale.

---

## Scenariul demo live (pas cu pas)

1. Login `alex@demo.com` + `elena@demo.com` (browsere diferite sau normal + incognito)
2. Ambii dau **"I'm In"** pentru acelasi sport (ex: Tennis) pe ziua de azi
3. `POST /api/matches/trigger` (sau asteapta 15 min)
4. Apare match-ul in Dashboard pentru ambii
5. Alex (captain) intra in match → vede membrii + chat
6. Alex apasa **"AI Suggestion"** → Claude recomanda teren + echipe
7. Alex apasa **"Choose Venue"** → harta Leaflet cu venue-uri reale din Timisoara
8. Vremea e afisata → daca ploua, indoor-urile sunt primele
9. Alex selecteaza un venue → **"Suggest to group"** → poll trimis in chat
10. Se deschide Explore → se vad toate evenimentele publice din zona
11. Un user face Join la un event → apare in participants

---

## Bugs rezolvate in aceasta sesiune

- [x] Timezone bug: disponibilitatea stocata UTC+3 nu se potrivea cu matching-ul UTC → fix setUTCHours
- [x] react-leaflet v5 crash (necesita React 19, proiect pe React 18) → rescris cu plain Leaflet + useRef
- [x] VenuesPage coordonate hardcodate Bucuresti → inlocuite cu centrul orasului match-ului
- [x] EventParticipant model lipsa → adaugat schema + db push + API join/leave + UI
- [x] authenticate vs requireAuth naming in venues routes
- [x] Matching nu mergea → debug via script, gasit timezone mismatch, flush Redis

---

## Ce mai poate fi imbunatatit (post-hackathon)

- Push notifications reale (WebPush / FCM)
- Plati integrate (Stripe) pentru rezervare teren
- Rating dupa meci
- Leaderboard / statistici jucatori
- Mobile app (React Native / Expo)
