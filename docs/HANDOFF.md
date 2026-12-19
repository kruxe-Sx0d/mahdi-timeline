# Developer handover — Mahdi Timeline

Updated 2026-12-17 against `main` at `e459d1c`. Everything below was checked against the code in this
repository, not against earlier notes. Where a fact could not be confirmed, the text says
"needs confirmation".

---

## A. Overview

**Purpose.** «گاه‌شمار مهدویت» is a Persian (RTL) educational archive of the history of Mahdism in Twelver
Shi'ism and of Shi'ism in Iran. It publishes a sourced timeline, event pages, a historical map, reference
material (people, places, facts, glossary, bibliography), articles, a seven-step reading path, two
multi-lesson courses, and «افق مهدوی», an analytical section of eight articles with up to three reading
layers. It is a static site: no accounts, no user data, no backend.

**Audience of this document.** A co-maintainer with GitHub and Cloudflare access who has to add content,
fix a bug, review a change, or deploy — without having spoken to the previous maintainer.

**Production environment.** Cloudflare Workers static assets, Worker name `mahdi`:

- Public URL: <https://mahdi.kruxe.workers.dev>
- Source of truth: `main` in `kruxe-Sx0d/mahdi-timeline`
- Build output: `dist/` (produced by `vite build`), served as static assets with SPA fallback

**Scope of the repository.** App code in `src/`, content in `src/data/` and `public/images/`, build and
browser checks in `scripts/`, documentation in `docs/`. Historical content is deliberately selective: it
covers what bears on the history of Mahdism and of Shi'ism in Iran, not Islamic history in general. The
historical sections are source-based educational content; «افق مهدوی» is labelled «بخش تحلیلی و دیدگاهی»
and is analytical and perspective-driven.

---

## B. Stack

Verified from `package.json`, `vite.config.ts`, `index.html` and `src/styles.css`.

| Area | Choice | Where |
| --- | --- | --- |
| UI library | React 19.2 | `src/main.tsx`, `src/App.tsx` |
| Language | TypeScript 5.9, `tsc --noEmit` | `tsconfig.json` |
| Bundler / dev server | Vite 8.3, dev port 5351 | `vite.config.ts` |
| Styling | Tailwind CSS 4.3 via `@tailwindcss/vite`, CSS-first `@theme` tokens | `src/styles.css` |
| Routing | React Router 8.5 (`BrowserRouter`) | `src/App.tsx` |
| Icons | `lucide-react` | components |
| Fonts | Self-hosted `@fontsource-variable/vazirmatn` and `inter` | `src/styles.css` imports |
| Tests | Vitest 5.1 (`npm test`) | `src/utils/*.test.ts` |
| Lint | ESLint 10 with `typescript-eslint` and `react-hooks` | `eslint.config.js` |
| Data validation | `tsx scripts/validate-data.ts` | `scripts/`, `src/utils/dataValidation.ts` |
| Deploy | Wrangler 4.171, static assets only | `wrangler.jsonc` |
| Package manager | Bun, `bun.lock` (no `package-lock.json`) | repository root |

**Runtime requirements.**

- Node.js: tested with 22.24.0 (the local machine). Vite 8 needs a modern Node; the exact minimum is
  **needs confirmation** — use Node 22 LTS or newer.
- Bun 1.4.5 was used to install with `bun.lock`.
- The browser checks need a Chrome or Chromium binary on `PATH` (`google-chrome` on this machine) and do
  not use Playwright or any test-runner dependency.

**Build shape.** One HTML entry, one main JS chunk, lazy chunks per page, a separate chunk for the map
component, and JSON content inlined into those chunks. There is no SSR and no Worker script.

---

## C. Architecture

### Directories

