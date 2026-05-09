# 🎨 ShowUp2Move — Design Brief

> This document is intended for an AI design tool (Claude, Figma AI, etc.) to generate UI/UX for the ShowUp2Move platform.
> Read every section before generating any screens.

---

## 🧠 Brand Identity

### App Name
**ShowUp2Move**

### Tagline
*"Find your game. Just show up."*

### Brand Personality
- **Energetic** — movement, momentum, action
- **Social & Warm** — community-driven, not cold or corporate
- **Effortless** — the whole app is about removing friction
- **Modern & Athletic** — clean but dynamic, not overly techy

### Tone of Voice
- Direct, punchy, like a coach or a friend texting you
- Short sentences. Action verbs.
- Examples: "You're in.", "Your crew is ready.", "One tap. Let's go."

---

## 🎨 Visual Identity

### Color Palette

| Role | Color | Hex |
|---|---|---|
| Primary (electric green) | Bright lime / neon green | `#B5FF47` |
| Background (dark) | Near-black charcoal | `#0E0E0E` |
| Surface (cards) | Dark gray | `#1A1A1A` |
| Surface elevated | Slightly lighter gray | `#252525` |
| Border / divider | Subtle | `#2E2E2E` |
| Text primary | Off-white | `#F0F0F0` |
| Text secondary | Medium gray | `#8A8A8A` |
| Accent (warm) | Electric orange | `#FF6B35` |
| Success | Bright green | `#22C55E` |
| Error / Decline | Red | `#EF4444` |
| Pending / Neutral | Muted yellow | `#F59E0B` |

**Theme: Dark mode first.** High contrast. The neon green primary pops against the dark background like stadium lights.

### Typography

| Role | Font | Weight |
|---|---|---|
| Display / Hero | **Bebas Neue** or **Barlow Condensed Black** | 900 |
| Headlines (H1–H3) | **Sora** or **Plus Jakarta Sans** | 700–800 |
| Body text | **Inter** or **DM Sans** | 400–500 |
| Labels / Badges | **Sora** | 600 |
| Numbers / Stats | **Bebas Neue** | 400 |

Font scale:
- Hero text: 56–72px (uppercase, tight letter-spacing)
- H1: 32px
- H2: 24px
- H3: 18px
- Body: 15–16px
- Small/label: 12–13px

### Iconography
- Use **Phosphor Icons** or **Lucide React** — clean, modern, rounded corners
- Icons filled for active states, outline for inactive
- Sport icons: emoji-based OR custom illustrated icons (football, basketball, tennis racket, etc.)

### Border Radius
- Cards: `16px`
- Buttons: `12px` (pill-style for CTAs: `9999px`)
- Inputs: `12px`
- Avatars: `50%` (circle)
- Tags/badges: `999px`

### Shadows & Depth
- Cards use subtle inner glow + drop shadow: `0 4px 24px rgba(0,0,0,0.4)`
- Active/selected elements: `0 0 0 2px #B5FF47` (green ring)
- Captain badge: glowing green ring around avatar

### Motion & Animation
- Page transitions: slide up (300ms ease-out)
- Match found: pulsing green glow animation on notification
- "ShowUpToday?" card: bounces in from bottom
- Buttons: scale(0.97) on press, scale(1.03) on hover
- Chat messages: slide in from left (others) or right (you)
- Stats numbers: count-up animation
- Captain crown: animated sparkle on assignment

---

## 📱 Screen Inventory

Design the following screens in mobile-first (375px wide). Also design desktop layout where noted.

---

### 1. Onboarding / Auth

#### 1a. Welcome / Splash Screen
- Full screen dark background
- Large sport illustration or collage (silhouettes of players)
- App name "SHOW UP 2 MOVE" in Bebas Neue, large, stacked
- Tagline below in smaller body text
- Two CTAs: **"Get Started"** (primary/green) and **"Sign In"** (ghost/outline)
- Subtle animated background (particles, moving gradient, or subtle sport pattern)

#### 1b. Registration
- Minimal form: Name, Email, Password
- Continue with Google / Apple (optional, secondary)
- Progress indicator (step 1 of 3)
- Dark card on dark background

#### 1c. Sport Preferences Setup (Onboarding Step 2)
- Header: "What do you play?"
- Grid of sport cards: each has an icon/emoji + sport name
- Multi-select: selected cards get green border + checkmark
- Sports: Football, Basketball, Tennis, Volleyball, Running, Cycling, Swimming, Badminton, Rugby, Table Tennis
- Skill level selector per selected sport (3 pills: Beginner / Intermediate / Advanced)
- Bottom CTA: "Next →"

