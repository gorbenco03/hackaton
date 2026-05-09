# 🏗️ ShowUp2Move — Architecture Document

---

## 1. System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│   React (Vite) Web App   ←→   Socket.io Client                 │
└────────────────────┬────────────────────────────────────────────┘
                     │ HTTPS / WSS
┌────────────────────▼────────────────────────────────────────────┐
│                      API LAYER (Express + TS)                   │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  REST Routes  │  │ Socket.io    │  │   Background Jobs    │  │
│  │  /auth       │  │ Server       │  │   (BullMQ)           │  │
│  │  /users      │  │              │  │   - Match cron       │  │
│  │  /matches    │  │  chat rooms  │  │   - Notifications    │  │
│  │  /events     │  │  match events│  │   - ShowUpToday      │  │
│  │  /venues     │  │  availability│  │   - Cleanup jobs     │  │
│  │  /groups     │  └──────────────┘  └──────────────────────┘  │
│  └──────────────┘                                               │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  Auth MW     │  │  Validation  │  │   Error Handler      │  │
│  │  (JWT)       │  │  (Zod)       │  │                      │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────┬───────────┬──────────────┬──────────────┬────────────────┘
      │           │              │              │
┌─────▼──┐  ┌────▼────┐  ┌──────▼──────┐  ┌───▼────────────┐
│Postgres│  │  Redis  │  │  Cloudinary │  │  External APIs │
│(Prisma)│  │         │  │  (uploads)  │  │  OpenAI        │
│        │  │sessions │  │             │  │  Google Places │
│        │  │queue    │  │             │  │  Google Maps   │
│        │  │cache    │  │             │  │  OpenWeather   │
└────────┘  └─────────┘  └─────────────┘  └────────────────┘
```

---

## 2. Database Schema (PostgreSQL + Prisma)

### Users & Auth

```prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  passwordHash  String
  name          String
  username      String   @unique
  bio           String?
  avatarUrl     String?
  latitude      Float?
  longitude     Float?
  city          String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  // Relations
  sportProfiles  UserSport[]
  availability   Availability[]
  groupMembers   GroupMember[]
  messages       Message[]
  createdEvents  Event[]
  votes          PollVote[]
  achievements   UserAchievement[]
  notifications  Notification[]
}

model UserSport {
  id         String     @id @default(cuid())
  userId     String
  sportId    String
  skillLevel SkillLevel @default(BEGINNER)
  user       User       @relation(fields: [userId], references: [id])
  sport      Sport      @relation(fields: [sportId], references: [id])

  @@unique([userId, sportId])
}

enum SkillLevel {
  BEGINNER
  INTERMEDIATE
  ADVANCED
}
```

### Sports

```prisma
model Sport {
  id           String      @id @default(cuid())
  name         String      @unique   // "Football", "Basketball", "Tennis"
  icon         String?               // emoji or icon name
  minPlayers   Int
  maxPlayers   Int
  description  String?
  
  userSports   UserSport[]
  matches      Match[]
  events       Event[]
}
```

### Availability

```prisma
model Availability {
  id          String           @id @default(cuid())
  userId      String
  date        DateTime         // day this applies to (UTC midnight)
  status      AvailabilityStatus
  respondedAt DateTime         @default(now())
  expiresAt   DateTime         // end of the day
  
  user        User             @relation(fields: [userId], references: [id])

  @@unique([userId, date])
}

enum AvailabilityStatus {
  YES
  NO
  PENDING
}
```

### Matching & Groups

```prisma
model Match {
  id          String      @id @default(cuid())
  sportId     String
  status      MatchStatus @default(FORMING)
  formedAt    DateTime    @default(now())
  confirmedAt DateTime?
  
  sport       Sport       @relation(fields: [sportId], references: [id])
  members     GroupMember[]
  event       Event?
  chat        Chat?
  polls       Poll[]
}

enum MatchStatus {
  FORMING         // collecting confirmations
  CONFIRMED       // all confirmed, needs event
  EVENT_SET       // event details decided
  COMPLETED       // match happened
  CANCELLED
}

model GroupMember {
  id              String            @id @default(cuid())
  matchId         String
  userId          String
  role            GroupRole         @default(MEMBER)
  confirmStatus   ConfirmStatus     @default(PENDING)
  confirmedAt     DateTime?
  
  match           Match             @relation(fields: [matchId], references: [id])
  user            User              @relation(fields: [userId], references: [id])

  @@unique([matchId, userId])
}