| Path | Contents |
| --- | --- |
| `src/App.tsx` | Router, lazy page imports, scroll manager, skip link, Suspense fallback |
| `src/main.tsx` | React root, imports `src/styles.css` |
| `src/styles.css` | Tailwind import, semantic colour tokens for both themes, fonts, component classes |
| `src/pages/` | One file per route (18 pages) |
| `src/components/` | Shared UI: `Nav`, `Footer`, `Timeline`, `EventCard`, `Filters`, `SourceList`, `CourseViews`, … |
| `src/components/map/HistoricalMap.tsx` | The map surface: camera, borders, labels, markers, clusters, controls |
| `src/data/` | Content JSON, plus `index.ts` (exports, indexes, derived lists) and Horizon loaders (`horizonMain.ts`, `horizonDeep.ts`) |
| `src/data/iranShia/`, `src/data/mahdismIran/` | Lesson JSON files and their course modules |
| `src/data/geography/countries.json` | Generated border lines and country label points |
| `src/types/` | TypeScript interfaces for every record type |
| `src/lib/` | Small helpers: theme, document title, category colours, learning path, `cx` |
| `src/utils/` | Pure logic with tests: dates, filters, course links, map camera/layout, reading time, validation (including Horizon layers) |
| `public/` | `favicon.svg`, `brand/` (logo), `images/` (59 images listed in `images.json`) |
| `scripts/` | Data validation, geography build, seven browser checks |
| `docs/` | `HANDOFF.md`, `research.md` (source record), `progress.md` (session log), Horizon verification todo and Layer 3 source audit |

### Routing

All routes live in `src/App.tsx`. Only `Home` is in the initial bundle; every other page is
`lazy(() => import(...))` behind one `<Suspense>` with a Persian loading fallback.

| Route | Page | Notes |
| --- | --- | --- |
| `/` | `Home` | Eager, part of the entry chunk |
| `/timeline` | `TimelinePage` | Filters and search synced to the URL |
| `/timeline/:eventId` | `EventDetail` | Event record plus derived relations |
| `/map` | `MapPage` | Lazily imports `HistoricalMap` in turn |
| `/learn` | `LearnPage` | Articles, path, courses |
| `/learn/steps/:stepId` | `StepPage` | Reading path |
| `/learn/iran-shia` | `IranShiaPage` | Course C1 landing |
| `/learn/iran-shia/:lessonId` | `IranShiaLessonPage` | Lesson page |
| `/learn/mahdism-iran` | `MahdismIranPage` | Course C2 landing |
| `/learn/mahdism-iran/:lessonId` | `MahdismIranLessonPage` | Lesson page |
| `/learn/:articleId` | `ArticlePage` | Article |
| `/horizon` | `HorizonPage` | «افق مهدوی» landing: eight analytical articles in four axes |
| `/horizon/:slug` | `HorizonArticlePage` | Three-layer article view; Layer 3 deep study only for articles 01–04 |
| `/glossary`, `/facts`, `/sources`, `/about` | Reference pages | |
| `*` | `NotFound` | |

Each course module (`src/data/iranShia.ts`, `src/data/mahdismIran.ts`) imports its lesson JSON and exports a
course object with `id`, `title`, `basePath`, `lessons` and metadata (`src/lib/courseMeta.ts`).

### Data loading

`src/data/index.ts` imports the JSON files, casts them to the types, and exports:

- the arrays (`events`, `people`, `places`, `periods`, `categories`, `sources`, `articles`, `glossary`,
  `facts`, `images`), a `datasets` object, and `Map` indexes by id (`eventById`, `sourceById`, …);
- sorted and derived lists (`chronologicallySortedEvents`, `sortedArticles`, `sortedGlossary`,
  `mappedPlacesData`, `unmappedPlacesData`);
- relation helpers (`eventsForSource`, `eventsForPerson`, `eventsForPlace`, `articlesForEvent`,
  `termsForEvent`, …) and a `counts` object.

Because JSON is imported at build time, the content is part of the JS chunks: content edits need a rebuild,
and the timeline/lesson pages carry their own data. Site-wide counts are computed from the arrays — never
hardcode a count in a component.

