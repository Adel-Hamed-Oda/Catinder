# Catinder — Setup Instructions

## 1. Project Overview
**Catinder** is a lighthearted, tongue-in-cheek web application — essentially **Tinder, but for cats** — built with the **MERN stack** (MongoDB, Express.js, React, Node.js). Because this is a small personal joke project for a group of friends, the entire setup and architecture are intentionally kept **minimal, fast to run locally, and free to host**, focusing strictly on the core basics.

---

## 2. Setup Goals & Requirements

### Goals
- **Quick Local Onboarding:** Anyone should be able to clone the project, configure two tiny `.env` files, and run the app in under 10 minutes.
- **Simple Two-Folder Layout:** Keep `server/` and `client/` cleanly separated in one repository without complex monorepo build tools.
- **Zero Cost:** Rely exclusively on free, standard tools (Node.js, Vite, Express, and either local MongoDB or MongoDB Atlas Free Tier).
- **Minimal Dependencies:** Install only the packages strictly required for basic login, cat profiles, swiping, and matches.

### Prerequisites & Requirements
- **Node.js:** v20 LTS or newer (includes built-in `node --watch` so extra dev watchers aren't required) and **npm**.
- **MongoDB:** One of the following:
  - A free **MongoDB Atlas** (`M0`) cloud cluster *(recommended so friends connect to the same shared database)*, **or**
  - **MongoDB Community Server** running locally at `mongodb://127.0.0.1:27017/catinder`.
- **Git:** For version control and sharing the repo.
- **Modern Web Browser:** Chrome, Firefox, Edge, or Safari.

---

## 3. Target Project Structure

```text
Catinder/
├── docs/
│   ├── setup-instructions.md   # Environment & project initialization guide
│   ├── backend-plan.md         # Express + MongoDB goals, schemas, API & roadmap
│   └── frontend/
│       ├── frontend-plan.md    # React (Vite) goals, pages, components & roadmap
│       ├── react-conventions.md# React coding standards, hooks & toast error rules
│       └── design.md           # Color palette, layout, animations & UI mockups
├── server/                     # Node.js + Express REST API (runs on port 5000)
│   ├── src/
│   ├── .env                    # Ignored by Git
│   └── package.json
├── client/                     # React + Vite SPA (runs on port 5173)
│   ├── src/
│   ├── .env                    # Ignored by Git
│   └── package.json
└── .gitignore
```

---

## 4. Step-by-Step Setup & Development Plan

### Step 1: Initialize Repository & `.gitignore`
At the root of `Catinder/`, initialize Git (if not already done) and create a root `.gitignore` so secrets and dependencies are never committed:

```gitignore
node_modules/
dist/
.env
.DS_Store
```

### Step 2: Set Up MongoDB
1. **Option A — MongoDB Atlas (Shared Free Cloud DB):**
   - Create a free `M0` cluster at https://www.mongodb.com/atlas.
   - Create a database user (username + password).
   - Under *Network Access*, allow access from anywhere (`0.0.0.0/0`) for easy local dev/friend testing.
   - Copy the connection string (e.g., `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/catinder`).
2. **Option B — Local MongoDB:**
   - Start your local MongoDB service and use `mongodb://127.0.0.1:27017/catinder`.

### Step 3: Scaffold the Backend (`server/`)
1. Create the folder and initialize `package.json`:
   ```bash
   mkdir server
   cd server
   npm init -y
   ```
2. Install only the essential backend packages:
   ```bash
   npm install express mongoose cors dotenv bcryptjs jsonwebtoken
   ```
3. Add scripts to `server/package.json`:
   ```json
   "scripts": {
     "dev": "node --watch src/server.js",
     "start": "node src/server.js",
     "seed": "node src/seed.js",
     "reseed": "node src/seed.js --reset"
   }
   ```
   - `npm run seed`: Uploads/upserts demo users, cats (house cats + wild cats), and sample matches without deleting existing accounts.
   - `npm run reseed`: Deletes **all** existing database records (`Users`, `Cats`, `Swipes`, `Matches`) first, then seeds fresh demo data.
4. Create `server/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/catinder
   JWT_SECRET=super-secret-catnip-key-change-me
   CLIENT_URL=http://localhost:5173
   ```

### Step 4: Scaffold the Frontend (`client/`)
1. From the project root (`Catinder/`), generate a lightweight React app using Vite:
   ```bash
   npm create vite@latest client -- --template react
   cd client
   npm install
   npm install react-router-dom react-toastify
   ```
2. Create `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Step 5: Run the App Locally
Open **two terminal tabs** from the project root:

- **Terminal 1 (Backend API):**
  ```bash
  cd server
  npm run dev
  ```
  Verify the API health endpoint at `http://localhost:5000/api/health`.

- **Terminal 2 (Frontend UI):**
  ```bash
  cd client
  npm run dev
  ```
  Open `http://localhost:5173` in your browser.

### Step 6: Recommended Build Order
To get a playable joke version working as fast as possible, follow the companion plans in this order:
1. **Backend Milestone 1 & 2** (`docs/backend-plan.md`): Express server + MongoDB connection + simple username/password auth.
2. **Backend Milestone 3 & 4**: Cat profile creation, seed script with 3–4 funny test cats, swipe endpoint, and match check.
3. **Frontend Milestone 1 & 2** (`docs/frontend/frontend-plan.md`): App shell + Login/Sign-Up screen.
4. **Frontend Milestone 3, 4 & 5**: Cat profile form, Swipe card deck (**Purr** / **Hiss** buttons), and Matches page.
5. **Share with Friends (Optional Free Hosting):**
   - Deploy `server/` as a Web Service on **Render** (free tier) using MongoDB Atlas.
   - Deploy `client/` as a static site on **Vercel** or **Netlify**, pointing `VITE_API_URL` to the deployed backend URL.
