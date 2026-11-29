# Catinder — Backend Plan

## 1. Overview
The Catinder backend is a minimal **Node.js + Express.js + MongoDB (Mongoose)** REST API. Its sole job for v1 is to let friends create simple accounts, register their cat's profile, swipe (**Purr / Like** or **Hiss / Pass**) on other friends' cats, and see mutual matches.

---

## 2. Backend Goals & Requirements

### Goals
- **Keep It Tiny:** Only 4 small Mongoose models and ~8 REST endpoints — no microservices, queues, or heavy abstractions.
- **Frictionless Friend Sign-Up:** Use a simple `username` + `password` login (no email verification or OAuth setup needed for a friend group joke).
- **Zero Cloud Storage Setup for v1:** Store cat photos as standard `imageUrl` strings (links to Imgur, Discord/hosted images, or a small `/uploads` or base64 fallback later if desired) so there is no AWS S3 or Cloudinary setup blocking v1.
- **Instant Match Detection:** Whenever Cat A likes Cat B, immediately check if Cat B already liked Cat A and return `{ matched: true }` in the same response.

### Functional Requirements
1. **Authentication:**
   - Friends can register with a unique `username` and `password` (hashed with `bcryptjs`).
   - Logging in or registering returns a signed JWT (`jsonwebtoken`) valid for 7 days.
2. **Multi-Cat Profile Management:**
   - Each logged-in owner can create and manage **multiple** cat profiles (`GET /api/cats/mine`, `POST /api/cats`, `PUT /api/cats/:catId`).
3. **Swipe Deck Feed:**
   - Return a list of opposite-gender cats (`Male` ↔ `Female`) belonging to **other owners** (`owner: { $ne: req.userId }`) and excluding any cats the active cat has already swiped on.