The «افق مهدوی» data is separate. Layer 1 (summary) for all eight articles is in
`src/data/horizon/article-01..08.json`, imported by `src/data/horizon.ts`. Layer 2 (main text) for all
eight is in `src/data/horizon/main/article-01..08.json` and loads lazily through `src/data/horizonMain.ts`.
Layer 3 («مطالعه عمیق‌تر») exists only for articles 01–04 (`what-is-civilization`,
`justice-and-the-desired-society`, `reform-revolution-social-change`, `peoples-role-in-history`), with
files in `src/data/horizon/deep/article-01..04.json`, lazy loader `src/data/horizonDeep.ts` and exported
slug list `horizonDeepIds`. Articles 05–08 have no Layer 3 data, show only the summary and main tabs, and
treat `?layer=deep` as the summary. `validateHorizon`, `validateHorizonMain` and `validateHorizonDeep` in
`src/utils/dataValidation.ts` check structure, references and citation markers.

### Shared components

`Nav` (header, logo, links, theme toggle, mobile menu), `Footer`, `Container`, `PageHeader`,
`SectionHeading`, `Ornament`, `Badge`, `DateDisplay`, `EventCard`, `Timeline`, `Filters`,
`TimelineOverview`, `EventLessonCards`, `RelatedLessonLinks`, `SourceList`, `PersonCard`, `TermCard`,
`FactCard`, `ArticleCard`, `ContextFigure`, `EventFigure`, `ImageArchive`, `CourseViews`,
`LearningPath`, `EmptyState`.

`CourseViews.tsx` renders lesson lists and lesson bodies for both courses; `EventLessonCards.tsx` loads
the needed course chunk only when an event links a lesson of that course.

---

## D. Content and data

All content is JSON under `src/data/`. Types are in `src/types/`. Ids are lowercase ASCII slugs, stable and
referenced from other files: never rename an id without updating every reference and re-running
`npm run validate:data`.

### Datasets

| File | Shape (main fields) | Count (2026-12-17) |
| --- | --- | --- |
| `events.json` | `id, title, englishTitle, period, category, dates{hijri,gregorian,sortYear,precision,alternatives}, dateReliability, confidence, verificationStatus, summary, description, historicalContext, significance, disputes[], relatedPeople[], relatedLocations[], sourceIds[], relatedLessons[], featured?, image?` | 58 |
| `people.json` | `id, name, englishName, alternativeNames[], …` | 21 |
| `places.json` | `id, name, englishName, description, historicalRelevance, sourceIds[], verificationStatus, geography?{latitude,longitude,precision,verificationStatus,note,sourceRefs[],coordinateSource{name,url}}` | 8 |
| `periods.json` | `id, title, order, …` | 4 |
| `categories.json` | `id, title, …` | 6 |
| `sources.json` | `id, title, author, type, publication, url, verificationStatus, scope, verificationNote` | 71 |
| `articles.json` | `id, title, level, summary, introduction, sections[], relatedEvents[], relatedPeople[], relatedArticles[], relatedTerms[], sourceIds[]` | 19 |
| `facts.json` | `id, title, content, relatedPeriod, relatedEvents[], relatedArticles[], sourceIds[]` | 30 |
| `glossary.json` | `id, term, englishTerm, definition, historicalContext, relatedTerms[], relatedArticles[], sourceIds[]` | 70 |
| `images.json` | `id, file, title, creator, license, licenseUrl, sourceUrl, date, alt, caption, licenseVerified, bytes` | 59 |
| `steps.json` / `steps.ts` | Seven-step reading path referencing events and articles | 7 |
| `iranShia/lesson-01…10.json` | `id, order, title, subtitle, period, durationMinutes, intro, objectives[], sections[{heading,paragraphs[]}], chronology[], takeaways[], terms[], articles[], sources[]` | 10 |
| `mahdismIran/lesson-01…09.json` | Same lesson shape | 9 |
| `horizon/article-01…08.json` | Layer 1 «خلاصه و آشنایی»: `id, axis, title, summary, intro, sections, keyIdea, closing, reflection, references, related` | 8 |
| `horizon/main/article-01…08.json` | Layer 2 «متن اصلی»: `id, intro, sections, images, references` | 8 |
| `horizon/deep/article-01…04.json` | Layer 3 «مطالعه عمیق‌تر» for articles 01–04: `id, intro, centralQuestion, scope, sections, criticalEvaluation, terms, sources, perspectives, questions, guidedReading` | 4 |

### The event ↔ lesson rule (important)

