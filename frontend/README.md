# DM119 Traveler — Frontend

A single static file: `index.html`. No build step. Open it in a browser and it works.

## Connect it to your backend
Open `index.html`, find this line near the bottom of the `<script>`:

```js
const API_BASE = ""; // e.g. "https://dm119-traveler-api.onrender.com"
```

Paste your deployed backend URL between the quotes and save. That's the only change needed.

If you leave it as `""`, the app still runs fully offline — only "Save to server" and "Instructor: view saved" are disabled.