enum GroupRole {
  CAPTAIN
  MEMBER
}

enum ConfirmStatus {
  PENDING
  CONFIRMED
  DECLINED
}
```

### Events

```prisma
model Event {
  id            String      @id @default(cuid())
  title         String
  sportId       String
  createdById   String
  matchId       String?     @unique   // null = manual event
  
  venueName     String?
  venueAddress  String?
  latitude      Float?
  longitude     Float?
  
  scheduledAt   DateTime?
  durationMins  Int?        @default(90)
  maxPlayers    Int?
  
  isPublic      Boolean     @default(true)
  status        EventStatus @default(PENDING)
  
  weatherData   Json?       // cached weather snapshot
  
  sport         Sport       @relation(fields: [sportId], references: [id])
  createdBy     User        @relation(fields: [createdById], references: [id])
  match         Match?      @relation(fields: [matchId], references: [id])
}

enum EventStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
}
```

### Chat

```prisma
model Chat {
  id        String    @id @default(cuid())
  matchId   String    @unique
  createdAt DateTime  @default(now())
  
  match     Match     @relation(fields: [matchId], references: [id])
  messages  Message[]
}

model Message {
  id        String      @id @default(cuid())
  chatId    String
  userId    String?     // null = system message
  type      MessageType @default(TEXT)
  content   String
  metadata  Json?       // for system messages (poll created, event confirmed, etc.)
  createdAt DateTime    @default(now())
  
  chat      Chat        @relation(fields: [chatId], references: [id])
  user      User?       @relation(fields: [userId], references: [id])
}

enum MessageType {
  TEXT
  SYSTEM
  POLL
  EVENT_UPDATE
}
```

### Polls (Voting)

```prisma
model Poll {
  id          String     @id @default(cuid())
  matchId     String
  type        PollType
  question    String
  options     Json       // string[]
  closesAt    DateTime?
  resolved    Boolean    @default(false)
  winnerId    String?    // winning option index
  
  match       Match      @relation(fields: [matchId], references: [id])
  votes       PollVote[]
}

enum PollType {
  VENUE
  TIME
  CUSTOM
}

model PollVote {
  id          String  @id @default(cuid())
  pollId      String
  userId      String
  optionIndex Int
  
  poll        Poll    @relation(fields: [pollId], references: [id])
  user        User    @relation(fields: [userId], references: [id])

  @@unique([pollId, userId])
}
```

### Gamification

```prisma
model Achievement {
  id          String @id @default(cuid())
  key         String @unique   // "FIRST_MATCH", "STREAK_7", "SPORT_VARIETY_3"
  title       String
  description String
  icon        String
  points      Int    @default(0)
  
  userAchievements UserAchievement[]
}

model UserAchievement {
  id            String      @id @default(cuid())
  userId        String
  achievementId String
  earnedAt      DateTime    @default(now())
  
  user          User        @relation(fields: [userId], references: [id])
  achievement   Achievement @relation(fields: [achievementId], references: [id])

  @@unique([userId, achievementId])
}
```

### Notifications

```prisma
model Notification {
  id        String           @id @default(cuid())
  userId    String
  type      NotificationType
  title     String
  body      String
  data      Json?
  readAt    DateTime?
  createdAt DateTime         @default(now())
  
  user      User             @relation(fields: [userId], references: [id])
}