- Event-to-lesson links exist **only** in `relatedLessons` on the event record:
  `[{ "course": "iran-shia", "lessonId": "buyid-period" }]`.
- Lesson JSON files must never contain an event list. There is no `events` field on lessons; a test in
  `src/utils/courseLinks.test.ts` asserts that lesson objects have no such key.
- The reverse direction (a lesson page listing its events) is derived at runtime by
  `eventsForLesson()` in `src/utils/courseLinks.ts`, which filters the event array on every call.
- `lessonsForEvent()` resolves stored references against the real course data, so titles and order always
  come from the lesson; an unknown reference is dropped instead of rendering a dead link.
- Current state: 19 references over 19 events, one each.
- `validateDatasets()` fails when an event or glossary record carries `relatedLessons` but no course list
  was supplied, so the validation cannot silently skip the course checks.

### The «افق مهدوی» layer coverage

- The section is labelled «بخش تحلیلی و دیدگاهی» and is separate from the historical sections.
- Layer 1 «خلاصه و آشنایی» covers all 8 articles across 4 axes.
- Layer 2 «متن اصلی» covers all 8 articles.
- Layer 3 «مطالعه عمیق‌تر» covers only articles 01–04 (`article-01.json` to `article-04.json` in
  `src/data/horizon/deep/`). Each study has a central question, scope, sections with inline source markers,
  6 terms, 8 sources, 4 perspectives, 4 research questions, guided reading in three groups and a
  bibliography.
- Articles 05–08 show two tabs (summary and main); Layer 3 for them is still in development and
  `?layer=deep` falls back to «خلاصه و آشنایی».
- Layer 3 evidence has not yet been source-verified. The internal records are
  `docs/horizon-verification-todo.md` and `docs/horizon-layer-three-source-audit.md`; do not present the
  analytical articles or their references as verified history.

### How to add or edit content

Always finish with `npm run validate:data`, then `npm test`, then `npm run build`.

| Task | Steps | Validation |
| --- | --- | --- |
| **Event** | Pick a new `id`; set `period` and `category` from existing ids; fill `dates` (`sortYear` is a number, `precision` from the type); write `summary`/`description` in Persian; link `relatedPeople`, `relatedLocations`, `sourceIds`; add `relatedLessons` only if a lesson explains it; set `dateReliability`, `confidence`, `verificationStatus`. | `npm run validate:data` (unknown ids, bad dates, missing sources), `npm test` (`content.test.ts`, `dateUtils.test.ts`) |
| **Lesson** | Add `src/data/iranShia/lesson-NN.json` (or `mahdismIran`), then import and append it in the course module with the next `order`; keep sections/objectives in the same style. | `npm run validate:data` (course structure, source ids), `npm test` (`iranShia.test.ts`, `mahdismIran.test.ts`) |
| **Source** | Add a record with real bibliographic data and the URL you opened; set `verificationStatus` only after reading the page; describe scope. | `npm run validate:data` (URL shape, duplicates), `npm test` (`dataValidation.test.ts`) |
| **Image** | Put the file in `public/images/`, add an `images.json` entry with `file`, `creator`, `license`, `sourceUrl`, `alt`, `caption`, `licenseVerified`, `bytes`; reference it from an event (`image`) or article (`imageId`). | `npm run validate:data` checks the file exists, is credited and licensed, and that any referenced `imageId` resolves |
| **Glossary term** | Add `id, term, englishTerm, definition, historicalContext`, link `relatedArticles` (at least one) and `sourceIds`. | `npm run validate:data`, `npm test` (`glossaryLinks.test.ts`, `content.test.ts`) |
| **Article** | Add front matter fields + `sections`, then link `relatedEvents`/`relatedTerms`/`sourceIds`; reading time is computed. | `npm run validate:data`, `node scripts/article-check.mjs` |
| **Fact** | Add `id, title, content, relatedPeriod, relatedEvents, sourceIds`. | `npm run validate:data` |
| **Place / coordinate** | Edit `geography` only with a recorded source; choose `precision` (`exact`, `city-center`, `approximate`, `region`) and write the Persian `note` that says what the point does and does not mark. | `npm run validate:data` + `npm test` (`placeGeo.test.ts`), then `node scripts/map-check.mjs` |

