# DM119 Traveler — Full-Stack Deploy Guide (100% free)

This walks you from the code on your laptop to a live, public URL — frontend, backend, and database — without spending a cent. Follow it top to bottom the first time.

**What you're deploying**

```
   Browser (your app)                 Render (your API)              Supabase
 ┌────────────────────┐   fetch    ┌────────────────────┐  SQL  ┌──────────────┐
 │ index.html         │ ─────────▶ │ Node + Express     │ ────▶ │ Postgres     │
 │ hosted on Vercel   │ ◀───────── │ /api/travelers     │ ◀──── │ "travelers"  │
 └────────────────────┘   JSON     └────────────────────┘       └──────────────┘
```

- **Database** — Supabase (free hosted Postgres)
- **Backend** — Render (free web service running your Express API)
- **Frontend** — Vercel (free static hosting for index.html)

You'll need free accounts on **GitHub**, **Supabase**, **Render**, and **Vercel**. Sign into all four with the same GitHub account to keep it simple.

---

## Part 0 — Put the code on GitHub

Both Render and Vercel deploy *from a GitHub repo*, so this comes first.

1. Create a free account at https://github.com if you don't have one.
2. Click **New repository** → name it `dm119-traveler` → keep it Public → **Create**.
3. On your computer, install [GitHub Desktop](https://desktop.github.com) (easiest) **or** use the command line.
4. Put the project folders (`backend/` and `frontend/`) into the repo folder, then commit and push.

Command-line version (run inside the project folder):

```bash
git init
git add .
git commit -m "DM119 traveler: frontend + backend"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dm119-traveler.git
git push -u origin main
```

> The `.gitignore` already excludes `node_modules` and `.env`, so your secret keys never get uploaded. Good habit — never commit secrets.

---

## Part 1 — Database (Supabase)

1. Go to https://supabase.com → **Start your project** → sign in with GitHub.
2. **New project**. Pick any name (`dm119`), set a database password (save it somewhere), choose the region closest to you, and create. Wait ~2 minutes for it to spin up.
3. In the left sidebar open **SQL Editor** → **New query**.
4. Open the file `backend/schema.sql`, copy the whole thing, paste it into the editor, and click **Run**. You should see "Success". This creates the `travelers` table.
5. Now grab your two secrets. Left sidebar → **Project Settings** (gear) → **API**:
   - **Project URL** → this is your `SUPABASE_URL`
   - Under **Project API keys**, the **`service_role`** key (click reveal) → this is your `SUPABASE_SERVICE_KEY`

> ⚠ The `service_role` key is powerful — it bypasses security rules. It lives **only** on the backend (Render), never in the frontend, never in GitHub. That's exactly why we built a backend instead of letting the browser touch the database directly. (Good thing to say in the interview.)

---

## Part 2 — Backend (Render)

1. Go to https://render.com → sign in with GitHub.
2. **New +** → **Web Service** → connect your `dm119-traveler` repo.
3. Configure:
   - **Root Directory**: `backend`
   - **Runtime / Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: **Free**
4. Scroll to **Environment Variables** → add these three:

   | Key | Value |
   |-----|-------|
   | `SUPABASE_URL` | (your Project URL from Part 1) |
   | `SUPABASE_SERVICE_KEY` | (your service_role key from Part 1) |
   | `FRONTEND_ORIGIN` | leave this out for now — add it in Part 4 |

5. Click **Create Web Service**. Render builds and deploys (~2–3 min).
6. When it's live you'll get a URL like `https://dm119-traveler-api.onrender.com`. **Copy it.**
7. Test it: open that URL in your browser. You should see:
   ```json
   { "service": "DM119 Traveler API", "status": "ok", "time": "..." }
   ```
   That's your API answering. 🎉

> **Free-tier quirk:** Render free services "sleep" after ~15 min idle and take ~30–50 seconds to wake on the next request. So the first "Save to server" after a quiet period may be slow or fail once — just try again. Mention this in your demo so it's a known feature, not a surprise. (Or open the API URL a minute before your interview to pre-wake it.)

---

## Part 3 — Connect the frontend to your API

1. Open `frontend/index.html` in a text editor.
2. Find this line (near the bottom, in the `<script>`):
   ```js
   const API_BASE = ""; // e.g. "https://dm119-traveler-api.onrender.com"
   ```
3. Paste your Render URL between the quotes:
   ```js
   const API_BASE = "https://dm119-traveler-api.onrender.com";
   ```
4. Save, then commit and push the change:
   ```bash
   git add frontend/index.html
   git commit -m "Wire frontend to live API"
   git push
   ```

---

## Part 4 — Frontend (Vercel)

1. Go to https://vercel.com → sign in with GitHub.
2. **Add New… → Project** → import your `dm119-traveler` repo.
3. Configure:
   - **Root Directory**: click **Edit** → select `frontend`
   - **Framework Preset**: **Other** (it's plain HTML, no build step)
   - Leave build/output settings empty.
4. **Deploy**. In ~30 seconds you get a live URL like `https://dm119-traveler.vercel.app`.
5. Open it — your app is live on the internet. Fill in a technician name and click **Save to server**, then **Instructor: view saved** to confirm the round trip works.

### Lock down CORS (do this once it works)
Right now the API accepts requests from anywhere. Tighten it to only your Vercel URL:

1. Back in **Render** → your service → **Environment** → add:
   - `FRONTEND_ORIGIN` = `https://dm119-traveler.vercel.app` (your real Vercel URL, no trailing slash)
2. Save — Render redeploys automatically. Done.

---

## You're live

- **App:** your Vercel URL — share this with the next batch.
- **API:** your Render URL — the backend.
- **Data:** Supabase → **Table Editor** → `travelers` — every saved record shows up here as a row.

Whenever you change code and `git push`, **both Render and Vercel redeploy automatically.** That's continuous deployment — another real-world term worth knowing.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| API URL shows the JSON health check but "Save" fails | DB env vars missing/typo'd on Render | Re-check `SUPABASE_URL` / `SUPABASE_SERVICE_KEY` in Render → Environment |
| "Save failed" only on the first try after a while | Render free tier was asleep | Try again after ~30s, or pre-wake by opening the API URL |
| Browser console shows a CORS error | `FRONTEND_ORIGIN` doesn't match your Vercel URL exactly | Match it character-for-character, no trailing slash |
| API route returns 503 | Backend booted without DB keys | Add the two Supabase keys on Render and redeploy |
| Save works but Instructor list is empty | Looking at a different deploy, or no saves yet | Save once, then reload the instructor panel |

---

## What to say in the interview (architecture story)

You're not just demoing a form — you made deliberate engineering choices. A few you can speak to:

- **Why a backend at all?** Persistence and traceability — an inspection record has to survive the browser session and be retrievable by someone other than the person who filled it out. That's the same reason real shops keep travelers on file.
- **Why the service key stays server-side.** The browser never touches the database directly; the Express API is the only door in. That's a security boundary, not an accident.
- **Graceful degradation.** The frontend still works fully offline if the API is down, so a sleeping free server can't break a live demo. Designing for failure modes is a technician instinct.
- **The FOD/discrepancy gate.** Sign-off is *blocked* by an open FOD gate or a Reject grade — the software enforces the same rule the lab rubric does.
```
```
