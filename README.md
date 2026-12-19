# Mahdi Timeline | گاه‌شمار مهدویت

A Persian (RTL) educational website made of two complementary parts:

- **A historical and educational archive** of the history of Mahdism in Twelver Shi'ism and of Shi'ism
  and Mahdist thought in Iran: periods, events, people, places, a map, two courses, articles, a glossary,
  facts, a bibliography and an image archive.
- **«افق مهدوی»** (*Horizon of Mahdism*), an analytical, perspective-driven section labelled
  «بخش تحلیلی و دیدگاهی». Its eight articles connect Mahdism to four themes: civilization and the
  desirable just society; reform, revolution and the role of the people; domination and colonialism
  and the difference between real threat analysis and enemy-making; and waiting and social
  responsibility. These articles are analysis and opinion, not consensus history. The historical
  archive is the documented reference part of the site; «افق مهدوی» reads that history through
  questions of civilization, justice, social change and responsibility.

Official site: <https://mahdi.kruxe.workers.dev> (the same deployment also answers at
<https://mahdi-timeline.kruxe.workers.dev>).

## What the site contains

- **Timeline** (`/timeline`): 58 events from early Islamic messianic movements to the compilation of
  *Bihar al-Anwar* (686–1699), ordered by `dates.sortYear`, grouped in four periods and six categories.
  Search and filters (period, category, linked course, person, place, date reliability, historical
  confidence) are kept in the URL. Each event page (`/timeline/:id`) shows dual-calendar dates, source
  alternatives, context, recorded disagreements, images, and related people, places, articles, glossary
  terms, lessons and sources.
- **Historical map** (`/map`): 7 mapped places on a local Natural Earth basemap — 1:110m land and
  coastlines plus the 1:10m international land-boundary layer (2,028 lines) with Persian country names.
  No tiles, API key or external service. Nearby places share one cluster marker; each place opens a
  panel with its events. کوه رضوی has no mapped coordinates and is listed without a marker. The map is a
  lazy-loaded chunk and has an accessible text list that works without it.
- **Learning** (`/learn`): 19 articles in three levels (10 beginner, 6 intermediate, 3 advanced), a
  seven-step beginner path (`/learn/steps/:id`), and two courses:
  - `/learn/iran-shia` — «تاریخ تشیع در ایران», 10 lessons from the first Islamic century to today.
  - `/learn/mahdism-iran` — «تاریخ اندیشه مهدویت در ایران», 9 lessons from early expectations to the
    contemporary period.
- **«افق مهدوی»** (`/horizon`): eight analytical articles across four axes (civilization, revolution,
  resistance, expectation). Every article has «خلاصه و آشنایی» (Layer 1) and «متن اصلی» (Layer 2).
  «مطالعه عمیق‌تر» (Layer 3) exists for articles 01–04 only:
  `what-is-civilization`, `justice-and-the-desired-society`, `reform-revolution-social-change` and
  `peoples-role-in-history`. Each deep study has 6 terms, 8 sources, 4 perspectives, 4 research
  questions, guided reading and a bibliography. Articles 05–08 show two layers; there `?layer=deep`
  falls back to the summary. Each article links to related lessons, articles and events of the
  historical archive.
- **Reference material**:
  - `/sources`: a bibliography of 71 works in four data types — 5 primary sources, 4 classical
    theological works, 7 academic studies and 55 encyclopedia entries — with search, anchored category
    sections, bibliographic metadata, links where recorded (56 works), and related events, articles,
    lessons, glossary terms, people and places. References of «افق مهدوی» (Layers 1–3) are kept in a
    separate, clearly titled section of the same page because they live outside `sources.json`.
  - `/glossary`: 70 terms with search (`?q=`).
  - `/facts`: 30 short sourced facts with a period filter.
  - 21 people records linked from events, places and the timeline filters.
- **Image archive**: 59 credited images in `public/images` and `src/data/images.json` (creator,
  license, source URL and caption for each), shown as figures in event pages, lessons, articles and the
  «آرشیو تصویری» grid on `/about`.