Validation currently reports two warnings and no errors: `jafar-al-askari` and `hallaj` have no dates.
Warnings do not fail the run.

---

## E. Research and editorial standards

These rules are not optional; they are how the archive keeps its credibility.

1. **Open the source.** A source is marked `verified` only after the page or book data was actually opened
   and read. Search-result snippets, generated summaries and memory are not sources.
2. **Record what you saw.** Store author, title, publication/volume/pages, URL and a short Persian `scope`
   note in `sources.json`; add the checked detail to `docs/research.md`.
3. **Separate layers.** State clearly whether a statement is documented history, a report transmitted by
   tradition, or a point of scholarly disagreement. Use `disputes[]` on the event for disagreements and
   attribute each position.
4. **Preserve uncertainty.** Never invent a date, a coordinate, a quotation or a reference. If a date is
   uncertain, keep the alternatives in `dates.alternatives` and set `dateReliability`/`confidence`
   honestly. If a place has no verified location, leave `geography` out — کوه رضوی is list-only for this
   reason.
5. **Persian style.** Clear, careful, accessible Persian; no polemic, no devotional excess, no political
   commentary; Persian numerals in display strings but machine numbers in fields.
6. **Places.** A place belongs in `relatedLocations` only when the event happened there, or when a named
   participant or institution central to the event was based there. Background mentions stay in the
   description. (Session 3D.1 removed قم and کوفه from `askari-surveillance` on this rule.)
7. **Event-to-lesson links.** Add `relatedLessons` only when the lesson text genuinely explains the event.
   A shared city, scholar or period is not evidence; no keyword matching.
8. **No forced coverage.** Do not add a link, a lesson paragraph or a source to fill a quota.
9. **Keep the analytical section distinct.** «افق مهدوی» is labelled «بخش تحلیلی و دیدگاهی»; its claims are
   analytical, not documented history. Layer 3 sources are listed for study and await the planned
   source-verification pass; `docs/horizon-verification-todo.md` tracks the checks.

The checked source record is `docs/research.md`; the chronological project log with per-session evidence is
`docs/progress.md`.

---

## F. Map

**Data is local and static.** No tiles, no API key, no geocoding service, no runtime network calls.

- `src/data/geography/countries.json` holds two generated layers:
  - `borders`: the Natural Earth **1:10m Admin 0 boundary lines — land** layer, 2,028 lines / 18,918
    points, clipped to the map extent and rounded to 3 decimals;
  - `labels`: 64 Persian country label points (`NAME_FA`, `LABEL_X`, `LABEL_Y`) from the 1:110m countries
    file, used for country names only.
  - `provenance` records dataset version (5.1.2), source URL, SHA-256 and feature counts.
- `scripts/build-geography.mjs` regenerates the file from Natural Earth. It needs network access, is not
  part of `npm run check`, and must not be run casually: the clipped box, rounding and version are part of
  the recorded provenance.
- The land and coastline polygons are the 1:110m base layer. Country borders are the **modern reference
  layer, not historical borders**; disputed or undefined lines follow the dataset and the interface says
  so. Because the two layers have different scales, a 1:10m border can end a few kilometres past the
  coarse coastline at high zoom.
- `src/components/map/HistoricalMap.tsx` draws everything in one camera: land, borders in one transformed
  group (projected once for performance), country labels, markers and clusters. `src/utils/mapCamera.ts`
  holds projection, zoom limits and interpolation; `src/utils/mapLayout.ts` does screen-space clustering
  (union-find, 42 CSS px radius) and label collision.
- Zoom: buttons, wheel with Ctrl/Cmd or when the map has focus, pinch; limits 0.9×–16× the fitted scale.
  Pan: drag with a 4 px threshold, one finger, arrow keys. Keys: `+`/`-`, `0`/`Home`, `Esc`.
- Controls are a `z-30` strip with 44×44 CSS px buttons above the markers (a cluster once covered them;
  fixed in Session 3C.1 and covered by a hit test in `scripts/map-check.mjs`).
- `MapPage` lazy-imports `HistoricalMap`; the map chunk is requested only on `/map`. URL parameters:
  `q`, `period`, `category`, `placeFilter`, `place`, `event`.
