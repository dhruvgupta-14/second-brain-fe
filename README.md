# Second Brain: Client

The app you use every day:

- **Today:** what's due, habits to check off, your intention for the day.
- **Library:** saved YouTube, X, Instagram and Reddit links, notes, images and PDFs.
- **Tasks**, **Habits**, **Goals**, **Journal** and **Life areas**.

It's for one person with one password, and installs on your phone like a normal app.

React 19 · Vite 6 · Tailwind CSS 4 · TanStack Query 5 · React Router 7 · PWA (vite-plugin-pwa) · plain JavaScript

The API lives in a separate repo (`../server`). Start that first.

---

## Run it locally

### What you need

- **Node.js 20.19 or newer**
- **The server running** on http://localhost:4000. Follow the server README: create `.env`, run `npm run db:seed` once, then `npm run dev`.

### Start

```bash
npm install
npm run dev
```

Open **http://localhost:5173** and log in with the password you seeded.

Vite forwards every `/api/...` request to `http://localhost:4000`, so the browser only ever talks to one address and the login cookie works with no extra setup.

**The address must match the server's `FRONTEND_URL`.** If port 5173 is busy, Vite moves to 5174 and the server then refuses logins. Either:

- pin a port: `npm run dev -- --port 5174`, and use that same address in `FRONTEND_URL`; or
- allow both in the server's `.env`: `FRONTEND_URL=http://localhost:5173,http://localhost:5174` (restart the server afterwards).

### Try it on your phone (same Wi-Fi)

1. `npm run dev -- --host`. Vite prints a `Network:` address, e.g. `http://192.168.1.20:5173`.
2. Add that address to the server's `FRONTEND_URL` (comma-separated) and restart the server.
3. Open it on your phone.

Installing as an app and the Share-menu feature need **HTTPS**, so they only appear once deployed (below). Everything else works on your Wi-Fi address.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload (http://localhost:5173) |
| `npm run build` | Production build into `dist/`, including the service worker that makes it installable |
| `npm run preview` | Serve the production build locally (http://localhost:4173, so add that to `FRONTEND_URL`), handy for testing the PWA |
| `npm run icons` | Regenerate the app icons from `public/icon.svg` |

### Troubleshooting

| Problem | Fix |
| --- | --- |
| "Can't reach your second brain" | The server isn't running on port 4000. Start it in `../server`. |
| Login fails with "origin that is not allowed" | The address in your browser isn't in the server's `FRONTEND_URL`. See above. |
| "Too many attempts" | 8 wrong passwords in 15 minutes. Wait, or restart the local server. |
| Old version still showing after a deploy | The app updates itself in the background; close it and open it again. |

---

## Deploy (Vercel)

Deploy the server to Render first (see the server README) and note its address, e.g. `https://second-brain-api.onrender.com`.

### 1. Point the app at your server

In `vercel.json`, replace `YOUR-RENDER-SERVICE` with your Render service name:

```json
{ "source": "/api/:path*", "destination": "https://second-brain-api.onrender.com/api/:path*" }
```

Commit and push this repo to GitHub.

### 2. Create the Vercel project

1. Go to https://vercel.com → **Add New → Project** → import this repo.
2. Framework preset: **Vite** (detected automatically). Build command `npm run build`, output directory `dist`.
3. No environment variables are needed.
4. Deploy, then copy your address, e.g. `https://my-second-brain.vercel.app`.

### 3. Tell the server about it

On Render, set `FRONTEND_URL` to that exact Vercel address (no trailing slash) and redeploy the server.

### 4. Open it

Visit your Vercel address and log in. The first load after the server has been idle can take 30–60 seconds while Render's free tier wakes up; the app shows a "waking up" message with a retry button.

---

## Install on your phone

- **Android (Chrome):** open your Vercel address → ⋮ menu → **Install app** / **Add to Home screen**. You can also use Settings → *Install as an app* inside Second Brain.
  Once installed, **Second Brain appears in your Share menu**: share a YouTube video, Instagram reel, X post or Reddit thread and it opens "Save to library" with the link filled in.
- **iPhone (Safari):** open the address → Share button → **Add to Home Screen** → Add. iOS doesn't let web apps receive shares, so save links with **+ → Link → paste**.

The installed app opens full-screen and follows your light/dark setting. It keeps the app itself and thumbnails cached for speed; your data is never cached, so every `/api` request goes to the server.

---

## How it's organised

```
src/
  api/          client.js (fetch wrapper, CSRF header, error type) · hooks.js (useGet, useMutate, useAction, useItems)
  auth/         AuthProvider (GET /auth/me on load) · LoginPage
  components/
    ui/         Button, Sheet (bottom sheet on phones, dialog on desktop), Field/Input/Select/Segmented,
                Card/Chip/Progress/Ring/CheckCircle, TagInput, LineChart, ConfirmButton
    editors/    TaskSheet, HabitSheet, GoalSheet + EditorsProvider (open any editor from anywhere)
    library/    ItemCard, ItemSheet (view/edit, YouTube player), AddItemSheet (link / note / file)
    AppShell    sidebar (desktop) + bottom tab bar with the + button (phone), search, keyboard shortcuts
    rows.jsx    TaskRow, HabitRow, WeekDots, instant-tick helpers
  pages/        Today, Library, Tasks, Habits, Goals, GoalDetail, Journal, JournalEditor, Areas, AreaDetail, Settings
  lib/          dates, labels, prefs (theme, name, install prompt), prompts, queryClient
public/         icon.svg + generated app icons
vercel.json     /api → Render rewrite, SPA fallback
```

- Every data query is keyed `['data', path, query]`, and any change refreshes them all, so counts, streaks and progress never go stale.
- Ticking a task or habit updates the screen immediately, then syncs with the server.
- The app sends your local date (`?today=YYYY-MM-DD`), so "today" is right in any time zone.
- Theme and your name are stored on each device (`localStorage`); everything else is on the server.

## Keyboard shortcuts (desktop)

| Key | Action |
| --- | --- |
| `Ctrl/⌘ K` or `/` | Search everything |
| `n` | Add something |
| `Ctrl/⌘ S` | Save journal entry |
| `Esc` | Close a panel |
