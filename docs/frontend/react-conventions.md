# Catinder — React Conventions

This document defines the coding standards, architectural patterns, and UI rules used across the `client/` React (Vite) codebase. Because **Catinder** is a lightweight personal project, these conventions prioritize **readability, simplicity, and zero unnecessary dependencies**.

---

## 1. Project Organization & Naming

| Directory | Convention | Purpose |
| :--- | :--- | :--- |
| `src/pages/` | `PascalCase.jsx` ending in `Page` (`AuthPage.jsx`, `SwipePage.jsx`) | Top-level route views rendered by React Router in `App.jsx` |
| `src/components/` | `PascalCase.jsx` (`CatCard.jsx`, `CatStepLine.jsx`) | Reusable UI pieces and standalone visual widgets |
| `src/context/` | `PascalCase.jsx` for providers, `camelCase.js` for hooks | Shared global state (`AuthContext.jsx` + `useAuth.js`) |
| `src/i18n/` | `LanguageContext.jsx`, `useLanguage.js`, `locales/*.json` | JSON-based localization (`global.json`, `en.json`, `cat.json`) |
| `src/api/` | `camelCase.js` (`client.js`) | Plain JS network helpers (`fetch` wrappers) |

- **One Component Export per `.jsx` File:** Vite's `eslint-plugin-react-refresh` (`react-refresh/only-export-components`) requires `.jsx` files to export **only React components** so Hot Module Replacement (HMR) works reliably.
  - *Do:* Put `AuthProvider` in `AuthContext.jsx` and put `AuthContext` + `useAuth()` in `useAuth.js`.
  - *Allowed:* Small unexported internal helper components inside the same file (e.g., `PawIcon` inside `CatStepLine.jsx` or `AppRoutes` inside `App.jsx`).

---

## 2. Error Handling Convention (`react-toastify` Default)

- **Use Toasts for Errors by Default:** All user-facing API failures, network errors, and form submission errors **must** be surfaced with `react-toastify` (`toast.error(...)`).
- **No `console.log` / `console.error` Debugging Leftovers:** Do not rely on browser console logs to report failures.
- **No Inline Error Banners by Default:** Do not add `const [error, setError] = useState('')` or render `<p className="error">...</p>` inside page elements unless a specific UI exception is explicitly requested later.

```jsx
// Good — Default Catinder Error Pattern
try {
  await login(username.trim(), password);
} catch (err) {
  toast.error(err.message || 'Could not reach the server.');
}
```

- **Global Container:** A single `<ToastContainer />` lives at the root of `App.jsx` — individual pages and components only import `{ toast } from 'react-toastify'`.

---

## 3. State Management & React 19 Hooks Rules

1. **Built-In React State Only:**
   - Keep state local (`useState`) whenever only one page/component needs it (form inputs, `currentIndex` on `SwipePage`, `visibleSteps` on `CatStepLine`).
   - Use `AuthContext` (`useAuth()`) only for cross-page session data (`user`, `token`, `myCat`). Do not introduce Redux, Zustand, or React Query unless the app outgrows v1.

2. **No Synchronous `setState` Inside `useEffect`:**
   - Our ESLint setup uses `eslint-plugin-react-hooks` v7, which forbids calling `setState` synchronously in the body of `useEffect`.
   - **Initial State:** Derive initial values lazily in `useState(() => ...)` instead of populating them in `useEffect`.
   - **Resetting Forms on Prop/Data Change:** Pass a `key` prop from the parent (e.g., `<ProfilePage key={myCat?._id || 'new-cat'} />`) rather than syncing props into state inside `useEffect`.

3. **Async Fetching & Timer Cleanup in `useEffect`:**
   - Always track an `active` boolean flag in data-fetching effects so unmounted components don't trigger stale updates:
     ```jsx
     useEffect(() => {
       let active = true;
       apiFetch('/cats/feed')
         .then((data) => {
           if (active) setCats(Array.isArray(data) ? data : []);
         })
         .catch((err) => {
           if (active) toast.error(err.message || 'Could not load cat feed.');
         })
         .finally(() => {
           if (active) setLoading(false);
         });
       return () => {
         active = false;
       };
     }, []);
     ```
   - Always clear every `setTimeout` and `setInterval` in the `useEffect` cleanup return function (see `CatStepLine.jsx` and `CatStepSpawner.jsx`).
   - Wrap callbacks passed down to timer-driven child components in `useCallback` (e.g., `handleLineDone` in `CatStepSpawner.jsx`) so child effects don't re-run when sibling state changes.

---

## 4. API Layer Rules

- **Never Hardcode `http://localhost:5000` in Components:** Always call `apiFetch('/endpoint', options)` from `src/api/client.js`, which reads `import.meta.env.VITE_API_URL` and automatically attaches `Authorization: Bearer <token>`.
- **Throw Clean `Error` Objects:** `apiFetch` parses JSON error responses (`data.message`) and throws a standard `Error`, allowing every caller's `catch (err)` block to pass `err.message` straight into `toast.error(...)`.

---

## 5. Markup, Styling & Decorative Animations

- **Plain Semantic CSS:** Keep styles in `src/index.css` using clear, flat BEM-ish class names (`.cat-card`, `.cat-card-body`, `.btn-purr`, `.auth-box`) rather than deeply nested selectors or inline style sprawl.
- **Reserve Inline `style={{ ... }}` for Dynamic Coordinates Only:** Only use inline styles for runtime-computed values (such as `top`, `left`, and `width` on spawned `CatStepLine` trails).
- **Explicit Button Types:** Every `<button>` that does not submit a `<form>` must specify `type="button"` so it never accidentally triggers a form submission.
- **Non-Interactive Decorative Layers:** Background eye-candy (like `CatStepSpawner`) must set `pointer-events: none`, `aria-hidden="true"`, and sit behind `.app-shell` (`z-index: 0` vs. `z-index: 1`) so it never blocks clicks or screen readers.

---

## 6. Localization & JSON Language Handler Rules (Mandatory)

- **All User-Visible Text Must Use the Language Handler:** Every new heading, label, placeholder, button text, dropdown option label, empty state, modal string, and toast message **must** be added to the JSON locale files under `src/i18n/locales/` and accessed via `useLanguage()` (`const { t } = useLanguage()`) in components or `translateCurrent(key, params)` in plain `.js` modules.
- **No Inline String Fallbacks in Code:** Never write inline hardcoded fallbacks like `t('auth.loginTitle') || 'Welcome Back'`. Instead, **`src/i18n/locales/global.json` is the single master fallback file** containing every key, `en.json` mirrors `global.json`, and `cat.json` replaces every set of words with `Meow` / `meow` (preserving punctuation, emojis, and `{variable}` tokens).
- **Canonical Enum Values vs. Translated Labels:** Keep database enum values (`'Male'`, `'Caracal'`, `'giga-cat'`) in `<option value={option}>`, while rendering translated display text via `t(\`options.<group>.\${option}\`)`.