enum NotificationType {
  MATCH_FOUND
  MATCH_CONFIRMED
  CAPTAIN_ASSIGNED
  EVENT_CONFIRMED
  EVENT_REMINDER
  SHOW_UP_TODAY
  POLL_CREATED
  CHAT_MESSAGE
}
```

---

## 3. API Routes

### Auth
```
POST   /auth/register          - create account
POST   /auth/login             - login, set httpOnly cookie
POST   /auth/logout            - clear cookie
POST   /auth/refresh           - refresh access token
GET    /auth/me                - get current user
```

### Users
```
GET    /users/me               - get own profile
PUT    /users/me               - update profile
POST   /users/me/avatar        - upload profile photo (multipart)
GET    /users/me/sports        - get sport preferences
PUT    /users/me/sports        - update sport preferences
GET    /users/me/stats         - get stats (matches, achievements)
POST   /users/me/analyze-bio   - AI: extract sports from bio text
POST   /users/me/analyze-photo - AI: extract sports from profile photo
```

### Availability
```
POST   /availability/today     - set ShowUpToday (YES/NO)
GET    /availability/today     - get today's status
GET    /availability/week      - get this week's availability
PUT    /availability/:date     - set availability for specific date
```

### Matches
```
GET    /matches/active         - get current active match for user
GET    /matches/:id            - get match details
POST   /matches/:id/confirm    - confirm participation
POST   /matches/:id/decline    - decline (removed from group)
POST   /matches/trigger        - [DEV] manually trigger matching
```

### Groups / Chat
```
GET    /groups/:matchId/chat          - get chat messages (paginated)
POST   /groups/:matchId/chat          - send message
GET    /groups/:matchId/members       - get members with roles
GET    /groups/:matchId/polls         - get polls
POST   /groups/:matchId/polls         - create poll (captain only)
POST   /groups/:matchId/polls/:id/vote - vote on poll
```

### Events
```
GET    /events/nearby          - get nearby public events (lat/lng query params)
GET    /events/:id             - get event details
POST   /events                 - create manual event
PUT    /events/:id             - update event (creator/captain)
DELETE /events/:id             - cancel event
POST   /events/:id/join        - join manual event
```

### Venues
```
GET    /venues/search          - search Google Places (sport + location params)
GET    /venues/:placeId        - get venue details + price estimate
```

---

## 4. Socket.io Events

### Client → Server
```
join_group         { matchId }             - join match chat room
leave_group        { matchId }             - leave room
send_message       { matchId, content }    - send chat message
typing_start       { matchId }             - user typing indicator
typing_stop        { matchId }
```

### Server → Client
```
match_found        { match, members }      - new match formed
match_confirmed    { matchId }             - enough members confirmed
captain_assigned   { matchId, captainId }  - captain selected
new_message        { message }             - new chat message
user_typing        { userId, matchId }
event_created      { event }              - event details set
event_updated      { event }
poll_created       { poll }               - new voting poll
poll_resolved      { pollId, winner }     - poll result
notification       { notification }       - general push
```

---

## 5. Background Jobs (BullMQ)

### Match Queue — runs every 15 minutes
```
1. Find all users with availability = YES for today
2. For each sport:
   a. Cluster users by proximity (Haversine, 15km radius)
   b. Sort cluster by AI compatibility score
   c. Slice into groups respecting sport min/max
   d. Create Match + GroupMember records
   e. Emit match_found via Socket.io
   f. Create MATCH_FOUND notifications
   g. Schedule confirmation timeout (30 min)
```

### Confirmation Timeout — triggered 30 min after match formed
```
1. Check GroupMember confirmation statuses
2. Remove DECLINED/PENDING members
3. If remaining >= minPlayers → proceed (emit match_confirmed)
4. If remaining < minPlayers → cancel match, return confirmed users to pool
5. Randomly assign captain from confirmed members
6. Emit captain_assigned
7. Create system message in chat
```

### ShowUpToday Prompt — daily at 7:00 AM local time
```
1. Reset all availability statuses to PENDING
2. Create SHOW_UP_TODAY notification for all active users
3. Emit notification via Socket.io
```

### Event Reminder — triggered 2h before each event
```
1. Find all events scheduled within next 2h
2. For each member → create EVENT_REMINDER notification
3. Include weather snapshot in notification
```

### Cleanup — daily at 3:00 AM
```
1. Expire old PENDING availability records
2. Archive completed matches older than 30 days
3. Clear Redis cache keys for expired sessions
```

---

## 6. AI Integration

### 6.1 Bio Analysis (GPT-4o text)
```javascript
// POST /users/me/analyze-bio
// Input: user's bio text
// Output: array of sport names detected

const prompt = `
  Analyze this user profile description and extract sports or physical activities mentioned.
  Return ONLY a JSON array of sport names from this list: 
  [Football, Basketball, Tennis, Volleyball, Running, Cycling, Swimming, Badminton, Table Tennis, Rugby].
  If none found, return [].
  
  Profile: "${bio}"
`
// Response: ["Football", "Running"]
```

### 6.2 Photo Analysis (GPT-4o vision)
```javascript
// POST /users/me/analyze-photo
// Input: profile photo (base64)
// Output: array of sport names detected