4. **Swiping & Matching:**
   - Enforce opposite-gender (`Male` ↔ `Female`) and **different-owner** swiping/matching (an owner's cats are never recommended to or matched with another cat of the same owner).
   - Record each swipe (`"like"` or `"pass"`). Prevent duplicate swipes on the same pair of cats.
   - When a `"like"` is mutual, create a `Match` record and return match details to trigger the frontend celebration popup.
5. **Matches List:**
   - Return all cats that have mutually matched with the current user's cat, along with the friend's username so friends know whose cats matched.

### Out of Scope for v1 (Keep It Simple)
- Real-time WebSocket chat, push notifications, GPS geolocation radius filtering, password reset emails, and multi-photo carousels.

---

## 3. Proposed Backend Folder Structure (`server/`)

```text
server/
├── src/
│   ├── config/
│   │   └── db.js             # Mongoose connection helper
│   ├── middleware/
│   │   └── auth.js           # Verifies Bearer JWT & attaches req.userId
│   ├── models/
│   │   ├── User.js           # Friend login credentials
│   │   ├── Cat.js            # Cat profile card data
│   │   ├── Swipe.js          # Like ("purr") / Pass ("hiss") history
│   │   └── Match.js          # Mutual likes between two cats
│   ├── routes/
│   │   ├── authRoutes.js     # /api/auth/*
│   │   ├── catRoutes.js      # /api/cats/*
│   │   └── matchRoutes.js    # /api/matches/*
│   ├── seed.js               # Optional script to populate funny demo cats
│   └── server.js             # Express app entry point
├── .env
└── package.json
```

---

## 4. Database Schemas (Mongoose)

### `User`
| Field | Type | Notes |
| :--- | :--- | :--- |
| `username` | `String` | Required, unique, trimmed, lowercase |
| `passwordHash` | `String` | Required (`bcryptjs` hash) |
| `createdAt` | `Date` | Auto-generated via `{ timestamps: true }` |

### `Cat`
| Field | Type | Notes |
| :--- | :--- | :--- |
| `owner` | `ObjectId` (`ref: 'User'`) | Required, unique (1 cat per friend in v1) |
| `name` | `String` | Required (e.g., `"Sir Whiskers"`) |
| `gender` | `String` (enum) | Required (`Male` or `Female`) |
| `species` | `String` (enum) | Required (`House Cat`, `Lion`, `Tiger`, `Caracal`, `Snow Leopard`, `"Pallas's Cat"`, etc.) |
| `age` | `Number` | Required (`0` = Kitten up to `25`, chosen via slider) |
| `domestication` | `String` (enum) | Required (`Domesticated (Indoor)`, `Domesticated (Indoor/Outdoor)`, `Semi-Feral (Streetwise)`, `Wild`) |
| `vibe` | `String` (enum) | Required gender-based personality: Male (`purredditor`, `smelly and fat podcast bro`, `tooner`, `giga-cat`, `fur(and)tuna hunter`) or Female (`fluffy-digger`, `salmon baby`, `tuna wife`, `housecat`) |
| `lookingFor` | `String` (enum) | Required goal (e.g., `"Nap Buddy"`, `"Partner in Crime"`, `"Someone with Extra Tuna"`) |
| `bio` | `String` | Max ~250 chars |
| `imageUrl` | `String` | Optional (`""` for now; reserved for future image uploads) |

### `Swipe`
| Field | Type | Notes |
| :--- | :--- | :--- |
| `fromCat` | `ObjectId` (`ref: 'Cat'`) | Required — the cat doing the swiping |
| `toCat` | `ObjectId` (`ref: 'Cat'`) | Required — the cat being swiped on |
| `direction` | `String` | Enum: `["like", "pass"]` |

*Index:* Compound unique index `{ fromCat: 1, toCat: 1 }` so a cat cannot swipe twice on the same target.

### `Match`
| Field | Type | Notes |
| :--- | :--- | :--- |
| `cats` | `[ObjectId]` (`ref: 'Cat'`) | Array of the 2 matched cat IDs |
| `createdAt` | `Date` | When the mutual purr happened |

---

## 5. REST API Endpoints

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | No | Simple server check (`{ status: "ok" }`) |
| `POST` | `/api/auth/register` | No | Create `User`, return `{ token, user }` |
| `POST` | `/api/auth/login` | No | Validate credentials, return `{ token, user }` |
| `GET` | `/api/cats/me` | Yes | Get the logged-in user's cat profile (`null` if not created yet) |
| `PUT` | `/api/cats/me` | Yes | Create or update (upsert) the logged-in user's cat profile |
| `GET` | `/api/cats/feed` | Yes | Get unswiped cats belonging to other users |
| `POST` | `/api/cats/:targetCatId/swipe` | Yes | Save `"like"` or `"pass"`; check reverse `"like"` and return `{ matched, match }` |
| `GET` | `/api/matches` | Yes | List all mutual `Match` records populated with the other cat's profile & owner username |

---

## 6. Step-by-Step Backend Development Plan

### Milestone 1: Server & Database Skeleton
- Set up `src/server.js` with `express.json()`, `cors({ origin: process.env.CLIENT_URL })`, and `/api/health`.
- Create `src/config/db.js` to connect to `process.env.MONGO_URI` via Mongoose.

### Milestone 2: Lightweight Authentication
- Implement `User` model (`src/models/User.js`).
- Build `POST /api/auth/register` and `POST /api/auth/login` in `src/routes/authRoutes.js`.
- Create `src/middleware/auth.js` to verify `Authorization: Bearer <token>` and attach `req.userId`.

### Milestone 3: Cat Profiles & Joke Seed Data
- Implement `Cat` model (`src/models/Cat.js`).
- Build `GET /api/cats/me` and `PUT /api/cats/me` (using `findOneAndUpdate(..., { upsert: true, new: true })` so creation and editing share one clean route).
- Write `src/seed.js` to insert 4–5 hilarious dummy cats (*Chairman Meow*, *Princess Toe-Beans*, *Lord Chonk*, *DJ Hairball*) so swiping can be tested solo right away.

### Milestone 4: Swiping & Mutual Matches
- Implement `Swipe` and `Match` models.
- Build `GET /api/cats/feed`:
  1. Look up the current user's cat (`myCat`).
  2. Query `Swipe.find({ fromCat: myCat._id }).select('toCat')`.
  3. Query `Cat.find({ _id: { $nin: [...swipedCatIds, myCat._id] } })`.
- Build `POST /api/cats/:targetCatId/swipe`:
  1. Save the `Swipe` document.
  2. If `direction === "like"`, check `Swipe.findOne({ fromCat: targetCatId, toCat: myCat._id, direction: "like" })`.
  3. If found, create a `Match` (if one doesn't already exist) and respond with `{ matched: true, matchedCat }`; otherwise `{ matched: false }`.
- Build `GET /api/matches` to return populated match cards.

---

## 7. Optional Future Laughs (Post-MVP Only)
- **Preset Cat Pokes:** Let matched cats send silly one-click actions (`"Meow!"`, `"Slow Blink"`, `"Share Tuna"`, `"Push Mug Off Table"`) without building full chat.
- **Direct Photo Upload:** Add `multer` or Cloudinary free tier so friends can snap a phone picture directly instead of pasting an image URL.
