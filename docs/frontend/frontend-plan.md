# Catinder — Frontend Plan

> Companion frontend docs:
> - [React Conventions](./react-conventions.md) — Coding standards, hooks rules, state, and error handling
> - [Visual & UI Design](./design.md) — Color palette, typography, animations, and screen mockups

## 1. Overview
The Catinder frontend is a single-page **React (Vite)** web application styled like a playful, pocket-sized dating app for cats. Since this is a casual joke site for friends, the UI focuses on **charm, humor, and simplicity** — using clean card layouts, ambient background cat paw trails, and two big **Hiss (❌)** / **Purr (❤️)** buttons rather than complicated drag-physics libraries or heavy UI frameworks.

---

## 2. Frontend Goals & Requirements

### Goals
- **Mobile-First Card Layout:** Render the main interface inside a centered, phone-width container (`max-width: 420px`) so it feels like Tinder on phones *and* requires zero extra desktop layout work.
- **Playful Cat Personality:** Lean into cat puns (*"It's a Purr-fect Match!"*, *"No more cats in the litter box"*, *"Hiss"* vs. *"Purr"*) and subtle ambient paw-step trails in the background margins.
- **Zero State-Management Bloat:** Use React's built-in `useState`, `useEffect`, and a single lightweight `AuthContext` — no Redux or external state libraries.
- **Simple Button Swiping First:** Use crisp **Hiss** and **Purr** buttons with subtle CSS hover/active transitions so v1 works reliably on every mouse and touchscreen immediately.
- **Toast Error Notifications by Default:** Surface frontend/API errors using `react-toastify` (`toast.error(...)`) rather than `console.log` or inline error banners in page elements (unless an explicit exception is added later).
- **JSON-Driven Multi-Language Support (`en` & `cat`):** Top-right wireframe globe button (`LanguageSwitcher.jsx`) switches between `en.json` and `cat.json` ("Meow" mode), backed by `global.json` as the master dictionary with zero inline string fallbacks in JSX/JS. Every new UI string must go through `useLanguage()` / `t(...)`.

### Functional Requirements
1. **Login & Multi-Step Sign-Up Wizard (`/auth`):**
   - Single screen toggling between *Log In* and a Google-Forms-style **Step-by-Step Cat Sign-Up Wizard** (`CatCreationWizard.jsx`).
   - Top progress slider/bar showing current step and completion percentage, stepping one-by-one through: **Cat Name** → **Gender** (`Male` / `Female`) → **Age** (range slider `0–25`) → **Species** → **Wild or Domesticated** → **Personality** (dynamically filtered by Male vs. Female) → **Looking For** → **Bio** → **Username, Password & Retype Password**.
   - No photo URL input (profile images are omitted for now and reserved for future file uploads).
   - Centered oversized `🐾 Catinder` logo fading in at the top, with the card fading in and sliding up from below.
2. **Auto-Hiding Top Navbar (`Navbar.jsx`):**
   - Pinned at the top edge with two top-level tabs (**Home** and **Cats**) alongside the Logout, Theme, and Language controls.
   - Automatically hides out of view when the mouse cursor moves away from the top edge and smoothly slides down whenever the cursor hovers near the top (`<= 76px`).
3. **Cats Management Tab (`/cats`):**
   - Allows an owner to manage **multiple cats**: switch which cat is currently active, edit any cat's traits with a live card preview, or click **`+ Add New Cat 🐾`** to run through the step-by-step creation wizard for an additional cat.
   - New users without any cats yet are guided here automatically before swiping.
4. **Home Tab (`/` & `/matches` via `HomePage.jsx`):**
   - Features **2 sub-tabs** (**Swiping 🐾** and **Matches ❤️**) plus the `Swiping as:` active-cat selector when owning 2+ cats.
   - **Swiping sub-tab (`/`):** Fetches unswiped opposite-gender cats from other owners via `GET /api/cats/feed?catId=...`, supporting both left/right mouse drag swiping and **Hiss (❌)** / **Purr (❤️)** buttons.
   - **Matches sub-tab (`/matches`):** Shows all cats that mutually purred with the currently selected cat.
4. **Match Celebration Modal:**
   - Overlay popup showing *"It's a Purr-fect Match! 😻"* with buttons to *Keep Swiping* or *View Matches*.
5. **Matches Page (`/matches`):**
   - Shows a stack/list of all cats that mutually purred with the user's cat, including their photo, bio, and owner's username.
6. **Ambient Background Cat Steps:**
   - After a `5s` start delay, spawns horizontal paw-print trails (`4`, `6`, or `8` alternating left/right steps drawn `0.5s` apart and fading out individually after `3s`) every `3s` in predefined non-colliding side slots.