const prompt = `
  Look at this profile photo. 
  Identify any sports equipment, sports clothing, sports venues, or athletic activities visible.
  Return ONLY a JSON array of sport names from: 
  [Football, Basketball, Tennis, Volleyball, Running, Cycling, Swimming, Badminton, Table Tennis, Rugby].
  If nothing sports-related is visible, return [].
`
```

### 6.3 Compatibility Scoring
```javascript
// Called during matching to rank candidates
// Input: two user profiles (bio, sports, skill levels)
// Output: compatibility score 0-100

const prompt = `
  Score the sports compatibility between these two users on a scale of 0-100.
  Consider: shared sports, skill level alignment, bio personality match.
  Return ONLY a number.
  
  User A: { sports: ${JSON.stringify(userA.sports)}, bio: "${userA.bio}" }
  User B: { sports: ${JSON.stringify(userB.sports)}, bio: "${userB.bio}" }
`
```

---

## 7. Matching Algorithm (Detailed)

```typescript
async function runMatchingCycle(sportId: string, date: Date) {
  // 1. Get available users for this sport
  const candidates = await prisma.user.findMany({
    where: {
      availability: { some: { date, status: 'YES' } },
      sportProfiles: { some: { sportId } }
    },
    include: { sportProfiles: true }
  });

  if (candidates.length < sport.minPlayers) return;

  // 2. Proximity clustering (Haversine)
  const clusters = clusterByProximity(candidates, radiusKm: 15);

  for (const cluster of clusters) {
    if (cluster.length < sport.minPlayers) continue;

    // 3. Compute pairwise compatibility (AI)
    const scores = await computeCompatibilityMatrix(cluster);

    // 4. Greedy group formation
    const group = greedyGroupSelect(cluster, scores, sport.maxPlayers);

    // 5. Create match
    await createMatch(sportId, group);
  }
}

function haversineKm(lat1, lon1, lat2, lon2): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
```

---

## 8. Redis Usage

```
Key                             TTL       Value
─────────────────────────────────────────────────────────
session:{userId}                7d        JWT refresh data
availability:{userId}:{date}    24h       YES/NO (cache)
match_queue:{sportId}           15min     candidate list
compatibility:{uid1}:{uid2}     1h        score (0-100)
typing:{matchId}:{userId}       3s        "1" (presence)
weather:{lat},{lng}             1h        JSON weather data
venues:{query_hash}             6h        Google Places results
```

---

## 9. Frontend State Management (Zustand)

```typescript
// Auth store
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (email, password) => Promise<void>;
  logout: () => void;
  updateProfile: (data) => Promise<void>;
}

// Availability store
interface AvailabilityStore {
  todayStatus: 'YES' | 'NO' | 'PENDING';
  setToday: (status) => Promise<void>;
}

// Match store
interface MatchStore {
  activeMatch: Match | null;
  members: GroupMember[];
  confirmStatus: ConfirmStatus;
  confirm: () => Promise<void>;
  decline: () => Promise<void>;
}

// Chat store
interface ChatStore {
  messages: Message[];
  sendMessage: (content) => void;
  typingUsers: string[];
}

// Notifications store
interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  markRead: (id) => void;
}
```

---

## 10. Security Considerations

- JWT stored in **httpOnly cookies** (not localStorage) — XSS safe
- Refresh token rotation on each use
- CORS configured to specific client origin
- Rate limiting on auth endpoints (express-rate-limit)
- Input validation on all routes (Zod schemas)
- File upload validation: type (image only) + size limit (5MB) + virus scan via Cloudinary
- SQL injection impossible via Prisma parameterized queries
- WebSocket authentication via cookie on handshake

---

## 11. Scalability Notes

- **Matching engine** can be extracted to separate microservice
- **Socket.io** can be scaled with Redis adapter (`socket.io-redis`)
- **BullMQ** jobs are idempotent and can run on separate workers
- **PostgreSQL** with read replica for heavy read queries
- **PostGIS** extension for proper geo queries at scale (replace Haversine)
- Horizontal scaling possible behind load balancer with sticky sessions or Redis sessions

---

## 12. Development Environment

```yaml
# docker-compose.yml
version: '3.8'
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: showup2move
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```