- Persian RTL interface, self-hosted Vazirmatn and Inter, emerald and gold design tokens, light and
  dark themes, and the project logo (emerald and gold arch emblem) in the header.

## Content statistics

Counted from `src/data` on 2026-12-19:

| Dataset | Count |
| --- | --- |
| Timeline events | 58 |
| People | 21 |
| Places (7 mapped, 1 list-only) | 8 |
| Periods | 4 |
| Categories | 6 |
| Sources (primary 5, classical 4, academic 7, encyclopedia 55) | 71 |
| Sources with a recorded URL | 56 |
| Articles (beginner 10, intermediate 6, advanced 3) | 19 |
| «افق مهدوی» articles (Layer 1) | 8 |
| «افق مهدوی» main texts (Layer 2) | 8 |
| «افق مهدوی» deep studies (Layer 3, articles 01–04) | 4 |
| Facts | 30 |
| Glossary terms | 70 |
| Reading path steps | 7 |
| Course C1 lessons («تاریخ تشیع در ایران») | 10 |
| Course C2 lessons («تاریخ اندیشه مهدویت در ایران») | 9 |
| Event → lesson references (19 events, one each) | 19 |
| Images in `public/images` and the manifest | 59 |

## Stack

React 19.2, TypeScript 5.9, Vite 8, Tailwind CSS 4 (CSS-first tokens), React Router 8, Vitest 5,
ESLint 10, tsx and Wrangler 4. Content is typed JSON imported at build time; there is no backend, no
database, no SSR and no CI/CD pipeline.

## Architecture

- **SPA with client-side routing**: `src/App.tsx` defines the routes with `BrowserRouter`; every route
  is rendered from React function components.
- **Lazy loading**: route pages are split with `React.lazy`, the map component (`HistoricalMap`) is its
  own chunk, and the «افق مهدوی» Layer 2 and Layer 3 JSON files load on demand through
  `src/data/horizonMain.ts` and `src/data/horizonDeep.ts`.
- **Typed JSON content**: content lives in `src/data/*.json`, with interfaces in `src/types/` and
  indexed access plus computed counts in `src/data/index.ts`.
- **Data validation**: `scripts/validate-data.ts` and `src/utils/dataValidation.ts` check ids, dates,
  references, source ids, Horizon layers and image metadata; the browser checks also scan public
  pages for internal verification wording.
- **Local geodata**: Natural Earth land, coastline, boundary lines and Persian country labels are
  stored in `src/data/geography/` and drawn locally without tiles or runtime services.
- **Static delivery**: Vite builds to `dist/`; Cloudflare Workers Static Assets serves `dist/` with an
  SPA fallback. `wrangler.jsonc` has no Worker script and no bindings.
- **Fonts**: Vazirmatn and Inter come from `@fontsource-variable` packages and are served from the same
  static site.

## Local development

The repository ships `bun.lock`. Use Bun (or `npm install`; there is no `package-lock.json`, so
`npm ci` fails). Scripts are run with npm, exactly as listed in `package.json`:

```sh
bun install --frozen-lockfile   # install dependencies from bun.lock
npm run dev                     # vite --host 127.0.0.1 (http://127.0.0.1:5351)
npm run build                   # vite build → dist/
npm run preview                 # vite preview --host 127.0.0.1
npm run lint                    # eslint .
npm run typecheck               # tsc --noEmit
npm run test                    # vitest run
npm run validate:data           # tsx scripts/validate-data.ts
npm run check                   # typecheck + lint + test + validate:data + build
```

`npm run check` currently passes with 163 tests in 17 files.

Optional browser checks drive headless Chrome over the DevTools protocol against the preview server:

```sh
npx vite preview --host 127.0.0.1 --port 5351 --strictPort
node scripts/browser-check.mjs        # hub, steps, glossary, facts, about, sources, layout, themes
node scripts/timeline-check.mjs       # timeline and event pages
node scripts/iran-shia-check.mjs      # course C1
BASE_URL=http://127.0.0.1:5351 node scripts/mahdism-iran-check.mjs   # course C2
node scripts/article-check.mjs        # learning articles
node scripts/map-check.mjs            # map, clustering, zoom/pan/touch, mobile
node scripts/horizon-check.mjs        # «افق مهدوی» layers, deep citations, layout
```