### Out of Scope for v1 (Keep It Simple)
- Touch gesture drag physics, dark/light theme switchers, real-time messaging drawers, and image cropping tools.

---

## 3. Frontend Folder Structure (`client/`)

```text
client/
├── src/
│   ├── api/
│   │   └── client.js              # Tiny fetch helper attaching Bearer JWT from localStorage
│   ├── components/
│   │   ├── Navbar.jsx             # Centered brand logo + Swipe / Matches / My Cat pill nav
│   │   ├── CatCard.jsx            # Reusable Tinder-style cat profile card
│   │   ├── MatchModal.jsx         # "It's a Purr-fect Match!" popup overlay
│   │   ├── CatStepLine.jsx        # Single horizontal trail of alternating paw steps
│   │   └── CatStepSpawner.jsx     # Spawns trails in non-colliding predefined side slots
│   ├── context/
│   │   ├── AuthContext.jsx        # AuthProvider managing user, token & myCat
│   │   └── useAuth.js             # AuthContext & useAuth() hook
│   ├── pages/
│   │   ├── AuthPage.jsx           # Animated Login / Sign Up form
│   │   ├── ProfilePage.jsx        # Create / Edit cat profile + live CatCard preview
│   │   ├── SwipePage.jsx          # Main card stack + Hiss / Purr action buttons
│   │   └── MatchesPage.jsx        # List of mutual cat matches
│   ├── App.jsx                    # React Router routes, ToastContainer & CatStepSpawner
│   ├── index.css                  # Warm coral/cream palette, card styles & keyframe animations
│   └── main.jsx                   # React root entry
├── .env
└── package.json
```

---

## 4. User Flow

```text
[AuthPage: Login / Sign Up]
          │
          ▼
   Has a Cat profile? ── No ──▶ [ProfilePage: Create Your Cat]
          │                                │
         Yes ◀─────────────────────────────┘
          │
          ▼
  [SwipePage: Card Deck] ── Mutual "Purr"! ──▶ [MatchModal Popup]
          │                                            │
          └──────────────▶ [MatchesPage] ◀─────────────┘
```

---

## 5. Step-by-Step Frontend Development Plan

### Milestone 1: App Shell, Styling & Routing
- Clean out default Vite boilerplate in `App.jsx` and `index.css`.
- Build the centered `420px` app shell, oversized centered logo in `Navbar.jsx`, and ambient `CatStepSpawner` background.
- Configure `react-router-dom` routes (`/auth`, `/profile`, `/`, `/matches`) and mount `<ToastContainer />`.

### Milestone 2: API Helper & Authentication
- Create `src/api/client.js` wrapping `fetch` with `import.meta.env.VITE_API_URL` and automatic `Authorization: Bearer <token>` headers.
- Create `AuthContext.jsx` and `useAuth.js` storing the JWT in `localStorage` and loading `GET /api/cats/me` on startup.
- Build `AuthPage.jsx` for quick username/password sign-up and login with entrance animations and toast error handling.

### Milestone 3: Cat Profile Creation & Preview
- Build `CatCard.jsx` (including an `onError` image fallback so broken links still look clean).
- Build `ProfilePage.jsx` connected to `PUT /api/cats/me`, rendering `CatCard` underneath inputs as a live preview.
- Redirect logged-in users with `myCat === null` to `/profile` automatically.

### Milestone 4: The Swipe Deck & Match Popup
- Build `SwipePage.jsx`:
  - Load `GET /api/cats/feed` into an array and track `currentIndex`.
  - Wire **Hiss (❌)** and **Purr (❤️)** buttons to `POST /api/cats/:id/swipe` (disable buttons briefly while request is in flight).
  - Show a humorous empty state when `currentIndex >= cats.length`.
- Build `MatchModal.jsx` triggered whenever the swipe response returns `matched: true`.

### Milestone 5: Matches Gallery & Final Joke Polish
- Build `MatchesPage.jsx` fetching `GET /api/matches` and displaying matched cats with their owner's username (*"Human servant: @alex"*).
- Polish micro-copy (*"Herding cats..."*, empty states, and cat paw favicon).

---

## 6. Optional Future Laughs (Post-MVP Only)
- **Card Exit Animations:** Add CSS slide-left / slide-right card exit transitions when clicking Hiss or Purr.
- **Sound Effects Toggle:** Optional purr sound on right-swipe and comedic hiss/meow on match.
- **"Boop" Button on Matches:** One-click button to send a playful poke to a matched friend's cat.