- `places.json` is the only place coordinates live. `isMappedPlace()` in `src/utils/geo.ts` decides whether
  a place gets a marker; places without `geography` appear in the text list only.
- DOM hooks used by the checks: `[data-camera]` (`lon,lat,scale`), `[data-borders]`, `[data-country-label]`,
  `[data-marker]`, `[data-cluster]`, `[data-cluster-place]`, `[data-map-control]`.

---

## G. Branding

| Asset | Path | Used by |
| --- | --- | --- |
| Logo, vector (primary) | `public/brand/mahdi-timeline-logo.svg` | Header brand in `src/components/Nav.tsx` |
| Logo, raster (fallback) | `public/brand/mahdi-timeline-logo.png` (1024×1024, transparent) | available for external use; not referenced in code |
| Favicon | `public/favicon.svg` (64×64, dark tile with a gold timeline mark) | `index.html` `<link rel="icon">` |

- The supplied mark is a symbol only (emerald `#075B49` arch, gold `#C8A333` inner arch and diamond,
  512×512 viewBox, no text). The site name «گاه‌شمار مهدویت» and `MAHDI TIMELINE` are separate text in
  `Nav.tsx` and must not be baked into an image.
- `Nav.tsx` renders `<img src="/brand/mahdi-timeline-logo.svg" alt="" width={36} height={36}
  loading="lazy" />`. The empty `alt` is correct because the adjacent text names the site. The explicit
  `width`/`height` prevent layout shift. `loading="lazy"` keeps the browser checks green: they require it
  on every `<img>` on the timeline. The file is a small SVG, so the delay is not visible.
- The favicon was left as the older mark: at 16 px the thin arch strokes of the new emblem are not clear.
  If it is replaced, test at 16 and 32 px in both themes.
- To replace the logo: keep the file names or update the one `src` in `Nav.tsx`; keep the artwork's
  proportions (square viewBox) and do not add text, borders, glow or shadows; keep `alt=""` while the text
  stays beside it, otherwise give it a short Persian label. The header is a flex row inside an RTL layout,
  so the logo automatically sits at the inline start (right); do not hardcode `left`/`right` or a margin
  direction. Check 390 px and 1280 px, both themes, and that the nav links do not collide.
- Colours come from CSS tokens in `src/styles.css` (`--gold`, `--accent`, …). Do not hardcode colours in
  components.

---

## H. Local setup

Prerequisites: Node.js 22 LTS or newer, Bun (or npm), Git, and Chrome/Chromium for the browser checks.

```sh
git clone https://github.com/kruxe-Sx0d/mahdi-timeline.git
cd mahdi-timeline
bun install --frozen-lockfile     # or: npm install
npm run dev                       # http://127.0.0.1:5351
```

`npm ci` fails: the repository has `bun.lock` and no `package-lock.json`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on 127.0.0.1 |
| `npm run validate:data` | Validates all datasets, both courses, the steps path, the Horizon layers and image files and credits |
| `npm test` | Vitest, 163 tests in 17 files |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Production build into `dist/` |
| `npm run check` | `typecheck` → `lint` → `test` → `validate:data` → `build` (the gate before any merge) |
| `npx vite preview --host 127.0.0.1 --port 5351 --strictPort` | Serves `dist/` the way the browser checks expect |
| `npm run deploy` | `build` + `wrangler deploy` |
| `npm run preview:worker` | `build` + `wrangler dev` (local Worker preview) |

The preview must use port **5351**: the browser checks hardcode `http://127.0.0.1:5351` and Chrome's
DevTools port 9222, except `scripts/mahdism-iran-check.mjs`, which defaults to port 5352 and DevTools 9223
and accepts `BASE_URL`.

---

## I. Testing

### Automated