`scripts/build-geography.mjs` regenerates the geography JSON from Natural Earth and needs network
access; it is not part of `npm run check`.

## Project tree

```text
.
├── docs/                  HANDOFF.md, research.md, progress.md, Horizon notes
├── public/                favicon, brand logo, images/ (59 photos)
├── scripts/               validate-data.ts, build-geography.mjs, browser checks
├── src/
│   ├── components/        shared UI: Nav, Footer, SourceList, ImageArchive, map/HistoricalMap
│   ├── data/              typed JSON datasets, geography/, horizon/ (Layers 1–3), index.ts
│   ├── lib/               theme, document title, course metadata, learning path
│   ├── pages/             route pages (Home, SourcesPage, About, Horizon…, Timeline…)
│   ├── types/             TypeScript interfaces for every dataset
│   ├── utils/             validation, search, dates, geo, map helpers and unit tests
│   ├── App.tsx            routes and lazy page loaders
│   ├── main.tsx           entry point
│   └── styles.css         Tailwind theme tokens for light and dark modes
├── index.html
├── package.json           scripts and dependencies
├── bun.lock               lockfile
├── vite.config.ts         Vite + React + Tailwind build config
├── wrangler.jsonc         static Cloudflare Worker config
├── tsconfig.json
└── eslint.config.js
```

## Deployment (Cloudflare Workers static assets)

`wrangler.jsonc` configures the static-only Worker `mahdi`: assets from `./dist`,
`not_found_handling: "single-page-application"` (SPA fallback for client-side routes), `workers_dev:
true`, compatibility date `2026-12-07`, and no `main` script or bindings.

```sh
npx wrangler login
npm run deploy            # npm run build && wrangler deploy
npm run preview:worker    # npm run build && wrangler dev
```

The `workers.dev` host comes from the Cloudflare account, not from the repository. The current
deployment is live at <https://mahdi.kruxe.workers.dev> and <https://mahdi-timeline.kruxe.workers.dev>.

## Documentation

- `docs/HANDOFF.md` — architecture, data rules, research standards, testing, Git and Cloudflare workflow.
- `docs/research.md` — the checked source record.
- `docs/progress.md` — session-by-session project log.
- `docs/horizon-verification-todo.md` — internal list of «افق مهدوی» references and claims to verify.
- `docs/horizon-layer-three-source-audit.md` — internal source audit for Layer 3 (articles 01–04).

## Research notes and known limits

- Bibliographic data and URLs are stored in `src/data/sources.json`. Internal verification metadata
  exists in the data layer for maintainers and is not rendered on public pages.
- Persian texts are original summaries, not translations. Conflicting reports (for example the birth
  year of the twelfth Imam, the day of al-Askari's death, the historiography of the four deputies and
  the year of Fatima Ma'suma's death) are recorded as alternatives with attribution.
- «افق مهدوی» is analytical and perspective-driven, not a historical report. Its references — Layer 1
  and Layer 2 article references plus the Layer 3 bibliography — are stored with the Horizon articles,
  are listed in a separate section of `/sources`, and are not merged into `sources.json`.
- Some recorded source links could not be opened by automated checks: iranicaonline.org and
  britannica.com answer `403` to scripted requests, and uscpress.com timed out; the stored URLs were
  kept as recorded.
- The land and coastline layer is 1:110m while country borders are 1:10m, so a border can end a few
  kilometres past the coarse coastline at high zoom. Country borders are the modern Natural Earth
  reference layer, not historical borders.
- Some coordinates are city centres (قم, بغداد) or approximate (کوفه, ری); each place record states its
  precision.
- The map's two-finger pinch and one-finger pan were verified with emulated touch in headless Chrome,
  not on a physical device.
