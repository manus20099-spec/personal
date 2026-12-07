# Muhammad Anus — Interactive Workshop

A personal creative developer portfolio with an original uploaded photograph, a custom web-developer banner, creative experiments, and a REST-backed private task board.

## Run locally

Requires Node.js 20 or newer.

```bash
cd backend
npm start
```

Open **http://localhost:4100** in your browser. To use port 3000 instead, use `PORT=3000 npm start` on macOS/Linux or `$env:PORT=3000; npm start` in PowerShell.

The server provides both the frontend and the backend REST API, so no second frontend command is needed. File-storage mode does not need an `npm install`; to use MongoDB, run `npm install` in `backend/` first.

The default persistence uses a local JSON file under `backend/data/store.json`. To use MongoDB, configure `DB_DRIVER=mongo` and `MONGODB_URI` as shown in `backend/.env.example` (environment variables are not loaded automatically by Node unless configured in your shell or Node flags).

## Added in this version

- **Flip-board** in the home hero ("Right now I'm building websites / storefronts / web apps ...").
- **"Magic happens behind the doors"** section on the home page: four doors (Storefronts, Web apps, AI products, Playground) that open onto projects. Edit the `doorData` array in `frontend/app.js` to change projects, or add `route` to make a card link to a page on this site.
- **"Let's go back in time"** timeline on `/about`. Edit the `log` array in `timeline()` in `frontend/app.js`.
- **Selected Work** (`/showcase`): a scroll-story page. Each project is served one at a time on a real laptop and phone screenshot (in `frontend/assets/shots/`), followed by counters, a toolbox list and a full project list with hover previews. Edit `SLIDES`, `TOOLS` and `WORK` in `frontend/assets/story.js`. To refresh a screenshot, replace its `-d.webp` (1280x800) and `-m.webp` (390x844) file.
- Fixed a small sideways scroll on phones.

## Pages

- `/` — Creative home with the original photograph and developer banner
- `/work` — Featured projects
- `/about` — Profile and portrait
- `/showcase` — Selected Work scroll story
- `/lab` — Creative experiments
- `/lab/glyphlab` — Animated typography; supports shared settings via JSON URL hash
- `/lab/pattern-playground` — Canvas experiments with PNG export
- `/apps/flowboard` — Persistent personal Kanban task board
- `/contact` — Validated messages stored by the backend (email notifications **not** configured)

## Asset authenticity

`frontend/assets/muhammad-anus-portrait.webp` is a WebP copy of the portrait supplied by Muhammad Anus (updated December 2026). To change it again, overwrite that file with a square WebP export.

`frontend/assets/muhammad-anus-banner.webp` is an optimized derivative of a banner already designed for Muhammad Anus. Both are displayed in the site. To replace them, overwrite those two files with your own correctly named WebP exports.

## Tests

```bash
cd backend
npm test
```

This is a development version. Before public deployment, verify contact information, privacy settings, server configuration, and content. GitHub links point to the user's verified GitHub profile, not fabricated application repositories.
