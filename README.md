# Second Brain: Client

The app you use every day:

- **Today:** what's due, habits to check off, your intention for the day.
- **Library:** saved YouTube, X, Instagram and Reddit links, notes, images and PDFs.
- **Tasks**, **Habits**, **Goals**, **Journal** and **Life areas**.
- **Tasks → Done:** completed tasks grouped by the date you finished them in your local time zone.
- **Terms:** save definitions, examples, sources and tags. Search, tap a tag to filter, or sort alphabetically.
- **Sleep:** choose the day you woke up and enter the times you fell asleep and woke up. A later start on the clock means the previous evening. Add naps separately to see the combined daily total and tap a day in the weekly chart to see its sessions.
- **Watchlist:** keep a list of things to watch, then record the viewing date, notes and optional rating. Watched titles are grouped by month. Each series counts as one title.
- **Expenses:** enter an amount in rupees and a purpose. The date defaults to today in the current month. Choose a category or leave it as Other. Select a month to see daily totals, weekly and category charts, and the largest expenses. Tap **Set budget** to add a limit for that month. Deleting a budget keeps the transactions.
- **Food:** log meals and snacks with optional calories and notes. Pick a date or tap a day in the weekly view. **Repeat meal** copies food, meal type and calories from an earlier log into an editable draft for the selected day.

- **Passwords** opens the encrypted vault in a dedicated view. Use **New login** after unlocking.

### Navigation

- On mobile, open **More** and type a section name or a related word such as **budget** or **nap**. Use **Search entries** to search saved content.
- On desktop, click the panel icon beside Second Brain to switch between the full sidebar and icons. Tablets start with icons. Select a group heading to expand or collapse it.
- Tap a star beside a section to keep it in **Favourites**. On desktop, hover over a row or focus it with the keyboard to reveal its star. **Recent** shows up to three other recently visited sections.
- These preferences stay on this device. Recent history records only section paths and excludes the vault, settings, individual entry IDs and search text.

### Password vault

Sign in normally, then open **Passwords**. Choose a separate, long, random master passphrase such as six independently chosen random words. Keep a safe offline copy. No server reset can recover this password. Never enter it on the ordinary sign-in screen, in chat or in an environment file.

- The browser derives a non-exportable AES-256 key with [Argon2id](https://www.rfc-editor.org/rfc/rfc9106.html#section-4) using a random 16-byte salt, 64 MiB, three passes and four lanes. [AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams) uses a fresh 12-byte IV for each save, authenticates the version, revision and salt, and encrypts all login fields together. The padded payload limit is 656 KiB.
- Search, password generation and reuse checks run locally. The strength label is a rough estimate. Global search, regular backup and app reset exclude this vault. No AI integration receives vault entries.
- Locking discards the active session and unsaved edits. The vault also locks after five idle minutes or on tab hiding. If your mobile file picker hides the tab, unlock again to continue restoring the selected backup. Copying can leave secrets in other apps or clipboard history. The app attempts to clear an unchanged clipboard after 30 seconds only with focus and existing read permission.
- Download an **Encrypted backup** regularly and after changing the master password. To restore, unlock the destination vault, choose **Restore**, select the file and supply the password used when it was created. Review the count before merging. Old backups still open with their old password. Protect them from offline guessing.
- Deploy the server first. Serve the client over HTTPS with the **/vault** headers in `vercel.json`. Verify [Content Security Policy](https://vercel.com/docs/cdn-security/security-headers) on the deployed page. Avoid analytics, injected scripts and session recording. An altered deployment, a compromised same-origin page, extensions or device malware can read secrets during use. Browser memory and clipboard history cannot be reliably erased by JavaScript. This custom vault has no independent security audit.

### Reading the trackers

- Expenses group days 1–7, 8–14, 15–21, 22–28 and any remaining days. The daily average includes elapsed days without entries. The projection multiplies the unrounded daily average by the number of days in the month. The remaining daily budget starts tomorrow.
- The current month is compared with the same date range in the previous month, stopping at its last day. Past months compare full months. Days without entries may include expenses you haven’t recorded.
- Food shows Monday through Sunday. Each log counts once in the daily timeline. The eating window spans the first and last logged times. Calories include only amounts you entered.
- Meal consistency counts distinct days per meal type. Frequent foods counts repeated names across entries in the selected week. Separate foods with commas, semicolons or new lines. Case and extra spaces are ignored, but quantities and spelling matter.

The app is for one person and installs on your phone. The vault requires its own master password.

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

Installation, the Share menu and Passwords need a secure context. Use HTTPS on your phone. Plain HTTP on a LAN address cannot open the vault.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload (http://localhost:5173) |
| `npm run build` | Production build into `dist/`, including the service worker that makes it installable |
| `npm test` | Run the client tests with Node.js |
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
| `Ctrl/⌘ K` or `/` | Search regular app data |
| `n` | Add something |
| `Ctrl/⌘ S` | Save journal entry |
| `Esc` | Close a panel |
