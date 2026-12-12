# Mahdi Timeline | گاه‌شمار مهدویت

An educational Persian (RTL) archive of the history of Mahdism in Twelver Shi'ism and of Shi'ism in Iran:
an interactive timeline, event pages, biographies, short historical facts, a searchable glossary, a sources
bibliography, a learning hub of articles, and two complete multi-lesson courses.

## What the site contains

Four parts share one design system and one data folder:

- **Interactive timeline** (`/timeline`): 58 events from early Islamic messianic movements to the modern
  period, sorted by `dates.sortYear`, grouped by period, with search and filters (period, category, linked
  course, person, place, date reliability, historical confidence) synced to the URL. Each event has its own
  page (`/timeline/:id`) with dual-calendar dates, source alternatives, context, significance, recorded
  disagreements, and related lessons, people, places, articles, glossary terms and sources. Nineteen events
  name the course lesson that explains them; every lesson page lists its own related events, derived from the
  event records.
- **Historical map** (`/map`): the 7 places with verified coordinates drawn on a local Natural Earth
  basemap (land, coastlines and modern country borders with Persian country names; no tiles, no API key,
  no external service). Nearby places share one numbered marker that zooms in and lists its places, so every
  city stays selectable, and each place opens a panel with its events, people and C1/C2 lessons. Search and
  period, category and place filters live in the URL. One place (کوه رضوی) has no usable location and is
  listed without a marker. An accessible list of every place and its events works without the map, which is
  a lazily loaded chunk.
- **Reference material**: 21 biographies shown on the timeline and event pages, 30 short sourced facts
  (`/facts`), 70 glossary terms (`/glossary`) and a bibliography grouped into primary, classical, academic and
  encyclopedia works (`/sources`), with links to the events that cite each source.
- **Educational section** (`/learn`): 19 articles in three levels, a seven-step beginner reading path
  (`/learn/steps/:stepId`), and two full courses:
  - `/learn/iran-shia` — «تاریخ تشیع در ایران», 10 lessons, from the Islamic conquest to the present.
  - `/learn/mahdism-iran` — «تاریخ اندیشه مهدویت در ایران», 9 lessons, from early expectations to
    Shaykhism, Babism, the Baha'i Faith and the modern period.

Each course has a landing page and one page per lesson (`/learn/<course>/<lessonId>`), with objectives, a
table of contents, a short chronology, takeaways, glossary chips, further reading, source cards and
previous/next navigation. Course data lives in its own lazily loaded chunk, and every educational route is
lazy in `src/App.tsx`, so the initial bundle stays small.

Persian RTL interface, self-hosted Vazirmatn and Inter, an emerald and glass visual system, and light/dark
themes.

## Content statistics

Counted from the JSON files in `src/data` on 2026-12-11 (the interface reads the same values at runtime):

| Dataset | Count |
| --- | --- |
| Timeline events | 58 |
| People | 21 |
| Places | 8 |
| Periods | 4 |
| Categories | 6 |
| Glossary terms | 70 |
| Historical facts | 30 |
| Sources | 71 |
| Articles | 19 |
| Seven-step reading path | 7 |
| Course C1 lessons («تاریخ تشیع در ایران») | 10 |
| Course C2 lessons («تاریخ اندیشه مهدویت در ایران») | 9 |
| Images | 42 |

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Vitest, ESLint, Wrangler (static assets).

## Local development

The repository ships a Bun lockfile; `npm install` works too.

```sh
bun install            # or: npm install
npm run dev            # http://127.0.0.1:5351
npm run validate:data
npm test
npm run typecheck
npm run lint
npm run build
npm run check          # typecheck + lint + tests + data validation + build
```

`npm run validate:data` checks every dataset and both courses: duplicate ids, unknown cross-references,
malformed dates and URLs, glossary links to courses and lessons, image files and credits. The browser
checks in `scripts/` drive headless Chrome over the DevTools protocol against a production preview:

```sh
npm run build && npx vite preview --host 127.0.0.1 --port 5351
node scripts/browser-check.mjs        # hub, steps, glossary and layout
node scripts/iran-shia-check.mjs      # C1 landing and lessons
node scripts/mahdism-iran-check.mjs   # C2 landing and lessons
node scripts/timeline-check.mjs       # timeline, event pages, lesson links
node scripts/map-check.mjs            # map, clustering, zoom/pan/touch, panels, lazy loading, mobile layout
node scripts/build-geography.mjs      # regenerate country borders and labels from Natural Earth (network)
```

## Deployment (Cloudflare Workers Static Assets)

`wrangler.jsonc` is static only: Worker name `mahdi`, assets from `./dist`,
`not_found_handling: single-page-application`, no Worker script and no bindings.

```sh
npx wrangler login
npm run deploy          # build + wrangler deploy
npm run preview:worker  # local Worker preview of the built assets
```

The public address is built from two separate values: the Worker name (`mahdi`, set in `wrangler.jsonc`)
and the `workers.dev` subdomain assigned to the Cloudflare account. The subdomain is an account-level
setting and is not stored in this repository. The completed version was deployed on 2026-12-11 and served
from `https://mahdi.kruxe.workers.dev`; on a different account the host part changes and the address must be
read from the Cloudflare dashboard rather than guessed from the project name.

For Workers Builds, connect the GitHub repository with build command `npm run build` and deploy command
`npx wrangler deploy`.

## Historical sources and limitations

Research rests on fetched reference works, above all Encyclopaedia Iranica entries (Halm on al-Askari,
Klemm on the deputies, Arjomand on *ḡayba*, Amir-Moezzi on the Twelver concept of the Mahdi, Hermann on
Shaykhism, MacEoin on Babism and Azali Babism, Cole on the Baha'i Faith, Aigle on the Sarbadars, Kasheff on
Safavid Gilan), the Encyclopaedia of Islam entry on the Nurbakhshiyya, Britannica entries, and the classical
Imami corpus those works cite (al-Kulayni, al-Nu'mani, Ibn Babawayh, al-Mufid, al-Tusi, al-Majlisi,
al-Nawbakhti, al-Qummi).

- Persian texts are original summaries, not translations or reproductions.
- Conflicting reports — the birth year of the twelfth Imam, the day of al-Askari's death, the historiography
  of the four deputies, the year of Fatima Ma'suma's death, the leadership of the Nurbakhshiyya after its
  founder — are recorded as alternatives with attribution.
- The bibliographic data of classical works and academic monographs comes from the reference bibliographies;
  their Arabic or English texts were not collated, and the sources page says so plainly.
- The archive is deliberately selective: it covers developments relevant to the history of Mahdism and of
  Shi'ism in Iran, not Islamic history in general. Safavid and contemporary Iran are now covered where they
  bear on that subject, in course C1 and lessons 3, 4 and 9 of C2.

See `docs/research.md` for the checked source record and `docs/progress.md` for the project log.
