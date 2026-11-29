# Catinder — Visual & UI Design

> Companion frontend docs:
> - [Frontend Plan](./frontend-plan.md) — Goals, folder structure, user flow, and milestones
> - [React Conventions](./react-conventions.md) — Component, hooks, API, and toast error standards

## 1. Design Philosophy
**Catinder** pairs a clean, modern dating-app card interface with tongue-in-cheek cat humor. Because it is a small personal joke web app for friends, the layout stays intentionally focused:
- **Single Centered Column (`max-width: 420px`):** Gives desktop browsers a crisp, framed mobile-app feel while fitting phone screens natively with zero duplicate responsive layouts.
- **Warm, Playful Contrast:** Crisp white rounded cards float over a soft blush-to-cream radial gradient, anchored by vibrant coral-pink (`#FF5864`) accents.
- **Subtle Ambient Motion:** Entrance animations on the login card and non-colliding paw-step trails along the outer screen margins make the page feel alive without distracting from swiping.

---

## 2. Color Palette

| Token / Role | Hex / Value | Usage |
| :--- | :--- | :--- |
| **Catinder Coral (Primary)** | `#FF5864` | Giant brand logo, **Purr (❤️)** button, active nav tab, primary CTAs |
| **Warm Cream (Canvas)** | `#FFF8F5` | Base page background |
| **Blush Glow (Top Gradient)** | `#FFE4E6` | Top radial gradient highlight & cat photo placeholder background |
| **Card Surface** | `#FFFFFF` | Login panel, `CatCard`, pill navbar, and `MatchModal` |
| **Vibe Pill Fill / Text** | `#FFF1F2` / `#E11D48` | Cat personality badge (e.g., *Single Orange Braincell*) |
| **Primary Text** | `#1F2937` | Headings, cat names, form labels |
| **Secondary Text** | `#6B7280` | Subtitles, bios, `Logout` button |
| **Ambient Paw Steps** | `rgba(255, 88, 100, 0.38)` | Background `CatStepLine` SVG paw prints |

---

## 3. Typography & Surface Geometry

- **Font Stack:** System sans-serif (`system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`) for instant zero-network font rendering.
- **Hero Logo (`.brand-logo`):** `6.3rem`, `font-weight: 800`, centered (`line-height: 1.1`, `letter-spacing: -0.02em`).
- **Cards & Panels (`.panel`, `.cat-card`):** `20px` border radius with soft ambient shadow (`0 10px 25px rgba(0, 0, 0, 0.06)`).
- **Buttons & Navigation Tabs:** Full pill geometry (`border-radius: 999px`) with subtle press feedback (`transform: scale(0.97)` on `:active`).
- **Cat Photo Aspect Ratio:** `4 / 5` portrait frame (`object-fit: cover`) so vertical phone photos of friends' cats fill the card naturally.

---

## 4. Motion & Animation System

1. **Header & Login Entrance (`AuthPage.jsx` + `index.css`):**
   - `.brand-logo`: Fades in over `0.55s ease-out`.
   - `.auth-box`: Fades in while flying up `32px` from below (`fadeSlideUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.08s both`).
   - `.auth-title`: Gently fades in (`0.55s ease-out 0.15s both`).
2. **Background Cat Paw Trails (`CatStepSpawner.jsx` + `CatStepLine.jsx`):**
   - **Start Delay & Cadence:** First trail spawns after `5s`, then a new trail spawns every `3s`.
   - **Non-Colliding Slots:** Chosen from 10 predefined side-margin slots (5 left, 5 right), skipping any currently occupied slot.
   - **Walking Cadence:** Draws `4`, `6`, or `8` steps left-to-right; step 1 appears instantly, followed by alternating left/right paws every `0.5s`.
   - **Individual Step Fade:** Each step holds for `3s` from the moment it appears, then fades out individually over `0.7s` (`stepFadeOut`).
3. **Feedback & Errors:**
   - Handled via top-right `react-toastify` popups (`autoClose: 3500ms`) to keep card layouts clean and uncluttered.

---

## 5. Screen Mockups

### 5.1 Login Screen
Shows the oversized centered `🐾 Catinder` header, clean `Welcome Back` card (no input clutter), and alternating horizontal paw-print trails along the outer margins.

![Catinder Login Screen Mockup](./images/login-screen.jpg)
*File: [login-screen.jpg](./images/login-screen.jpg)*

---

### 5.2 Main Swipe Deck
Shows the pill navigation bar (`Swipe 🐾`, `Matches ❤️`, `My Cat 🐱`), the `4:5` cat profile card with vibe badge and owner tag, and the side-by-side **❌ Hiss** / **❤️ Purr** action buttons.

![Catinder Swipe Deck Mockup](./images/swipe-deck.jpg)
*File: [swipe-deck.jpg](./images/swipe-deck.jpg)*

---

### 5.3 Match Celebration Modal
Triggered immediately when a right-swipe (**Purr**) is mutual, dimming the deck behind a centered `24px`-rounded celebration card with direct navigation to `Matches ❤️`.

![Catinder Match Modal Mockup](./images/match-modal.jpg)
*File: [match-modal.jpg](./images/match-modal.jpg)*