| Layer | Command | Current result |
| --- | --- | --- |
| Unit and data tests | `npm test` | 163 tests, 17 files, pass |
| Data validation | `npm run validate:data` | pass with 2 warnings (two people have no dates) |
| Types / lint / build | `npm run typecheck`, `npm run lint`, `npm run build` | pass |
| General UI, hub, steps, glossary, layout, both viewports | `node scripts/browser-check.mjs` | 49/49 |
| Timeline, event pages, lesson links, images | `node scripts/timeline-check.mjs` | 30/30 |
| Course C1 | `node scripts/iran-shia-check.mjs` | 125/125 |
| Course C2 | `BASE_URL=http://127.0.0.1:5351 node scripts/mahdism-iran-check.mjs` | 151/151 |
| Articles | `node scripts/article-check.mjs` | 58/58 |
| Map, clustering, zoom/pan/touch, panels, mobile | `node scripts/map-check.mjs` | 70/70 |
| «افق مهدوی» layers 1–3, deep citations, layout | `node scripts/horizon-check.mjs` | 245/245 |

The browser checks talk to Chrome over the DevTools protocol and need a preview server plus a headless
Chrome started separately:

```sh
npm run build
npx vite preview --host 127.0.0.1 --port 5351 --strictPort &
google-chrome --headless=new --remote-debugging-port=9222 --user-data-dir=/tmp/mahdi-chrome about:blank &
node scripts/map-check.mjs
```

The scripts treat the page as data and report PASS/FAIL lines with a summary count. They do not run in
CI; there is no CI configuration in the repository.

**Image loading rule.** The checks require `loading="lazy"` on every `<img>` on the timeline, including the
header logo in `src/components/Nav.tsx`. If you add a new image to the header or the timeline, set the
attribute or `timeline-check.mjs` will fail.

### Manual

Not covered by the scripts and worth a look before a release: a real phone (touch target size, pinch feel,
iOS Safari), keyboard-only navigation through the timeline filters and the map controls, screen-reader
output for the map and the cluster list, and the light theme on a low-quality display.

---

## J. Git workflow for two co-maintainers

Principles: `main` is always deployable; one task per branch; small, focused commits; never commit straight
to `main`; review before merge; deploy only the verified integrated result.

```sh
git fetch origin
git switch -c fix/short-topic origin/main     # one branch per task
# work, then:
npm run check                                  # must pass
git add -A && git commit                        # focused message
git push -u origin fix/short-topic
```

Then open a pull request into `main`, have the other maintainer review the diff and the check output, and
merge with a merge commit. After the merge:

```sh
git switch main && git pull --ff-only
git merge-base --is-ancestor origin/main HEAD   # sanity check
npm run check                                   # on the integrated tree
```

Practical rules to avoid conflicts:

- Pull `origin/main` into your branch before you ask for review; resolve conflicts on the branch, not on
  `main`.
- Do not edit the same files at the same time. The hot spots are `docs/progress.md`, `src/data/events.json`,
  `src/data/geography/countries.json`, `scripts/build-geography.mjs`, `src/components/map/HistoricalMap.tsx`
  and `src/components/Nav.tsx`. Announce the file you are about to change.
- `docs/progress.md` conflicts on almost every parallel session: keep both reports, ordered by date, and
  do not delete another session's section.
- Never force-push a shared branch; never rewrite history that another person has pulled.
- Keep documentation commits separate from code commits so a rebase of docs does not touch data.

---

## K. Cloudflare deployment

- Worker name: `mahdi` (`wrangler.jsonc`). The `workers.dev` host belongs to the Cloudflare account; on a
  different account the public URL changes.
- Configuration: static assets only — `assets.directory = ./dist`,
  `not_found_handling = "single-page-application"`, `compatibility_date = 2026-12-07`, no `main`, no
  bindings, no routes.
- Build and deploy:

```sh
bun install --frozen-lockfile
npm run check          # do not deploy if this fails
npm run build          # writes dist/
npx wrangler deploy    # uploads dist/ to Worker "mahdi"
```

- The output ends with the deployment URL and a `Current Version ID`. Record both for the release note.
- Verification after deploy: load `/`, `/timeline`, one event page, `/map` (including one place panel), one
  lesson of each course, and refresh a deep link to confirm the SPA fallback. Check the browser console for
  errors, confirm asset requests return 200, and compare one hashed asset name in the deployed HTML with
  the local `dist/`.