#### 1d. Profile Setup (Onboarding Step 3)
- Avatar upload (circle, tap to upload, shows camera icon overlay)
- Short bio textarea: placeholder "Tell your future teammates about you..."
- Location permission request (inline, not OS popup yet)
- City field fallback if no GPS
- CTA: "Let's Go →"

---

### 2. Home / Dashboard (Most Important Screen)

**This is the main screen. It should feel like opening a sports app on game day.**

Layout (top to bottom):
```
┌─────────────────────────────────────────┐
│  Avatar  "Hey Chiril 👋"    🔔  (notifs) │
├─────────────────────────────────────────┤
│                                         │
│   ╔═══════════════════════════════╗     │
│   ║   SHOW UP TODAY?              ║     │
│   ║   "Ready to play today?"      ║     │
│   ║                               ║     │
│   ║   [ ✓ YES, I'M IN ]  [ No ]   ║     │
│   ╚═══════════════════════════════╝     │
│   (This card is the hero — big, bold)   │
│                                         │
├─────────────────────────────────────────┤
│  YOUR SPORTS  →                         │
│  ⚽ Football · Intermediate             │
│  🏀 Basketball · Advanced               │
├─────────────────────────────────────────┤
│  ACTIVE MATCH (if exists)               │
│  ┌─────────────────────────────────┐   │
│  │ 🏀 Basketball  ·  8 players     │   │
│  │ Status: Waiting for confirm     │   │
│  │ [  View Match  ]                │   │
│  └─────────────────────────────────┘   │
├─────────────────────────────────────────┤
│  NEARBY EVENTS  →                       │
│  [Event Card] [Event Card]  (scroll H)  │
├─────────────────────────────────────────┤
│  YOUR STATS                             │
│  12 Matches · 3 Sports · 7-day Streak   │
└─────────────────────────────────────────┘
```

**ShowUpToday card details:**
- Full-width card, prominent
- Green gradient border when status is YES
- "YES, I'M IN" button: large, pill-shaped, filled green
- "Not today" button: small, ghost/text style
- When YES is selected: card changes to confirmation state with a green pulse

---

### 3. Match Screen

#### 3a. Match Found (Notification / Full Screen Modal)
- Full-screen takeover with dark overlay
- Sport icon + "MATCH FOUND!" in large Bebas
- Sport name, player count, skill levels
- Row of member avatars (circular, overlapping)
- Countdown timer: "Confirm in 14:32"
- Two big buttons:
  - **"I'M IN ✓"** — fills green
  - **"Skip"** — ghost
- Subtle pulsing green glow animation

#### 3b. Match Detail
- Sport + group size header
- Member list: avatar + name + sport skill level badge + confirm status (green check / clock)
- Captain highlighted: green crown icon + name + "Captain" badge
- Status bar: "X of Y confirmed"
- Chat preview (last message)
- Action buttons: "Go to Chat", "View Event"

---

### 4. Group Chat

#### 4a. Chat Screen
- Standard chat UI, dark theme
- My messages: right-aligned, green bubble
- Others' messages: left-aligned, dark gray bubble with avatar
- System messages: centered, small italic text in secondary color (e.g., "👑 Chiril is now the captain")
- Input bar: dark background, rounded, send icon in green
- At top: group name + member count + sport icon

#### 4b. Poll in Chat
- Poll appears as a special card in chat flow
- Question text, radio options
- Progress bars showing vote % after voting
- Footer: "X of Y voted · Closes in 2h"
- Winner announced as system message with confetti

---

### 5. Event Screen

#### 5a. Event Details
- Hero image area OR sport illustration
- Sport icon + title (e.g., "Basketball · Sunday 15:00")
- Location: venue name + map preview (static map thumbnail)
- Weather widget: temperature + condition icon
- Member list (compact avatars)
- Captain info
- Status badge (Pending / Confirmed / Completed)
- "Get Directions" button (opens Maps)

#### 5b. Venue Search (Captain View)
- Search bar at top
- List of venues: name, distance, type, estimated cost/hour
- Each venue has a small map pin icon and "Select" button
- Filter chips: distance, price, indoor/outdoor

#### 5c. Create Manual Event
- Form: Sport (dropdown), Title, Date+Time, Location (map picker), Max Players, Public/Private
- Preview card at bottom (live preview as user types)

