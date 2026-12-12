# Mahdi Timeline | گاه‌شمار مهدویت

An educational Persian (RTL) archive of the history of Mahdism in Twelver Shi'ism and of Shi'ism in Iran:
an interactive timeline, event pages, biographies, short historical facts, a searchable glossary, a
bibliography, a learning hub of articles, and two complete multi-lesson courses.

Production site: <https://mahdi.kruxe.workers.dev>

## Who it is for

Readers who want a sourced, careful account in Persian, and maintainers who add content without breaking
the data model. Every event, person, place, source and lesson is a record in `src/data`, validated by
scripts in the repository.

## What the site contains

- **Timeline** (`/timeline`): 58 events from early Islamic messianic movements to the modern period,
  ordered by `dates.sortYear`, grouped by period, with search and filters (period, category, linked course,
  person, place, date reliability, confidence) kept in the URL. Each event page (`/timeline/:id`) shows
  dual-calendar dates, source alternatives, context, recorded disagreements, and related people, places,
  articles, glossary terms, lessons and sources.
- **Historical map** (`/map`): the 7 places with verified coordinates on a local Natural Earth basemap —
  1:110m land and coastlines plus the 1:10m international land-boundary layer (2,028 lines), with Persian
  country names. No tiles, API key or external service. Nearby places share one cluster marker that zooms
  in and lists its places; each place opens a panel with its events. The 8th place (کوه رضوی) has no
  verified location and is listed without a marker. The map is a lazily loaded chunk and has an accessible
  text list that works without it.
- **Reference material**: 21 biographies, 30 sourced facts (`/facts`), 70 glossary terms (`/glossary`) and
  a bibliography of 71 works grouped by type (`/sources`), each source linking to the events that cite it.
- **Learning** (`/learn`): 19 articles in three levels, a seven-step beginner path (`/learn/steps/:id`),
  and two courses:
  - `/learn/iran-shia` — «تاریخ تشیع در ایران», 10 lessons.
  - `/learn/mahdism-iran` — «تاریخ اندیشه مهدویت در ایران», 9 lessons.
- Persian RTL interface, self-hosted Vazirmatn and Inter, emerald and gold design system, light and dark
  themes, and the project logo (emerald and gold arch emblem) in the header.

## Content statistics

Counted from `src/data` on 2026-12-12:

| Dataset | Count |
| --- | --- |
| Timeline events | 58 |
| People | 21 |
| Places (7 mapped, 1 list-only) | 8 |
| Periods | 4 |
| Categories | 6 |
| Sources | 71 |
| Articles | 19 |
| Facts | 30 |
| Glossary terms | 70 |
| Reading path steps | 7 |
| Course C1 lessons («تاریخ تشیع در ایران») | 10 |
| Course C2 lessons («تاریخ اندیشه مهدویت در ایران») | 9 |
| Event → lesson references (19 events, one each) | 19 |
| Images in `public/images` and the manifest | 42 |

## Stack

React 19, TypeScript, Vite 8, Tailwind CSS 4 (CSS-first tokens), React Router 8, Vitest, ESLint,
Wrangler static assets. Data is JSON imported at build time; there is no backend and no database.

## Local development

The repository ships `bun.lock`. Use Bun, or `npm install` (there is no `package-lock.json`, so `npm ci`
fails).

```sh
bun install --frozen-lockfile   # or: npm install
npm run dev                     # http://127.0.0.1:5351
npm run check                   # typecheck + lint + tests + data validation + build
```

Individual steps:

```sh
npm run validate:data
npm test
npm run typecheck
npm run lint
npm run build
npx vite preview --host 127.0.0.1 --port 5351 --strictPort
```

Browser checks drive headless Chrome over the DevTools protocol against that preview:

```sh
node scripts/browser-check.mjs        # 49 checks: hub, steps, glossary, layout, both viewports
node scripts/timeline-check.mjs       # 30 checks: timeline, event pages, lesson links, images
node scripts/iran-shia-check.mjs      # 125 checks: course C1
BASE_URL=http://127.0.0.1:5351 node scripts/mahdism-iran-check.mjs   # 151 checks: course C2
node scripts/article-check.mjs        # 58 checks: articles
node scripts/map-check.mjs            # 70 checks: map, clustering, zoom/pan/touch, mobile
```

`scripts/build-geography.mjs` regenerates the border and label data from Natural Earth and needs network
access; it is not part of `npm run check`.

## Deployment (Cloudflare Workers static assets)

`wrangler.jsonc` is static-only: Worker `mahdi`, assets from `./dist`,
`not_found_handling: single-page-application`, no Worker script and no bindings.

```sh
npx wrangler login
npm run deploy            # build + wrangler deploy
npm run preview:worker    # build + local Worker preview
```

The `workers.dev` host comes from the Cloudflare account, not from the repository. On another account the
host changes; read it from the dashboard instead of guessing.

## Documentation

- `docs/HANDOFF.md` — architecture, data rules, research standards, testing, Git and Cloudflare workflow.
- `docs/research.md` — the checked source record.
- `docs/progress.md` — session-by-session project log.

## Research notes and known limits

Sources are opened and read before they are marked `verified`; bibliographic details and URLs are stored in
`src/data/sources.json`. Persian texts are original summaries, not translations. Conflicting reports (for
example the birth year of the twelfth Imam, the day of al-Askari's death, the historiography of the four
deputies, the year of Fatima Ma'suma's death) are recorded as alternatives with attribution.

- The land and coastline layer is 1:110m while country borders are 1:10m, so a border can end a few
  kilometres past the coarse coastline at high zoom.
- Country borders are the modern Natural Earth reference layer, not historical borders; disputed or
  undefined lines follow the dataset with no commentary.
- Some coordinates are city centres (قم, بغداد) or approximate (کوفه, ری); each place record states its
  precision.
- The map's two-finger pinch and one-finger pan were verified with emulated touch in headless Chrome, not
  on a physical device.