- There is no Workers Builds pipeline in this repository; a push to `main` does **not** deploy by itself.
- Each maintainer deploys with their own authenticated `wrangler login`. Never commit tokens, account ids or
  `.dev.vars`; never paste credentials into the repository, issues or documentation.
- Keep the platform free and simple: no R2, D1, KV, Queues, paid plans, new Workers or backend endpoints
  unless the project explicitly decides to add them. Secrets are not part of this project.

---

## L. Current status

Verified on 2026-12-17 against `main` at `e459d1c`.

**Completed and live**

- Timeline with 58 events, URL-synced filters, event pages with sources, people, places, articles, glossary
  and lessons.
- Two complete courses (10 + 9 lessons), 19 articles, a seven-step path, 30 facts, 70 glossary terms,
  71 sources, 21 people, 8 places and 59 images in the manifest.
- «افق مهدوی» analytical section (labelled «بخش تحلیلی و دیدگاهی»): 8 articles across 4 axes; Layers 1
  and 2 for all 8 articles; Layer 3 «مطالعه عمیق‌تر» for articles 01–04 only. Articles 05–08 have only
  the summary and main tabs; work on them is in development.
- Historical map with local Natural Earth geometry: 1:110m land/coastline, 1:10m borders (2,028 lines),
  Persian country labels, clustering with a place list, zoom/pan/pinch, keyboard support, mobile controls,
  lazy loading.
- Event-to-lesson links corrected in Session 3A.1 and 3D.1: 19 links, each with a lesson sentence that
  explains the event; the Qom location error on `askari-surveillance` removed (Samarra only).
- Brand logo in the header (SVG 36×36) with the text unchanged; original favicon kept.
- Static deployment on Cloudflare Workers; the current release was deployed from `e459d1c`.

**Known limitations**

- Land and coastlines are 1:110m while borders are 1:10m; a border can overshoot the coast at high zoom.
- Country borders are modern, not historical; disputed lines follow Natural Earth.
- Some coordinates are city centres or approximate (کوفه, ری, قم, بغداد); کوه رضوی has no marker.
- Layer 3 «مطالعه عمیق‌تر» exists only for articles 01–04; articles 05–08 show two tabs only.
- «افق مهدوی» is analytical, not a historical report; source verification of its references, including
  Layer 3, is still a planned phase.
- Pinch and one-finger pan were verified only with emulated touch in headless Chrome.
- Two people have no recorded dates (validation warnings).
- The initial JS chunk is about 784 kB (202 kB gzip); the map chunk is about 343 kB (113 kB gzip). Further
  splitting is possible but was not needed.

**Genuinely open work**

- Complete Layer 3 «مطالعه عمیق‌تر» for articles 05–08 and carry out the source-verification pass for
  «افق مهدوی» references (`docs/horizon-verification-todo.md`).
- A sourced location for کوه رضوی if one is ever found.
- Historical-spot coordinates for کوفه and ری, which would allow `precision: "site"` and remove the
  «موقعیت تقریبی» note.
- Optional: a place page (`/place/:id`); a CI workflow that runs `npm run check` on pull requests.

Completed work is not pending: the timeline, map, borders, Qom fixes, branding and Horizon Layers 1–2
(plus Layer 3 for articles 01–04) above are merged and deployed. History and evidence are in
`docs/progress.md`.

---

## M. First steps checklist

1. `git clone https://github.com/kruxe-Sx0d/mahdi-timeline.git && cd mahdi-timeline`
2. `bun install --frozen-lockfile` (not `npm ci`).
3. `npm run dev` and open <http://127.0.0.1:5351>; click through `/timeline`, `/map`, `/learn/iran-shia`, `/horizon`.
4. `npm run check` — expect 163 tests and a successful build, with two data warnings.
5. Read this file, then `docs/research.md` and the last sections of `docs/progress.md`.
6. Start one headless Chrome and the preview, run `node scripts/map-check.mjs` once to see the checks work.
7. `git switch -c fix/your-first-task origin/main`, make a small, safe change (for example a typo in an
   article or one glossary definition), run `npm run validate:data` and `npm run check`, and open a pull
   request.
8. Ask the other maintainer to review before merging, and deploy only after the integrated `main` passes.