---

### 6. Profile Screen

- Large circular avatar at top (center)
- Name + username
- City + member since
- Bio text
- Sports grid: sport icon + name + skill pill
- Stats row: Matches · Sports · Streak · Points
- Achievements section: grid of achievement badges (earned = full color, locked = grayscale)
- Edit button: top right

---

### 7. Explore / Nearby Events (Map View)

- Full-screen map (dark map style — Google Maps dark mode)
- Floating search/filter bar at top
- Map pins: sport emoji pins (⚽🏀🎾)
- Bottom sheet: scrollable list of nearby events
- Filter: sport type, distance, date

---

### 8. Notifications Panel

- Notification items with icon + title + time
- Types have distinct icons:
  - 🎯 Match Found (green)
  - 👑 Captain Assigned (gold)
  - 📍 Event Confirmed (blue)
  - ⏰ Reminder (orange)
  - 💬 New Message (purple)
- Unread = bold, has green left border accent
- Read = dimmed

---

### 9. Achievements / Gamification Screen

- Page title "YOUR ACHIEVEMENTS" in Bebas
- Total points displayed (large number, count-up animation)
- Progress to next level (XP bar)
- Achievement grid:
  - Each card: icon (emoji or illustrated) + name + points + description
  - Earned: full color + green border glow
  - Locked: grayscale + lock icon

---

## 🧩 Component Library

Design these reusable components:

### Buttons
- **Primary** — filled green, white text, pill-shaped (CTA)
- **Secondary** — dark filled, white text, rounded
- **Ghost/Outline** — transparent, green border, green text
- **Danger** — red variant
- **Icon Button** — circle, dark background

### Cards
- **Sport Card** — icon + name, selectable (green border when active)
- **Event Card** — sport + time + location + player count + status badge
- **Member Card** — avatar + name + sport badge + confirm status
- **Match Card** — sport + count + status + CTA

### Badges / Pills
- Skill level: `BEGINNER` (gray), `INTERMEDIATE` (blue), `ADVANCED` (green)
- Match status: `FORMING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`
- `CAPTAIN` badge: gold with crown icon
- Sport tag: colored by sport

### Avatar
- Circle crop
- Size variants: xs (24px), sm (32px), md (48px), lg (80px), xl (120px)
- Fallback: initials on colored background
- Captain: outer green glow ring

### Input Fields
- Dark fill, subtle border
- Focus: green border
- Error: red border + error text below
- With icon prefix/suffix

### Bottom Sheet
- Dark background, rounded top corners (24px)
- Handle bar at top
- Used for: venue selection, poll details, event preview

### Toast / Snackbar
- Bottom center, slide up
- Dark with left colored accent
- Types: success (green), error (red), info (blue)

---

## 📐 Layout & Spacing

- Base unit: 4px
- Common spacings: 8, 12, 16, 20, 24, 32, 48px
- Page horizontal padding: 16–20px
- Bottom navigation bar height: 64px
- Safe area insets: respect notch + home indicator

---

## 🗺️ Navigation Structure

```
Bottom Tab Bar (4 items):
  🏠 Home       → Dashboard (ShowUpToday, active match, nearby events)
  🔍 Explore    → Map + nearby events list
  💬 Chat       → All group chats
  👤 Profile    → Own profile + achievements

  + Floating Action Button (optional): "Create Event" (📅 icon, green)
```

---

## 📲 Responsive Breakpoints

| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | 375–430px | Single column, bottom nav |
| Tablet | 768px | Two-column cards, side nav |
| Desktop | 1280px+ | Full sidebar, wider content, map split view |

---

## 🎯 Design Priorities

1. **Home screen** — most important, must feel exciting and easy
2. **ShowUpToday card** — the key interaction, must be unmissable
3. **Match Found screen** — high emotion moment, make it feel epic
4. **Group Chat** — clean and fast
5. **Map view** — functional and clear
6. Everything else supports these 5

---

## ✅ Deliverables Expected from Design Tool

- [ ] All 9 main screens in mobile (375px)
- [ ] Home + Explore in desktop (1280px)
- [ ] Component library page
- [ ] Color + typography style guide
- [ ] Icon set selection
- [ ] Prototype connections: Home → ShowUpToday → Match Found → Chat
- [ ] Dark mode only (primary)
- [ ] Export assets: icons, sport illustrations, avatar placeholders
