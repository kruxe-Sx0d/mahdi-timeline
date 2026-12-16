# Mahdi Timeline — progress

Updated: 2026-12-16

## Current status (2026-12-12)

This block describes the repository as it stands now. The session logs below are historical records and
keep their original wording, including statements such as «not pushed», «not merged» or «not deployed»:
those sentences describe the moment the session ended, not the current state.

- **C1** («تاریخ تشیع در ایران», 10 lessons) is complete, merged into `main` and live at
  `/learn/iran-shia`. Lessons at `/learn/iran-shia/:lessonId`.
- **C2** («تاریخ اندیشه مهدویت در ایران», 9 lessons) is complete, merged into `main` (merge commit
  `1d7cc9f`) and live at `/learn/mahdism-iran`. Lessons at `/learn/mahdism-iran/:lessonId`.
- The C2 content correction that followed the merge is commit `605d352` on `main`.
- The latest known `main` commit before Session D is `605d352`, which was the head of `origin/main` when
  this session started.
- The owner pushed `main` and deployed the completed build on 2026-12-11 (Worker `mahdi`, version
  `c6257a23-fb98-46b5-b1c3-a05829a69c9b`). The live site answered at `https://mahdi.kruxe.workers.dev`.
- Content counts now: 58 events, 21 people, 8 places, 4 periods, 6 categories, 71 sources, 42 images,
  19 articles, 30 facts, 70 glossary terms, 7 steps, 10 C1 lessons, 9 C2 lessons.
- Session 3A (branch `feature/unified-historical-timeline`) linked 19 timeline events to the course lesson
  that explains them, added the timeline overview, the course/person/place filters and three public-domain
  images. Its report, including the full relationship audit, is at the end of this file.
- **Session 3A is merged into `main`.** Merge commit `ac5ab69`
  (`ac5ab691e99fb411b6b77101adb0d5a11928aa24`), made with `--no-ff` from `461f352`; the branch commit is
  `1c1720f`. Verified with `git merge-base --is-ancestor 1c1720f origin/main` and by comparing trees: the
  merged tree `659911f134dc7b75253055ac95ee3dc27ef92727` equals the Session 3A branch tree, which is the
  tree the live Worker build was produced from.
- **Session 3B (historical geography map) is merged into `main`** (merge commit `b72ccd5`, branch commit
  `8ddfbb5`) and deployed. It added the `/map` route, a local Natural Earth basemap and geography on 7 of the
  8 places (کوه رضوی stays list-only).
- **Session 3A.1** (branch `fix/session-3a-review-findings`, from `b72ccd5`) fixes the eight findings of the
  Session 3A code review. It is merged into `main` in the final integration; its report is at the end of this
  file.
- **Session 3C (map usability) is built on branch `fix/historical-map-usability`**, from `b72ccd5`. It fixes
  the zoom controls, adds screen-space marker clustering with a cluster list, collision-aware labels, and
  modern country borders with Persian country names from Natural Earth. **The branch is not pushed, not
  merged and not deployed.** Its report is at the end of this file. Coordinates and place records are
  unchanged.
- **Session 3D (complete international borders) is built on branch `feature/complete-international-borders`**,
  from `d9dd2b7`. It replaces the 1:110m border lines with the full Natural Earth 1:10m international
  land-boundary layer. **The branch is not pushed, not merged and not deployed.** Its report is at the end of
  this file. Coordinates, labels, clustering and the land layer are unchanged.
- **Open research items** carried into Session D: the Nurbakhsh biography (source access), the Zaydi
  conversions in Gilan and Mazandaran, the level of consultation of Sachedina and Amir-Moezzi, a 202 AH
  source for Fatima Ma'suma's death, the Qajar seminary economy, the political atmosphere of 1941–1953, and
  Iranian newspapers published in Istanbul, Cairo and London. Session D closed two of them; see its report
  at the end of this file.

## Session 3I — «افق مهدوی», Layer 3 («مطالعه عمیق‌تر»), L3a: articles 01–04 (2026-12-16)

- **Branch:** `feature/mahdi-horizon-layer-three`, worktree `../mahdi-horizon3`, from `59bf8df` (`origin/main`, includes Session 3H/Layer 2). Committed locally only; not pushed, merged or deployed. Only the L3a half (articles 01–04) was built; articles 05–08 are reserved for L3b and the selector shows two tabs on those articles until then.
- **Task:** a research-oriented third layer «مطالعه عمیق‌تر» for `/horizon/:slug` without new slugs. Layer 1 and Layer 2 content files hash-checked byte-identical before and after.
- **Data:** `HorizonDeepLayer` and related types (`HorizonDeepSource`, `HorizonDeepTerm`, `HorizonDeepParagraph`, `HorizonDeepSection`, `HorizonDeepPerspective`, `HorizonDeepQuestion`, `HorizonDeepReadingGroup`) in `src/types/horizon.ts`; four studies at `src/data/horizon/deep/article-01..04.json`; lazy loader `src/data/horizonDeep.ts` (one dynamic-import chunk per study). Inline citations use stable source ids (`{{source-id}}` tokens rendered as 〔n〕 and linked to `#horizon-deep-source-<id>`); no array-index links. Reading time from `horizonDeepReadingTime` in `src/utils/readingTime.ts`.
- **Structure per study:** introduction + one central research question + scope; sections; terminology (6 terms with original English/Arabic form, definition, use in the study, difference from near terms); sources with who/when/context, what they can and cannot establish, and limits; 4 scholarly perspectives with argument, evidence and criticism; critical evaluation; 4 open research questions; guided reading in three groups with suggested order; always-visible bibliography with back-links to the first citation context.

| # | Article | Core prose words | Total reading text words | Reading time | Terms | Sources (primary / secondary / reference / archival) | Perspectives | Open questions |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | تمدن چیست و چگونه شکل می‌گیرد؟ | 1,220 | 1,896 | 12 min | 6 | 3 / 4 / 1 / 0 | 4 | 4 |
| 2 | عدالت و جامعه مطلوب در اندیشه مهدوی | 1,028 | 1,710 | 10 min | 6 | 4 / 3 / 1 / 0 | 4 | 4 |
| 3 | اصلاح، انقلاب و دگرگونی اجتماعی چه تفاوتی دارند؟ | 1,169 | 1,808 | 11 min | 6 | 3 / 3 / 1 / 1 | 4 | 4 |
| 4 | مردم چه نقشی در تحولات تاریخی دارند؟ | 1,142 | 1,795 | 11 min | 6 | 3 / 4 / 1 / 0 | 4 | 4 |

- **UI:** provider selector extended to three options: «خلاصه و آشنایی» (default, no query), «متن اصلی» (`?layer=main`), «مطالعه عمیق‌تر» (`?layer=deep`); invalid `layer` values fall back to Layer 1; same slug URL. `role=tablist/tab/tabpanel`, `aria-selected`, roving `tabIndex`, RTL ArrowLeft/ArrowRight, Home/End, focus kept on selected tab, scroll reset to the selector; prev/next and sidebar links preserve the layer; header reading time and sidebar table of contents follow the layer. Layer 3 view shows central question card, scope, introduction, sections with inline citations, terminology cards, perspectives cards, separate critical-evaluation section, open questions, guided reading and always-visible bibliography; no new images. Reuses glass tiers, RTL, dark/light and mobile layouts; mobile tab padding/type reduced so the three labels stay on one line at 390px.
- **Validation:** `validateHorizonDeep` checks targeted articles present, layer id matches slug, unique stable source ids (kebab-case pattern), 5–8 sources with at least 2 primary/archival and 3 secondary, valid optional URLs, unique terms (5–7) with all fields, 2+ perspectives, 3–5 questions, exactly three unique guided-reading groups covering every source without duplicates, every paragraph's inline markers and `sourceIds` matching and resolving, no Latin letters in prose (original term forms allowed), core prose 1,000–1,400 words, reading time 8–12 minutes, and every source cited at least once. `scripts/validate-data.ts` reads `src/data/horizon/deep/*.json`; `src/utils/horizonDeep.test.ts` adds 5 tests.
- **Bundle:** main `index-*.js` 782,960 B (gzip 201.59 kB) → 783,536 B (gzip 201.82 kB, +576 B raw / +0.23 kB gzip); CSS 64,778 B (12.39 kB gzip) → 65,229 B (12.54 kB gzip, new Tailwind utility classes); `HorizonArticlePage-*.js` 15.21 kB (4.80 kB gzip) → 29.84 kB (7.40 kB gzip); Layer 3 texts sit in four lazy chunks `article-01..04-*.js` at 22.18–24.82 kB (6.52–7.21 kB gzip) and load only when «مطالعه عمیق‌تر» is selected or `?layer=deep` is opened (verified on the summary page: no article chunks loaded before selection, exactly one after). Layer 1 and Layer 2 data files untouched.
- **Checks:** `npm run check` passes (typecheck, ESLint, 163 tests in 17 files, data validation with the 2 existing person-date warnings, build); `scripts/horizon-check.mjs` 245/245 including the new Layer 3 checks (loading from `?layer=deep`, 3 tabs and roles, keyboard in RTL, scroll/focus reset, invalid-value fallback, lazy chunk loading, citation jump and bibliography back-link, central question, terms, perspectives, questions, guided reading, visible bibliography with back-links, TOC count, no Latin prose, no overflow at 1280/390, eleven new screenshots); `browser-check` 49/49; `timeline-check` 30/30; `map-check` 70/70; `iran-shia-check` 125/125; `mahdism-iran-check` 151/151 (`BASE_URL=http://127.0.0.1:5351`); `article-check` 58/58. No browser console errors.
- **Screenshots reviewed:** all four L3a articles at 1280×900 dark (top selector, question card, study), two at 1280×900 light scrolled to terminology, three at 390×844 light including the longest bibliography (article 01) and the guided-reading block (article 04), plus the 390×844 selector at the top; RTL, cards, citations, terms (including Latin/Arabic originals), mobile single-line tabs and no overflow.
- **Audit:** new internal file `docs/horizon-layer-three-source-audit.md` with per-article key claims, source tables (`inspected: no` for all 32 entries), locators at book/chapter/sura level, confidence, unresolved disputes and deliberately omitted claims (Bayt al-Hikma chronology, Congo estimates, Siffin water dispute, invented page/hadith numbers). Zero low and 12 medium confidence entries (mostly descriptive/translated Persian titles of modern works), 20 high. No public confidence or verification badges; no material issue found in Layers 1–2 to add to `docs/horizon-verification-todo.md`.
- **Limits:** build-first, so no source, edition, URL or license was browsed or verified; all citations are `inspected: no`; reading time is the site's character-based estimate (~900 characters/min); not tested in Safari or Firefox; L3b (articles 05–08) not built; no push, merge or deploy.

## Session 3H — «افق مهدوی», Layer 2 («متن اصلی») (2026-12-16)

- **Branch:** `feature/mahdi-horizon-layer-two`, from `b963c6b` (`origin/main`, includes Session 3G). Committed locally only; not pushed, merged or deployed.
- **Task:** a second layer «متن اصلی» for the same eight articles on the same URL `/horizon/:slug`. Layer 1 («خلاصه و آشنایی») is the default and is unchanged; its eight JSON files and all Layer 1 fields hash-checked byte-identical before and after.
- **Data:** `src/types/horizon.ts` gains `HorizonMainImage` and `HorizonMainLayer`; the Layer 2 texts are `src/data/horizon/main/article-01..08.json` (no duplicated Layer 1 content; Layer 1 `keyIdea` is reused for the box and Layer 1 references are merged with a small list of extra references). `src/data/horizonMain.ts` loads each text with a dynamic import only when «متن اصلی» is selected or `?layer=main` is present. Reading time comes from `horizonMainReadingTime` in `src/utils/readingTime.ts`.
- **Voice and shape:** each main text has a 43–54 word intro that links back to the Layer 1 summary, 4–6 headed sections (five each; the last section closes the argument), and a short «ایدهٔ کلیدی» box shared from Layer 1. No Latin letters in Persian prose, no invented quotations, hadiths, verses, dates, stats or page numbers.

| # | Article | Words (intro + body) | Sections | Reading time | Images |
| --- | --- | --- | --- | --- | --- |
| 1 | تمدن چیست و چگونه شکل می‌گیرد؟ | 786 | 5 | 5 min | 2 |
| 2 | عدالت و جامعه مطلوب در اندیشه مهدوی | 777 | 5 | 5 min | 2 |
| 3 | اصلاح، انقلاب و دگرگونی اجتماعی چه تفاوتی دارند؟ | 757 | 5 | 5 min | 2 |
| 4 | مردم چه نقشی در تحولات تاریخی دارند؟ | 743 | 5 | 5 min | 2 |
| 5 | سلطه و استعمار چگونه عمل می‌کنند؟ | 848 | 5 | 5 min | 2 |
| 6 | تفاوت دشمن‌شناسی با دشمن‌تراشی چیست؟ | 812 | 5 | 5 min | 2 |
| 7 | انتظار چه نسبتی با مسئولیت اجتماعی دارد؟ | 844 | 5 | 5 min | 2 |
| 8 | از باور تا عمل: سهم فرد در بهترشدن جامعه | 838 | 5 | 5 min | 2 |

- **Images:** 16 images total (two per article), 13 reused from the manifest and 3 new from Wikimedia Commons: `kongokonferenz` (Adalbert von Rössler, stated on source page: Public domain), `punch-rhodes-colossus` (Edward Linley Sambourne, same), `kitchener-recruitment-poster` (Alfred Leete, same). New files are WebP, 161–194 KB each; `licenseVerified: false`, `licenseStatus` recorded from the source-page metadata only, no license research done. Inline figures sit beside the paragraph they explain (`beforeParagraph`) with alt, caption, creator and source link; `ContextFigure` gained optional width/height/fit props. All image ids are unique across the eight layers.
- **UI:** accessible segmented control `role="tablist"` / `role="tab"` / `role="tabpanel"` with «خلاصه و آشنایی» (default) and «متن اصلی», `aria-selected`, roving `tabIndex`, ArrowLeft/ArrowRight (RTL), Home/End; the selected layer is shareable via `?layer=main`; switching resets scroll to the selector and keeps focus on the selected tab; previous/next and the sidebar list keep the selected layer; header reading time follows the selected layer; TOC shows the selected layer's headings; `?layer=main` loads Layer 2 directly. No redesign; glass cards, figure component, RTL, dark/light and mobile layouts reused.
- **Validation:** `validateHorizonMain` checks one layer per article, matching slugs, 4–6 sections, intro 25–110 words, 650–850 words in total, reading time 5–8 minutes, extra references (valid confidence, no duplicates with Layer 1), 1–3 images per article, 12–16 unique images in total, manifest resolution, alt, caption, creator/source, section/paragraph bounds and no Latin letters in headings, paragraphs or caption overrides. `scripts/validate-data.ts` reads the main JSON files and runs it; `src/utils/horizonMain.test.ts` adds 5 tests (16 test files, 158 tests).
- **Bundle:** main `index-*.js` 780,390 B (gzip 200.81 kB) → 782,960 B (gzip 201.59 kB); CSS 64,011 B (gzip 12.29 kB) → 64,778 B (gzip 12.39 kB). Layer 2 text is in eight lazy chunks (`article-01..08-*.js`, 8.39–9.14 kB each, 3.01–3.24 kB gzip) and never enters the main bundle; `HorizonArticlePage` grows from 8.53 kB to 15.21 kB (2.61 → 4.80 kB gzip); the Layer 1 `horizon-*.js` chunk stays 52.26 kB (gzip 15.12 kB). The small main-bundle growth comes from the three new manifest image entries in `images.json`.
- **Checks:** `npm run check` pass (typecheck, ESLint, 158 tests, data validation with the 2 existing person-date warnings, build); `scripts/horizon-check.mjs` 188/188 (102 Layer 1 checks plus 86 new Layer 2 checks: loading from `?layer=main`, tabs/roles, keyboard in RTL, scroll/focus reset, URL sharing, prev/next layer preservation, reading time, sections, contextual images, alt/caption/attribution, overflow at 1280 and 390, themes); `browser-check` 49/49; `timeline-check` 30/30; `map-check` 70/70; `iran-shia-check` 125/125; `mahdism-iran-check` 151/151 (`BASE_URL=http://127.0.0.1:5351`); `article-check` 58/58. No browser console errors.
- **Screenshots reviewed:** real headless-Chrome captures at 1280×900 dark for all eight Layer 2 pages (scrolled to the first inline figure) plus the selector/header at the top, and at 390×844 light for the multi-image pages 5, 7 and 8 plus the mobile selector; RTL, floating figures, captions, attribution, tabs and reading time render with no overflow.
- **References:** across the eight Layer 2 reference lists (Layer 1 references reused plus 11 extra entries) there are 39 entries: 29 high, 10 medium, 0 low confidence. The Layer 2 claims and the 16-image table are appended to `docs/horizon-verification-todo.md` for the owner's later check; no badges in the UI.
- **Limits:** sources and image licenses were not verified (build-first, no license research); the three new images are marked unverified, and three reused images (`mustansiriya`, `jamkaran-mosque`, `najaf-2023`) remain `licenseVerified: false` in the manifest; reading time is the site's character-based estimate (about 900 characters per minute), which gives 5 minutes for each main text; not tested in Safari or Firefox; no push, merge or deploy.

## Session 3G — «افق مهدوی», Layer 1 (2026-12-16)

- **Branch:** `feature/mahdi-horizon-layer-one`, from `a67b7d3`. Not pushed, merged or deployed when this log was committed.
- **New section:** «افق مهدوی» with subtitle «تمدن، عدالت و مسئولیت اجتماعی», labelled «بخش تحلیلی و دیدگاهی» in the landing header, every article header and the sidebar. Routes `/horizon` and `/horizon/:slug` are lazy chunks; article content lives in one typed data module.
- **Content:** eight articles in four axes (two per axis). Every article has a 25–40 word intro, 300–400 word body in 2–3 sections, a concrete example, an «ایدهٔ کلیدی» box, a closing paragraph, a «بیندیشید» question, and 2–4 references. Unfamiliar terms are defined at first use. Four common objections with short answers sit on the landing page.

| # | Article | Axis | Intro words | Body words | Reading time | Refs |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | تمدن چیست و چگونه شکل می‌گیرد؟ | تمدن و جامعه‌سازی | 38 | 393 | 3 min | 4 |
| 2 | عدالت و جامعه مطلوب در اندیشه مهدوی | تمدن و جامعه‌سازی | 34 | 361 | 3 min | 4 |
| 3 | اصلاح، انقلاب و دگرگونی اجتماعی چه تفاوتی دارند؟ | انقلاب و تحول اجتماعی | 39 | 323 | 2 min | 3 |
| 4 | مردم چه نقشی در تحولات تاریخی دارند؟ | انقلاب و تحول اجتماعی | 36 | 323 | 2 min | 3 |
| 5 | سلطه و استعمار چگونه عمل می‌کنند؟ | دشمن‌شناسی و مقاومت در برابر سلطه | 35 | 343 | 3 min | 4 |
| 6 | تفاوت دشمن‌شناسی با دشمن‌تراشی چیست؟ | دشمن‌شناسی و مقاومت در برابر سلطه | 40 | 342 | 2 min | 3 |
| 7 | انتظار چه نسبتی با مسئولیت اجتماعی دارد؟ | انتظار و مسئولیت انسان | 37 | 301 | 2 min | 4 |
| 8 | از باور تا عمل: سهم فرد در بهترشدن جامعه | انتظار و مسئولیت انسان | 40 | 326 | 2 min | 3 |

- **Data and links:** `src/types/horizon.ts`, `src/data/horizon.ts` and `src/data/horizon/article-01..08.json`. References carry an internal `confidence` field (`high`/`medium`/`low`) that is never rendered; `docs/horizon-verification-todo.md` lists every reference and factual claim for the owner's later check. Cross-links point only to lessons, articles and events that exist.
- **Validation:** `validateHorizon` checks unique kebab-case slugs, consecutive order, required fields, four axes with at least one article each, 2–3 sections, intro 25–40 words, body 300–400 words, 2–4 references with valid confidence, 3–4 objections with answers, no Latin letters in Persian prose, and all cross-links against the real courses and datasets. It runs in `npm run validate:data`; `src/utils/horizon.test.ts` adds 7 tests (15 test files, 153 tests).
- **Navigation:** one link added to the desktop/mobile nav and footer. The desktop links use `text-xs` at `md`, `text-sm` at `lg` and tighter gaps so nine links fit at 768 px without overflow.
- **Bundle:** main `index-*.js` 779,550 B (gzip 200.59 kB) → 780,390 B (gzip 200.81 kB); CSS 62,207 B (gzip 11.94 kB) → 64,011 B (gzip 12.29 kB). Article data is in the lazy shared chunk `horizon-*.js` (52.26 kB, gzip 15.12 kB); `HorizonPage` and `HorizonArticlePage` are 1.99 kB and 2.61 kB gzip.
- **Checks:** `npm run check` pass; `scripts/horizon-check.mjs` 102/102; `browser-check` 49/49; `timeline-check` 30/30; `map-check` 70/70; `iran-shia-check` 125/125; `mahdism-iran-check` 151/151 (run with `BASE_URL=http://127.0.0.1:5351`). Real screenshots reviewed at 1280×900 dark and light and 390×844 light for landing and article pages; RTL, reading time, label and boxes render; no overflow or console errors.
- **Limits:** sources were not verified by design (build-first; see the verification todo). Reading times are the site's character-based estimate (2–3 min per article).

## Session A — repository sync, images, timeline expansion (2026-12-09)
- **Session:** A. **Branch:** `content/expansion-session-a`. **Start commit:** `041c2ba` (fast-forward from `88bcf22`, two commits from the owner).
- **Sync:** `git fetch` + fast-forward only. No push, no merge into `main`, no deploy.
- **Images:** 30 new Commons files, converted to WebP (max 184 KB each, 3.2 MB total), plus the 9 inherited
  JPGs = 39 entries in `src/data/images.json`. Every new file page was opened and its license read before
  download; licenses are Public domain, CC0, CC BY 4.0 or CC BY-SA 3.0/4.0, each with creator and source URL.
  The 9 inherited images are marked `licenseVerified: false` because this session did not re-open them.
- **Image system:** new manifest `src/data/images.json` + `src/types/image.ts`; `ContextFigure`, `ImageArchive`
  (photo section on `/about`), hero images on 7 articles (`imageId`), images on 15 more events.
  `npm run validate:data` now fails on a missing file, an uncredited file, an event image without a manifest
  entry, an unknown `imageId`, a malformed license/source URL, or a file over 25 MiB.
- **Timeline:** 47 → 58 events (+11): murder of al-Mutawakkil, Anarchy at Samarra, Zanj revolt, Qarmatian
  insurrection 903–906, Fatimid caliphate 909, execution of al-Hallaj 922, Qarmatian sack of Mecca 930,
  first public Ashura in Baghdad 963, Baghdad Manifesto 1011, Seljuq entry into Baghdad 1055, Mongol sack of
  Baghdad 1258. Ten new sources: Britannica (6 entries) and Wikipedia (4 entries), each opened and read.
- **Dates:** for the three events where the source gave only a Gregorian date (Mutawakkil, Hallaj, Baghdad 1258), the exact Hijri day was removed and only the year is shown.
- **Checks:** typecheck, ESLint, 49 Vitest tests, data validation (2 known person-date warnings), build pass.
  Headless Chrome screenshots: event page, article with map, About at 390 px; no layout overflow seen.
- **Unverified / limits:** Iranica returns 403 from this network, so new events rest on Britannica and Wikipedia
  rather than Iranica. Wikipedia entries are marked `verified` only in the sense that the page was read; their
  footnotes were not collated. The burning of al-Tusi's library (1055) comes from Ibn al-Jawzi/Ibn Hajar via
  Wikipedia and stays flagged in the event disputes. Commons rate-limited bulk downloads (HTTP 429), so one
  search round was abandoned; 30 images were completed instead of the 50 upper target.
- **Next:** merge the branch after review; re-verify the 9 inherited image licenses; consider Iranica access
  (institutional or archive) before Session C's Iran articles; split the 710 kB JS bundle if it grows further.

## Status
Phase 1 done. Phase 2 (research) done: 30 events, 20 people, 7 places, 4 periods, 6 categories, 24 sources.
Now: Phase 3 (types + validation), then UI, tests, Git, Wrangler prep.

## Template findings
- Workspace holds the `voltbar` template: React 19 + Vite 8 + Tailwind 4 + react-router 8, TS strict.
- Template ships a Cloudflare Worker (`src/worker`, hono) plus `@cloudflare/vite-plugin` and a marketing
  site for a Mac battery app. Not a git repository.
- Decision: keep the stack (React/Vite/Tailwind/router, Container/cx), remove the Worker, the Cloudflare
  Vite plugin, `deploy.json` and the marketing pages, so the build is plain static `dist/` for Workers
  Static Assets (no `main` entry).

## Research record
See `docs/research.md`. All cited Iranica article URLs were opened and read in this session.
Persian text is original; no passages are reproduced.

## Implementation summary
- Data: 31 events, 20 people, 8 places, 4 periods, 6 categories, 26 sources (11 verified, 15 needs_verification).
  No event is marked needs_verification: every event cites at least one fetched Iranica entry.
- Pages: `/`, `/timeline`, `/timeline/:id`, `/sources`, `/about`, 404. Filters and search sync to URL params.
- Checks: `npm run check` (typecheck, ESLint, 30 Vitest tests, data validation, production build).
- Deployment: static-only `wrangler.jsonc`, no `main`, assets from `./dist`, SPA fallback.
- Release prep: `npx wrangler deploy --dry-run` passed — 15 asset files read from `dist`, "No bindings
  found", no publish performed.
- Worker preview verified locally (`wrangler dev`): `/`, `/timeline`, `/timeline/mahdi-birth`, `/sources`
  and an unknown path all return 200 `text/html` from `dist/` through the SPA fallback.
- `compatibility_date` is `2026-12-07`, today's date in UTC. The host clock reads 2026-12-08 locally and
  Cloudflare's runtime rejects a date later than the current UTC day as "in the future".
- No historical images are used: no authentic, properly licensed photographs of these subjects were
  needed, and no portraits were invented.

## Remaining for the user
1. Upload the repository to GitHub (no push was made from here).
2. Confirm the Cloudflare account's `workers.dev` subdomain is `timeline`.
3. `npx wrangler login` then `npm run deploy`, or connect the repo through Workers Builds
   (`npm run build` / `npx wrangler deploy`).

## Content and design expansion (2026-12-07)
- Timeline grown from 31 to 47 events: new entries for Baghdad's foundation, the move to Samarra, al-Askari's
  birth and designation, his imprisonment, the ghulat groups, the Waqifi revival, the "seat of the Imam",
  al-Hallaj's claim, al-Samarri's accession, the four-deputy scheme taking shape, the births of al-Saduq,
  al-Mufid and al-Majlisi, the Buyids in Baghdad and Karajaki.
- 18 learning articles (`articles.json`) in three levels, 27 glossary terms, 16 short historical facts, a
  seven-step reading path, article pages at `/learn/:id`, `/glossary` and `/facts`.
- 21 biographies expanded (the four deputies and the two Imams most fully), and the main event descriptions rewritten.
- Public verification UI removed: no verification badges, counters, filters or explanatory panels. The
  `verificationStatus` metadata is preserved in the JSON and still checked by validation.
- New source added: Iranica "BAGHDAD i" (Hugh Kennedy), read during this pass, now supports three events and
  two articles.
- Visual identity replaced with warm green glassmorphism: new token palette, `.glass` panels with a solid
  fallback, aurora hero light, and long-form reading styles.
- Checks: 41 Vitest tests, ESLint, TypeScript, data validation (2 warnings for undated people) all pass.

## Visual refresh and Shia editorial pass (2026-12-08)
- Palette rebuilt around deep emerald and gilding (zari): new `--gold*` tokens, an eight-point star lattice,
  mihrab-shaped photo frames and gilded dividers. Both themes still share one semantic palette.
- Home hero pairs the intro panel with an arched photograph of the al-Askari shrine; a new gallery section
  shows eight free-licensed photographs of Samarra, Kadhimiya, Najaf, Qom and Abbasid Baghdad.
- Event pages can carry a photograph with caption, photographer and license (`image`, now with optional
  `caption` and `sourceUrl`); six events use one.
- Editorial pass: the names of the Imams are followed by honourifics (علیه‌السلام / عجّل‌الله تعالی فرجه),
  the four deputies and the classical scholars by «رحمه‌الله», and the About page explains the convention.
  No Imam is depicted; the photographs show shrines, cities and buildings.
- Each figure credits its source file: Public domain, CC0, CC BY 2.0/3.0 and CC BY-SA 4.0 (Wikimedia Commons).
- Light theme: cards switched from plain white to a three-tone glass gradient (mint → cream → blush) with a
  gilded top hairline and greener borders; the dark theme got a faint plum corner. Added `--chart-1..6`
  category colours used by the new chart and the event cards.
- `TimelineOverview` on `/timeline` went through a marker plot and a density-ridge plot, both replaced by an
  era overview: a proportional ribbon of the four periods over four tinted era cards, each with its Hijri and
  Gregorian range, event count, one milestone title and a filter link. Colours come from `--chart-2/1/3/5`.
- Checks: typecheck, ESLint, 41 Vitest tests, data validation (2 warnings for undated people) and the
  production build pass.

## Known limitations
- Primary/classical Arabic texts (al-Kafi, Firaq al-Shi'a, Kamal al-Din, Kitab al-Ghayba, Bihar) were not
  collated directly; their bibliographic data comes from the Iranica bibliographies and they are marked
  `needs_verification`.
- Academic monographs (Sachedina, Daftary, Klemm, Hussain, Arjomand) are marked `needs_verification`
  for the same reason.
- The `needs_verification` badge therefore appears on 15 of 26 sources; events themselves are marked
  verified because each is supported by a fetched reference page.
- One Iranica entry gives 1032 CE for al-Mufid's death (elsewhere 413/1022); the project uses 1022 and
  records the discrepancy on the event.

## Session B — educational expansion (2026-12-10)
- Starting commit: `d9c34c0` (Session A, already on `origin/main`). Branch: `content/expansion-session-b`.
  No push, merge, deploy or wrangler command was run.
- Baseline production build before the work: JS 710.65 kB (gzip 184.75 kB), CSS 50.86 kB. Counts were
  18 articles, 27 glossary terms, 16 facts, 44 sources after no changes; images untouched.

### Content
- **Seven Steps**: rebuilt as a real course in `src/data/steps.json` (7 lessons, no. 1–7), with learning
  objectives, 3–4 explanatory sections, a short chronology, key takeaways, glossary terms, timeline events,
  further-reading articles and sources. New lazy page `/learn/steps/:stepId` (`src/pages/StepPage.tsx`) with
  previous/next navigation and a lesson index. The hub list (`src/lib/learningPath.ts`,
  `components/LearningPath.tsx`) now opens the lessons. A test keeps the hub titles in sync with the data.
- **Foundations**: new beginner article «از اسلام تا تشیع دوازده‌امامی» (`islam-to-twelver-shia`) explains
  Islam as a historical tradition, the succession question, the rise of Shi'ism, Imamate vs caliphate, the
  Twelve Imams and the two Occultations. It uses only the Britannica entries added in this session. Learn
  page intro now starts readers there and shows the article/fact counts.
- **Glossary**: 27 → **50** terms. Added: imam, ahl-al-bayt, sahaba, sunna, isnad, matn, rawi, taqiyya,
  khilafat, bayat, umma, alids, zaydiyya, ismailiyya, fatimiyan, qarmatiyan, buyids, twelver, quraysh,
  umawiyan, rashidun, sayyid, wakil. Each carries a plain definition, historical context, cross-references
  and at least one source. Stopped at 50 instead of padding to 60: no source-supported claims were invented.
- **Did You Know**: 16 → **30** facts, built only from already verified sources (Iranica entries on Baghdad,
  the deputies, the Occultation, Kulyani, Ibn Babawayh, the Mahdi concept and al-Askari, plus the seven new
  Britannica entries). No duplicate ids, no split facts.
- **Articles**: 18 → 19. The other background articles were not rewritten (see remaining work).

### Sources
- Added 7 Britannica entries: imamate, caliphate, hadith, taqiyya, twelver Shi'ism, Zaydiyyah, Isma'ilism
  (44 sources total). Iranica still returns 403, so no Iranica re-check was attempted.
- No Session A source, status or note was changed; no `needs_verification` record was upgraded.
- New claims marked internal: none. Every new fact/glossary claim points at one of the inspected entries;
  where the sources disagree (birth of the twelfth Imam), the text says so instead of asserting one account.

### Public UI
- Inspected the rendering paths of `SourcesPage`, `About`, `Home`, `ArticlePage`, `EventDetail`, `SourceList`,
  `TermCard`, `FactCard`, `Badge` and the new `StepPage`. No page or component rendered a verification badge;
  the leaks were prose in `SourcesPage` and `About` claiming that texts were not collated/reviewed. Those
  sentences were rewritten as ordinary bibliography guidance. Unused `verificationLabels` was removed from
  `utils/dateUtils.ts`. All data fields and values stay intact.
- New test `src/utils/publicUi.test.ts` fails if `needs_verification`, `verificationStatus`, `verificationNote`
  or Persian review wording appears in `src/pages` or `src/components`.

### Validation
- `validateSteps` added to `src/utils/dataValidation.ts`: unique kebab-case ids, consecutive order, required
  title/subtitle/intro/objectives/takeaways/sections/chronology, positive duration and cross-references to
  terms, events, articles and sources. `scripts/validate-data.ts` runs it and prints the step count.
- The unused-source warning now also counts articles, glossary and facts (it used to look only at
  events/people/places), so the new Britannica entries no longer show as unreferenced. Two warnings remain,
  both inherited (people with no dates).
- New tests: `src/utils/steps.test.ts` (structure, cross-references, duplicate order, hub sync) and
  `src/utils/publicUi.test.ts`. Total: **55 tests in 8 files, all passing**.

### Performance
- All educational routes are lazy (`LearnPage`, `StepPage`, `ArticlePage`, `GlossaryPage`, `FactsPage`,
  `SourcesPage`, `About`, `TimelinePage`, `EventDetail`, `NotFound`). Only Home, Nav and Footer stay eager.
- Final build: entry `index` 252.32 kB (gzip 78.34 kB) + shared `data` 383.18 kB (gzip 86.00 kB) =
  **635.50 kB (gzip 164.34 kB)** on first load, versus 710.65 kB (184.75 kB) at baseline: about 10.6% less
  JavaScript despite 1 article, 14 facts, 23 terms and the course data. CSS 51.27 kB (gzip 10.52 kB).
- `StepPage` chunk 42.47 kB (gzip 11.72 kB) contains the full lesson text and loads only on `/learn/steps/*`.
  Other route chunks are 1–14 kB. No new dependency was added.

### Checks run
- `npm run typecheck`: pass. `npm run lint`: pass. `npm run test`: 55/55 pass. `npm run validate:data`: pass
  with 2 inherited warnings. `npm run build`: pass.
- Headless Chrome 158 over CDP (`scripts/browser-check.mjs`, 45 checks, all passed) against the production
  preview: glossary full and partial search (24/50 results), clear button, term card render, related-term link
  and hash target, back navigation; all seven lessons opened with next navigation, objectives/chronology/
  takeaways/sources present, step→glossary and step→article links, article body rendered; hub links to all
  seven lessons and the new foundations article; facts page 30 cards and fact→article link; no horizontal
  overflow on `/`, `/learn`, `/glossary`, `/facts`, a step page, `/about`, `/sources` at 1280×900 and
  390×844; lesson prose 16 px at both widths; theme toggle dark→light→dark with `localStorage` persistence;
  no verification wording in the visible text.
- Visual spot-check: one 390 px screenshot of the glossary and one of a step page (both captured in the dark
  theme; the light theme was exercised by the toggle checks, not screenshotted). RTL order, heading sizes and
  cards look correct.

### Remaining work
- Glossary is 50 terms, below the 60–100 target; adding entries needs new opened sources.
- The 18 older background articles were not rewritten for readability; the new overview covers the beginner
  path instead. Densest candidates for a later pass: `occultation-theology`, `safara-historiography`,
  `imamat-in-imamiyya`, `why-ghayba-doctrine`, `succession-crisis-article`.
- Lesson texts run about 6–9 minutes each (the `durationMinutes` field), under the 10–15 minute target;
  further reading links make up the difference.
- Alphabetical navigation for the glossary was not added; search and related links already exist.

## Session B continuation — five dense articles rewritten (2026-12-10)
- Starting commit: `8a95b1e` on `main`; Session B's `9b5c111` is in `origin/main`. Branch:
  `content/expansion-session-b-articles`. No push, merge, deploy or wrangler command was run.
- Scope: only the five articles named in the brief. Glossary, facts, steps, timeline, biographies, images,
  sources and all other articles were left unchanged.
- Anchors: a repository search found no incoming links to article heading anchors; the only `#section-N` ids
  are generated by `ArticlePage` from the section array, so new section lists keep the same mechanism. All
  article ids, routes, image ids and source lists were preserved.

### Per-article word counts (Persian words, introduction + sections)
| Article | Before | After |
| --- | --- | --- |
| occultation-theology | 299 | 1397 |
| safara-historiography | 307 | 1135 |
| imamat-in-imamiyya | 333 | 1122 |
| why-ghayba-doctrine | 328 | 1209 |
| succession-crisis-article | 314 | 1177 |

### Editorial changes and claim tracking
- **occultation-theology** («شکل‌گیری و تطور کلام غیبت»): new beginner opening that defines غیبت، کلام و حجت
  before using them; separate section on the Samarra/hayra background; the three-stage story (روایت، استدلال،
  نظام‌سازی) kept and expanded with a plain-language explanation of each stage; new section distinguishing
  Minor and Major Occultation and the report/theology boundary; new section on the three recurring questions
  (benefit, reason, authority); summary. Kept: Numani and Saduq as compilers, the term hayra, Abu Sahl's
  Tanbih dated 290–313 AH, Ibn Qiba's Mu'tazili background and two titles, Mufid's lutf argument, Murtada,
  Tusi, Karajaki, the four sources. Removed: none. Changed: the vague "philosophical language" framing in the
  subtitle became "a theological system"; the sun-behind-cloud image is now presented as an analogy, not as a
  historical claim about classical texts.
- **safara-historiography** («چهار نایب در ترازوی پژوهش معاصر»): new explanation of what سفارت and سفیر mean
  and why the word changed; new plain section on what historical research does (dating, chains, comparison);
  the source-gap discussion now separates "what the report says" from "who transmitted it"; a new section
  explains why the distinction matters for a general reader; the closing section says how to hold both views.
  Kept: Iranica's Ibn Bariya (grandson of Umm Kulthum) as main source, Numani as first user of «سفرا», his
  death in 956 or 971, Klemm's "unhealthy part", Arjomand's mid-fourth-century final form, Sachedina and
  Hussain, the network-vs-institution distinction. Removed: none. Changed: "about a century" corrected to
  "about eighty years"; transmission is now described as coming through Umm Kulthum's close family rather
  than asserted as a single-family chain. Related terms extended with wikala and ghaybat-sughra.
- **imamat-in-imamiyya** («امامت در تشیع امامیه»): six-step build-up: what امام means, why succession became
  a problem, the two pillars (nass, isma), a side-by-side comparison of Imamate and caliphate, the gradual
  formation of the twelve-name list, and how a hidden Imam is thought to guide. Kept: nass and isma, the
  Barqi/Kalini point from Iranica, the naib answer, the lutf theory and Mufid/Murtada/Tusi. Removed: none.
  New attribution: the doctrinal summary and the caliphate contrast now cite Britannica's "Imamate" and
  "Caliphate" entries (existing records, added to this article's `sourceIds`). Related terms extended with
  twelver and ahl-al-bayt.
- **why-ghayba-doctrine** («چرا غیبت به یکی از مسائل مهم کلام امامیه تبدیل شد؟»): new opening that separates
  "why it happened" from "why it became a doctrine"; the four questions kept and explained through their
  practical stakes; the early answers reframed as prediction and test; the kalam answer explained through
  hujja and lutf; a new section separating report, belief and theological argument; a new section on how the
  questions changed in later centuries; a closing link to Mahdism. Kept: Numani/Saduq, Abu Sahl 290–313,
  Ibn Qiba, Mufid/Murtada/Tusi. Removed: none. Changed: the claim that the four deputies were accepted by
  community criteria is now tied to reports of the Minor Occultation period, not stated as a general fact.
- **succession-crisis-article** («بحران جانشینی پس از وفات امام حسن عسکری»): new Samarra section (city built
  221 AH, capital moved under al-Mu'tasim, al-Hadi and al-Askari under surveillance) before the crisis; the
  succession question split into its family and doctrinal layers; a new section on the disputed reports about
  a son, stating clearly what is belief and what the sources support; the inheritance/Jafar section kept; the
  fourteen-groups section now warns that the number is a heresiographical classification, not fourteen
  organisations; the political-pressure and Minor-Occultation sections kept and linked to further reading.
  Kept: death on 8 Rabi I 260 (Ibn Khallikan: 8 Jumada I), inheritance split between mother and Jafar,
  "Jafar kadhdhab", fourteen groups per Iranica, at least two Waqifi groups, the 302 AH impostor, Abbasid
  surveillance. Removed: none. Related terms extended with imamat and naib-khass.

### Sources and open questions
- No new source record was created. One existing record (britannica-imamate) was added to
  `imamat-in-imamiyya`; all other source lists are unchanged and no source field was edited.
- No new claim is marked `needs_verification`. Remaining open questions are historical disagreements already
  recorded in the data: the exact death date of al-Askari, the reports about a son, and the date at which the
  four-deputy scheme reached its final form.
- The birth year of the twelfth Imam is stated as the Imami report; the article explicitly says other
  sources do not accept it. No new date, quotation or page number was introduced.

### Build and performance
- Before (Session B final): `index` 252.32 kB (gzip 78.34) + `data` 383.18 kB (gzip 86.00) =
  635.50 kB (gzip 164.34); CSS 51.27 kB (gzip 10.52).
- After: `index` 252.32 kB (gzip 78.33) + `data` 427.82 kB (gzip 96.79) = 679.90 kB (gzip 175.12);
  CSS 51.27 kB (gzip 10.52). Growth is +44.6 kB raw / +10.8 kB gzip, caused by ~4,400 added Persian words in
  `articles.json`. That file sits in the shared `data` chunk because Home and the article cards read it, so the
  growth reaches first load. It is still below the pre-Session-B baseline of 710.65 kB (184.75 gzip).
- Lazy routes are unchanged: `StepPage` 42.47 kB (11.72 gzip), `ArticlePage` 7.96 kB (2.29 gzip).

### Checks run
- `npm run check`: pass (typecheck, ESLint, 55/55 tests in 8 files, data validation with the 2 inherited
  warnings, production build).
- Headless Chrome 158 over CDP with the production preview (`scripts/article-check.mjs`, 58 checks, all
  passed) at 1280×900 (dark) and 390×844 (light): every article rendered its title, six or more sections and
  a heading hierarchy, visible source cards with links, glossary chips, no stray Latin words and no
  verification wording; each table-of-contents anchor was clicked and scrolled to its target; each related
  article link and glossary chip was clicked and resolved; no horizontal overflow at 390 px; body text 17 px
  and h1 30 px on mobile; theme toggled light→dark at the end.
- Visual spot-check: two 390 px light-theme screenshots (occultation-theology, succession-crisis-article).
  RTL order, heading wrapping and paragraph spacing looked correct. No other routes were screenshot.

## Session C1 — تاریخ تشیع در ایران (2026-12-10)
- **Session:** C1. **Branch:** `content/expansion-session-c1`. **Start commit:** `c5fffa1` on `main`.
  **Final commit:** the commit that adds this report (HEAD of the branch).
  `git merge-base --is-ancestor` confirmed `d9c34c0`, `9b5c111` and `c5fffa1` are all in `origin/main`.
  No push, no merge into `main`, no deploy, no wrangler command.
- **Research directory:** none exists in the repository. No PDF or book file was available, so every
  claim rests on the online sources listed below, each opened and read in this session.
- **Iranica access:** the 403 block seen in Sessions A and B was gone. Iranica was the main source;
  Britannica was used for the Buyids, Seljuqs, Safavids and the 1979 revolution.

### Structure
- Landing page `/learn/iran-shia` (`src/pages/IranShiaPage.tsx`) and ten lesson pages at
  `/learn/iran-shia/:lessonId` (`src/pages/IranShiaLessonPage.tsx`). Both routes are lazy in `src/App.tsx`.
- Data: `src/data/iranShia.ts` + `src/data/iranShia/lesson-01.json` … `lesson-10.json`; types in
  `src/types/iranShia.ts`. The course data sits in its own lazy chunk (`iranShia-*.js`), not in the entry.
- Navigation: a card on `/learn`, a footer link, breadcrumbs, a lesson index in the sidebar and
  previous/next links. The top navigation was left unchanged to avoid crowding at 768 px.
- Lessons: 1 Iran before Islam; 2 early Shi'ite communities; 3 Tabaristan and Daylam (Zaydi); 4 Buyids;
  5 Seljuqs, Mongols and Ilkhanids; 6 Safavids; 7 Afsharids and Zands; 8 Qajar and the Constitutional
  Revolution; 9 Pahlavi and the 1979 revolution; 10 post-1979 institutions and religious diversity.
  Lesson 9 was kept as one page; the post-1979 material became lesson 10, as the brief allows.

### Word counts (Persian words, introduction + sections)
| # | Lesson | Words |
| --- | --- | --- |
| 1 | iran-before-islam | 1002 |
| 2 | early-shia-communities | 1044 |
| 3 | tabaristan-daylam | 1018 |
| 4 | buyid-period | 994 |
| 5 | seljuq-mongol | 1038 |
| 6 | safavid-establishment | 1130 |
| 7 | afsharid-zand | 1096 |
| 8 | qajar-constitutional | 1069 |
| 9 | pahlavi-revolution | 1057 |
| 10 | post-revolution-landscape | 1004 |
| | **total** | **10452** |

### Corrections after review (2026-12-10)
- Lesson 2 (`early-shia-communities`): the death year of Fatima Maʿṣūma is now **202 AH** in both the
  paragraph and the chronology entry (was 201 AH). The owner asked for this date; the Iranica entry on Qom
  gives the year as 201/816–17, so the two dates differ by one year and the lesson follows the owner's date.
- Lesson 6 (`safavid-establishment`): the name «قاطفی» was a typo and is now «قطیفی» (al-Qaṭīfī).
- Lesson 8 (`qajar-constitutional`): one 39-word sentence about the students of Waḥīd Bihbahānī was split
  into four short sentences. No fact changed; the lesson grew from 1060 to 1069 words.

### Reading level for ages 15 to 80
- Measured on the ten lesson bodies: mean sentence length 12.6–15.4 Persian words; no sentence is longer
  than 38 words after the lesson 8 fix. Short sentences keep the text readable for a 15-year-old and still
  carry the detail an adult reader expects.
- Every lesson opens with a plain-language introduction and 3–4 learning objectives, defines each technical
  term at first use (نقیب، تقیه، غالی، اجتهاد), and closes with takeaways, a chronology and source cards, so a
  reader can enter at any level and still follow the argument.
- Latin-script guard: `validateIranShia` rejects Latin letters inside Persian prose, so no untranslated
  term blocks a younger reader.
- No reading-level claim is made for the ten older articles outside this course; they were not re-measured.

### Sources actually inspected (14 new records)
- Iranica: `iranica-iran-islam-advent` (IRAN ix/2.1), `iranica-iran-islam-mongol` (IRAN ix/2.2),
  `iranica-iran-shiism-safavids` (Hamid Algar, IRAN ix/2.3), `iranica-qom` (Andreas Drechsler),
  `iranica-alids-tabaristan`, `iranica-buyids` (Tilman Nagel), `iranica-constitutional-revolution`,
  `iranica-nader-shah`, `iranica-afsharids` (John R. Perry), `iranica-zand` (John R. Perry).
- Britannica: `britannica-buyid`, `britannica-safavid`, `britannica-seljuq`, `britannica-iranian-revolution`.
- Reused existing records: `iranica-baghdad`, `iranica-bibliographies`, `britannica-zaydiyyah`.
- No existing source record, verification status or note was changed. No image was added or edited.

### Claims marked `needs_verification`
| Page / slug | Lesson | Heading | Claim | Missing evidence |
| --- | --- | --- | --- | --- |
| qajar-constitutional | دوره قاجار و انقلاب مشروطه | نهادها، آموزش و زندگی دینی | درآمد حوزه‌های علمیه قاجار از موقوفات، وجوه شرعی و کمک بازاریان بود. | یک پژوهش درباره اقتصاد حوزه در دوره قاجار؛ مدخل ایرانیکا این جزئیات را نمی‌دهد. |
| pahlavi-revolution | دوره پهلوی و انقلاب ۱۳۵۷ | حوزه قم: نهادی که از دل فشار رشد کرد | پس از پایان حکومت رضاشاه، فضای سیاسی بازتر شد و گروه‌های مذهبی فعالیت بیشتری یافتند. | منبعی درباره سال‌های ۱۳۲۰ تا ۱۳۳۲؛ مدخل ایرانیکا از رضاشاه به دهه ۱۹۶۰ می‌پرد. |
| qajar-constitutional | دوره قاجار و انقلاب مشروطه | زمینه‌های انقلاب مشروطه | روزنامه‌های ایرانی در استانبول، قاهره و لندن منتشر می‌شدند. | فهرست مطبوعات خارج از کشور؛ ایرانیکا فقط از حلقه استانبول سخن می‌گوید. |

### Missing glossary terms (defined in the lessons, not linked)
شیخیه، قزلباش، اصولیه، اخباریه، مشروطه، صفویه، افشاریه، زندیه، قاجاریه، پهلوی، مرجعیت،
ولایت فقیه، حوزه علمیه، سربداران، ناصریه، قاسمیه، جبل عامل.

### Unresolved historical disagreements (stated in the lessons)
- اثر حمله مغول بر گسترش تشیع: ایرانیکا نظریه «موج پیوسته» را رد می‌کند.
- سهم اجبار و سهم پذیرش تدریجی در شیعه‌شدن ایران در دوره صفوی.
- انگیزه‌های نادرشاه از طرح مذهب جعفری: سیاست خارجی در برابر اصلاح دینی.
- مواضع عالمان در مشروطه: مشروطه‌خواه، مشروعه‌خواه و سکوت.
- آمار کشته‌شدگان انقلاب ۱۳۵۷: منابع عددهای متفاوت می‌دهند.
- هویت دینی آل بویه: زیدی در آغاز، امامیه در ادامه، بدون یکدستی.

### Validation and checks
- `validateIranShia` added to `src/utils/dataValidation.ts`: unique kebab ids, consecutive order, required
  fields, sections, chronology, objectives, takeaways, cross-references to terms/events/articles/sources,
  and a Latin-letter guard on Persian prose. `scripts/validate-data.ts` runs it and counts the new sources
  as used. New test file `src/utils/iranShia.test.ts`.
- `npm run check`: pass. Typecheck, ESLint, **61 tests in 9 files**, data validation with the 2 inherited
  person-date warnings, production build.
- Headless Chrome 158 over CDP (`scripts/iran-shia-check.mjs`), production preview: **125/125 checks**.
  Landing title, ten lesson links, scope note; every lesson rendered its title, 4–5 sections, objectives,
  chronology, source cards with external links and glossary chips; each table-of-contents anchor was clicked
  and scrolled; each glossary chip opened its term; a related article link resolved; previous/next moved to
  the next lesson; no verification wording; no horizontal overflow at 1280×900 and 390×844; body text 16–17 px
  and h1 30 px on mobile; theme toggled dark→light→dark.
- Visual spot-check: two 390 px light-theme screenshots (landing, Safavid lesson). RTL order, heading wrap
  and card spacing looked correct. No other route was screenshotted.

### Performance
- Before (Session B continuation): entry `index` 252.32 kB (gzip 78.33) + shared `data` 383.18 kB
  (gzip 86.00) = 679.90 kB (gzip 175.12); CSS 51.27 kB (gzip 10.52).
- After: entry `index` 686.91 kB (gzip 175.72); CSS 51.40 kB (gzip 10.55). The ten lessons are in the lazy
  `iranShia` chunk, 128.79 kB (gzip 31.76), loaded only on `/learn/iran-shia*`. First load grows by about
  7 kB raw (0.6 kB gzip), mostly the 14 new source records.
- `IranShiaPage` 5.42 kB (2.01 gzip) and `IranShiaLessonPage` 9.30 kB (2.54 gzip) are separate route chunks.

### Remaining work
- The post-1979 lesson stops around the mid-2000s, where the Iranica entry ends; later developments need
  newer sources.
- No new images were added. The section has no photographs; a later image task could add licensed views of
  Qom, Isfahan and Tabriz.
- The glossary lacks the terms listed above; adding them needs new opened sources.
- C2 (تاریخچه مهدویت در ایران) was not started, as required.

### Correction: date of Fatima Maʿṣūma's death (2026-12-10, second pass)
- The lesson and the chronology had been changed to 202 AH on the owner's request. The cited Iranica entry on
  Qom gives 201/816–17, so the text now says the year is not settled instead of picking one date.
- Lesson 2, paragraph on Qom under the ʿAlids, now reads: the year of her death is not the same in all
  sources; Iranica gives 201 AH (816–17 CE) and says she died on the way to Khorasan; some reports also give
  202 AH. No claim is made about the day or month.
- Chronology entry 2 now reads `۲۰۱ یا ۲۰۲ ق / ۸۱۶–۸۱۷ م`. The entry has no sort year or numeric field, so no
  other field needed a change.
- Sources opened in this pass: Iranica, `QOM` (Andreas Drechsler, last updated 2012), read in full — states
  "the death of Fāṭema Maʿṣuma … in the city in 201/816-17". No page that states 202 AH could be opened:
  several open sources (al-Islam.org, Ijtihad Network, al-Shia, WikiFiqh) all repeat 201 AH, and Britannica
  has no entry for her. The 202 report is therefore recorded below as `needs_verification`; the project holds
  no source for it.
- «قطیفی» in lesson 6: confirmed. The Iranica article `IRAN ix/2.3, Shiʿism in Iran Since the Safavids` names
  "Ebrāhim Qaṭifi" as the scholar who opposed Karaki on the ḵarāj and royal stipends. That article returned
  403 when opened directly this session; the name comes from its indexed text and from a Cambridge
  `Iranian Studies` article that cites "Ibrahim al-Qatifi (d. 945/1539)". The spelling stays «قطیفی».
- The same sentence in lesson 6 now reads «قطیفی و نیز فضل هندی، شاگرد مجلسی» so that only Fazl Hindi is tied
  to Majlisi as his student; Qaṭifi died in 945/1539 and was not Majlisi's student.
- No other occurrence of the date or the name exists in lessons, timeline events, facts, glossary, biographies
  or tests. Image `alt` and `caption` strings only name the shrine and carry no date.

| Page / slug | Lesson | Heading | Claim | Missing evidence |
| --- | --- | --- | --- | --- |
| early-shia-communities | دوره‌های نخستین | قم: از مهاجرت اشعریان تا پایگاه امامیه | برخی گزارش‌ها سال درگذشت فاطمه معصومه را ۲۰۲ قمری می‌نویسند. | یک منبع بازشده (دانشنامه یا پژوهش) که ۲۰۲ ق را ذکر کند؛ همه منابع بازشده ۲۰۱ ق را می‌دهند. |

### Merge plan for this pass
- Branch `content/expansion-session-c1` → `main`, non-squash. `origin/main` was `c5fffa1` and an ancestor of
  the branch, so a fast-forward is possible. If the fast-forward fails, the fallback is a `--no-ff` merge
  commit. No rebase, no squash, no force-push, no branch deletion, no wrangler command.

---

# Session C2 — تاریخ اندیشه مهدویت در ایران

## Git
- Starting commit: `3e7013e` on `main`, working tree clean, equal to `origin/main`.
- Preflight: `d9c34c0`, `9b5c111`, `c5fffa1` and the C1 commit `3cdf72e` are all ancestors of `origin/main`.
  C1 was integrated by a regular fast-forward, not by squash-merge. Nothing was recovered from a squash.
- Working branch: `content/expansion-session-c2`. Nothing was pushed, merged, deployed or run through Wrangler.
- Commits: `b6cf4a8` (shell + lesson 5), `09f7796` (lesson 6), `ce31636` (lesson 7), `be4123f` (lesson 8),
  `ae0b2f0` (lessons 1–2), `a2d7560` (lessons 3, 4, 9, browser check, this report).

## Course
- Route: `/learn/mahdism-iran` (landing) and `/learn/mahdism-iran/:lessonId` (lessons), lazy-loaded like C1.
- Entrance points: a card at the end of the learning path on `/learn`, and a footer link.
- 9 lessons, 10,380 words of prose. Lesson data lives in `src/data/mahdismIran/*.json`, one file per lesson, so
  the course stays in its own lazy chunk.

| # | Slug | Title | Words |
| --- | --- | --- | --- |
| 1 | mahdism-and-early-expectations | مفهوم مهدویت و جریان‌های نخستین انتظار در تاریخ ایران | 1,092 |
| 2 | ilkhanid-timurid-movements | جریان‌های مهدوی در دوره ایلخانی و تیموری | 1,115 |
| 3 | safavid-origins-and-mahdist-claims | خاستگاه‌های صوفیانه صفویان و ادعاهای مهدوی در آغاز حکومت | 993 |
| 4 | late-safavid-to-early-qajar | اندیشه مهدوی از صفویان متأخر تا زندیه و آغاز قاجار | 967 |
| 5 | qajar-shaykhism | محیط دینی دوره قاجار و شکل‌گیری شیخیه | 1,426 |
| 6 | from-shaykhism-to-babism | از شیخیه تا ظهور باب: یک فرایند تاریخی | 1,243 |
| 7 | bab-claims-and-babi-movement | ادعاهای باب و شکل‌گیری جنبش بابی | 1,236 |
| 8 | babism-to-bahaism | از بابیت تا آیین بهائی: تداوم‌ها، جدایی‌ها و شکل‌گیری دو جامعه | 1,290 |
| 9 | contemporary-mahdism | اندیشه مهدوی در دوران معاصر: از مشروطه تا امروز | 1,018 |

Lessons 5–8 are the mandatory core and were written first. In a later pass the owner asked for lessons 1, 3, 4
and 9 to reach about 1,000 words; new material was added only where a source had actually been opened (see
"Second pass" below).

## Sources actually opened and read in this session
- Iranica, `SHAYKHISM` (Denis Hermann, 2017) — read in full.
- Iranica, `AḤSĀʾĪ, SHAIKH AḤMAD` (Denis M. MacEoin) — read in full.
- Iranica, `BABISM i. The Babi movement` (MacEoin) — read in full.
- Iranica, `BABISM ii. Babi executions and uprisings` (MacEoin) — read in full.
- Iranica, `AZALI BABISM` (MacEoin) — read in full.
- Iranica, `BAHAISM i. The Faith` (Juan R. I. Cole) — read in full.
- Iranica, `ISLAM IN IRAN v. MESSIANIC ISLAM IN IRAN` — read in full.
- Iranica, `SARBEDĀRS` (Denise Aigle, 2015) — read in full.
- Iranica, `HORUFISM` (Hamid Algar) — indexed text read; the page itself was not opened.
- Iranica, `ḠAYBA` — read in full (second pass).
- Iranica, `NĀDER SHAH` — read in full (second pass).
- Britannica, `Muḥammad ibn Falāḥ` — read in full (second pass).
- Shahzad Bashir, *Messianic Hopes and Mystical Visions* — only the publisher description and related abstract
  were read, so the record is marked `needs_verification`.

Reused without re-opening (verified in C1): `iranica-iran-shiism-safavids`, `iranica-nader-shah`,
`iranica-zand`, `iranica-constitutional-revolution`, `britannica-iranian-revolution`, `iranica-mahdi-concept`.
Eleven new source records were added; the project now holds 69.

## How the hard parts were handled
- **Shaykhism to Babism.** Lesson 6 explains the death of Rashti without a clear successor, the Kufa retreat of
  February 1844, the 22 May 1844 declaration, the Letters of the Living, and why some Shaykhis accepted and others
  rejected the claim. It states that the Bab's personal link to Shaykhism was brief and that scholars (Amanat,
  Smith, as quoted in Iranica) put his debt to Ahsa'i and Rashti at most as limited. Lesson 7 separates the three
  stages of the Bab's claims (1844 gate; 1848 Imam in person and abrogation; later independent theophany and the
  Bayan).
- **Shaykhi branches.** Lesson 5 keeps the Kermani, Tabrizi and Hamadani branches apart, states that the Tabrizis
  rejected the fourth pillar as a Kermani innovation, and reports that Kermani Shaykhis wrote thirteen refutations
  of the Bab while Tabrizi Shaykhis issued the death sentence against him. "Shaykhism prepared Babism" is presented
  as a later polemical reading, not as an established fact.
- **Rukn Rabi'.** Explained in three layers: the Kermani classification of the principles of religion, the hidden
  hierarchy, and the later Babi and Baha'i readings, which are explicitly marked as later interpretations.
- **Babi, Azali and Baha'i narratives.** Lesson 8 names the source type for each account (Baha'i community
  histories such as Nabil's narrative and Shoghi Effendi; Azali writings; Qajar chronicles such as *Nasekh
  al-tawarikh*; academic work by MacEoin, Cole and Smith) and does not merge them. The three communities stay
  historically distinct, and the 1863 private declaration, the 1866 public claim and the gradual formation of the
  Baha'i community in the late 1860s are kept apart.
- **Modern period.** Lesson 9 does not link any present-day event to signs of the appearance. It separates four
  levels (theological belief, popular expectation, organised movement, political use), reports the "Imam" title and
  the Hojjatiya society as attributed positions, and gives no prediction.

## `needs_verification` items added in C2

| Page / slug | Lesson | Heading | Claim | Missing evidence |
| --- | --- | --- | --- | --- |
| mahdism-iran/ilkhanid-timurid-movements | 2 | نوربخشیه: صوفی‌ای که خود را مهدی خواند | نوربخش حدود ۱۳۹۲ در قائن زاده شد، خود را مهدی خواند، شاهرخ او را زندانی کرد و در ۱۴۶۴ در ری درگذشت. | متن کامل کتاب بشیر یا مدخل ایرانیکا درباره نوربخشیه؛ مدخل ایرانیکا ۴۰۳ داد و فقط توضیح ناشر و چکیده دیده شد. |
| mahdism-iran/safavid-origins-and-mahdist-claims | 3 | دوره شاه طهماسب و گسترش تشیع | در دوره شاه طهماسب بخش بزرگی از زیدیان گیلان و مازندران به تشیع دوازده‌امامی گرویدند و قدرت قزلباش کاهش یافت. | مدخل ایرانیکا `IRAN ix/2.3` در این نشست باز نشد؛ ادعا بر پایه همان مقاله است که در C1 خوانده شد. |
| mahdism-iran/contemporary-mahdism | 9 | دو گونه نوشتن درباره مهدویت | کتاب «مسیانیسم اسلامی» ساشادینا (۱۹۸۱) و پژوهش‌های امیرمعزی درباره امامت و غیبت از نمونه‌های پژوهش دانشگاهی‌اند. | خود کتاب‌ها باز نشدند؛ تنها کتاب‌شناسی ایرانیکا دیده شد. |

Still open from earlier sessions: the Qajar seminary economy, the political atmosphere of 1941–1953, Iranian
newspapers in Istanbul, Cairo and London, and a 202 AH source for Fatima Ma'suma's death.

## Glossary terms that are missing (not created in C2)
شیخیه، شیخیه کرمانی، شیخیه تبریزی، رکن رابع، حروفیه، نوربخشیه، مشعشعیان، سربداران، نقطه‌ویه، بابیه، حروف حی،
بیان، من یظهره‌الله، ازلیه، آیین بهائی، صفویه، قاجاریه، زندیه، افشاریه، مرجعیت، اجتهاد، اخباری، اصولی،
ظهور، غیبت صغری (موجود است)، انجمن حجتیه. Every lesson uses only glossary ids that already exist.

## Technical changes
- `src/types/course.ts`: shared `Course` / `CourseLesson` model; `src/types/iranShia.ts` now aliases it, so C1 code
  is unchanged in behaviour.
- `src/components/CourseViews.tsx`: `CourseLandingView` and `CourseLessonView`, used by the C2 pages. C1 keeps its
  own pages, so its rendering is untouched.
- `src/utils/dataValidation.ts`: `validateIranShia` was generalised into `validateCourse(course, data, label)`,
  with `validateIranShia` and `validateMahdism` as thin wrappers. Messages now name the course.
- `scripts/validate-data.ts`: validates both courses and counts the sources of both.
- `src/utils/mahdismIran.test.ts`: six tests for order, cross-references, glossary ids and lookup.
- `src/pages/MahdismIranPage.tsx`, `src/pages/MahdismIranLessonPage.tsx`, routes in `src/App.tsx`,
  `src/pages/LearnPage.tsx` card, `src/components/Footer.tsx` link.
- `scripts/mahdism-iran-check.mjs`: headless check of the C2 pages at 1280 px and 390 px.

## Tests and browser checks
- `npm run check`: typecheck clean, ESLint clean, 10 test files / 67 tests pass, data validation passes with the
  two inherited warnings only (`jafar-al-askari`, `hallaj`), production build succeeds.
- `scripts/mahdism-iran-check.mjs`: 151/151 checks pass. It covers the landing page, all nine lessons, the table of
  contents, source links, glossary chips, previous/next links, navigation between lessons, horizontal overflow at
  1280 px and 390 px, and the absence of internal research statuses in the rendered text.
- `scripts/iran-shia-check.mjs`: 125/125 checks still pass, so the shared type and validator changes did not
  regress C1.

## Performance
- The course lives in its own lazy chunk, like C1; the landing page and lessons are not in the initial bundle.
  No images were added, downloaded or changed.

## Second pass (owner request)
- Lesson 2, section «مشعشعیان: دولتی در خوزستان» told the reader that no source had been opened. That was an
  internal note in public text. The section now reports the History from Britannica's biography of Muḥammad ibn
  Falāḥ: born around 1400 in Wasit, educated in Hilla, claimed descent from the seventh Imam, proclaimed himself
  mahdi in 1436–37, took Hoveyzeh in February 1441, wrote *Kalām al-mahdī*, died in 1461, and was succeeded by his
  son ʿAli. No research status or gap language is left in the public text.
- Lesson 1 gained a section on the two occultations, from the Iranica entry `ḠAYBA` (Kaysaniya origin, Waqifiya
  and the two occultations, the four intermediaries, and the theological turn of Nawbakhti and Ibn Qiba).
- Lesson 3 gained a section on the Safavid claim of descent from the seventh Imam, from the Iranica entry
  `NĀDER SHAH`, which calls that descent "alleged".
- Lesson 4 now gives Nader's Jaʿfari policy in detail from the same entry: the 1736 Moghan assembly, the
  four-peaked hat, the 1743 Najaf meeting, the Ottoman fatwa, and the suspension of the Safavid waqf framework.
- Lesson 9 gained a paragraph on the Baha'i community during the Constitutional period, from `BAHAISM i`.
- Word counts after the pass: 1,092 / 1,115 / 993 / 967 / 1,426 / 1,243 / 1,236 / 1,290 / 1,018.
- `needs_verification` removed for the Musha'sha' section; the Nurbakhsh and Taleb-era items stay open.

## Limitations and next steps
- Lesson 4 is 967 words and lesson 3 is 993; further growth needs new sources, not padding.
- The Nurbakhsh biography still needs a source that can actually be opened.
- A 202 AH source for Fatima Ma'suma's death is still missing.

---

# Session D — stabilization: documentation, C2 glossary, historical verification (2026-12-11)

## Git
- Starting commit: `605d352`, working tree clean, equal to `origin/main`.
- Working branch: `maintenance/session-d-stabilization`. No push, no merge, no deploy, no Wrangler command.
- Final commit: the commit that adds this report.

## Documentation
- `README.md` rewritten against the actual files: sections for the timeline, reference material, the learning
  hub and both courses; a statistics table (58 events, 21 people, 8 places, 4 periods, 6 categories,
  71 sources, 39 images, 19 articles, 30 facts, 70 glossary terms, 7 steps, 10 C1 lessons, 9 C2 lessons);
  stack, commands, and the static Workers deployment. The old claim that Safavid and contemporary history
  are out of scope was replaced. The deployment paragraph now says that the address is the Worker name plus
  the account's `workers.dev` subdomain, and records the observed live address
  `https://mahdi.kruxe.workers.dev` instead of guessing it.
- `docs/progress.md`: a new «Current status» block after the title, marking earlier «not pushed / not merged / not
  deployed» sentences as historical; this Session D report appended.
- `docs/research.md`: a Session D section with the two sources opened in this session and the limits of what
  they establish.

## Glossary
- 50 → **70** terms. New entries: شیخیه (`shaykhiyya`), شیخیه کرمانی (`shaykhiyya-kermani`), شیخیه تبریزی
  (`shaykhiyya-tabrizi`), رکن رابع (`rukn-rabi`), حروفیه (`hurufiyya`), نوربخشیه (`nurbakhshiyya`),
  مشعشعیان (`mushashaiyan`), سربداران (`sarbadaran`), بابیه (`babiyya`), حروف حی (`huruf-hayy`), بیان
  (`bayan`), من یظهره‌الله (`man-yuzhiruhu-allah`), ازلیه (`azaliyya`), آیین بهائی (`bahai-faith`),
  صفویه (`safavid-dynasty`), قاجاریه (`qajar-dynasty`), مرجعیت (`marjaiyyat`), اجتهاد (`ijtihad`),
  اخباری (`akhbari`), اصولی (`usuli`).
- Candidates left out on purpose: زندیه and افشاریه (period names already covered by their lessons),
  ظهور (covered by `mahdi` and `qaim`), نقطه‌ویه (one passing mention in lesson 2), and انجمن حجتیه (no
  opened source describes it beyond the single sentence already in lesson 9). غیبت صغری already existed.
- Each new entry explains the term in plain Persian, gives its period and context, separates groups that are
  often confused (the three Shaykhi branches, Babism / Azalism / the Baha'i Faith, the four medieval
  movements), attributes disputed claims (the start of Nurbakhsh's mahdist claim, the later Babi and Baha'i
  readings of the fourth pillar) and carries at least one source id and one article link.
- **Bidirectional links:** `GlossaryTerm` gained an optional `relatedLessons: { course, lessonId }[]`
  (`src/types/content.ts`, with `CourseId` in `src/types/course.ts`). The ids were added to the `terms` array
  of C1 lessons 5, 6, 7 and 8 and C2 lessons 2–9. `TermCard` renders the back-links from
  `src/components/RelatedLessonLinks.tsx`, imported lazily so the course chunks are not pulled into the
  glossary chunk. Labels and hrefs come from the course data, not from duplicated titles.
- **Validation:** `validateDatasets(data, extraSourceIds, courses)` now rejects duplicate `relatedLessons`
  entries, unknown course ids, unknown lesson ids, links to a lesson that does not list the term, and — in the
  other direction — a term that publishes links while leaving out a lesson that uses it. `scripts/validate-data.ts`
  passes both courses. New file `src/utils/glossaryLinks.test.ts` covers both directions and each failure mode.

## Historical claims investigated
| Page / slug | Heading | Claim | Evidence checked | Remaining problem | Next evidence needed |
| --- | --- | --- | --- | --- | --- |
| mahdism-iran/ilkhanid-timurid-movements | نوربخشیه: صوفی‌ای که خود را مهدی خواند | زادگاه و سال تولد نوربخش، ادعای مهدویت، زندان شاهرخ، درگذشت در ۱۴۶۴ | EI2, NURBAKHSHIYYA (text read in an OCR reproduction) | **Resolved.** Birth at Qa'in 795/1392, the two accounts of the claim, the 826/1423 arrest and the journey to Shahrukh then Bihbahan, and death 869/1464 now follow the entry. The place of death (Ray) and the date of release (1447) were not in any opened source and were removed. | A full copy of Bashir's book for the movement after 1464; not required for the corrected text. |
| mahdism-iran/safavid-origins-and-mahdist-claims | دوره شاه طهماسب و گسترش تشیع | زیدیان گیلان و مازندران در دوره طهماسب به تشیع گرویدند | Iranica, GĪLĀN v (Kasheff), read in full | **Resolved and narrowed.** The text now reports Khan Ahmad's conversion in 935/1529 and his attempt to force it on Gilan, and drops the Mazandaran claim and the mass-conversion wording. | The unopened IRAN ix/2.3 for a province-wide picture. |
| iran-shia/early-shia-communities | قم: از مهاجرت اشعریان تا پایگاه امامیه | سال درگذشت فاطمه معصومه ۲۰۱ یا ۲۰۲ ق | Iranica, QOM (from C1) | **Narrowed.** Public text and chronology now give 201 AH only. | A reliable source for 202 AH; none was found. |
| mahdism-iran/contemporary-mahdism | دو گونه نوشتن درباره مهدویت | ساشادینا و امیرمعزی نمونه پژوهش دانشگاهی‌اند | Iranica bibliography only | **Qualified.** The lesson already frames them as examples named in that bibliography; the books themselves were not examined. | Reading the two books. |
| qajar-constitutional, pahlavi-revolution | قاجار و مشروطه؛ پهلوی و انقلاب | اقتصاد حوزه قاجار؛ فضای ۱۳۲۰–۱۳۳۲؛ مطبوعات ایرانی در استانبول، قاهره و لندن | No new source opened | **Open.** These remain research notes, not public claims needing urgent repair. | Dedicated sources for each topic. |

## Sources opened in this session
- Iranica, `GĪLĀN v. History under the Safavids` (Manouchehr Kasheff), read in full; new record `iranica-gilan-v`.
- Encyclopaedia of Islam (2nd ed.), `NURBAKHSHIYYA`, read in an OCR reproduction; new record `ei2-nurbakhshiyya`.
- Iranica returned 403 on the Nurbakhshiyya entry and on IRAN ix/2.3, so neither was used as new evidence.
- Project total: 71 source records (55 verified, 16 needing verification).

## Checks
- `npm run check`: typecheck, ESLint, **76 tests in 11 files**, data validation, production build — all pass.
  The only warnings remain the two inherited undated people (`jafar-al-askari`, `hallaj`).
- `scripts/browser-check.mjs`: **49/49** checks at 1280×900 and 390×844, now reading the glossary total from
  the data file and adding four checks: a new entry renders, its course link opens the right lesson, the
  lesson's glossary chip resolves back to the term, and the full list survives the round trip.
- `scripts/iran-shia-check.mjs`: **125/125**. `scripts/mahdism-iran-check.mjs`: **151/151**.
- Visual spot-check: one 390 px dark-theme screenshot of `/glossary?q=شیخیه`; the new cards and the lesson
  chips render in RTL order without overflow.
- Bundle: entry `index` grew from 686.91 kB (175.72 gzip) to 716.51 kB (182.01 gzip) because the 20 new
  glossary entries sit in the shared data chunk; `iranShia` (129.06 kB) and `mahdismIran` (130.37 kB) stay in
  their own lazy chunks and the new `RelatedLessonLinks` chunk keeps the course data off the glossary paint.

## Remaining work
- Lesson 3 (993 words) and lesson 4 (967) stay slightly under 1,000; more growth needs new sources.
- The four open research items in the status block (Qajar seminary economy, 1941–1953, Iranian newspapers
  abroad, a 202 AH source) are unchanged.
- Glossary-to-lesson links exist only for terms that are actually taught in a lesson; the 50 older terms keep
  their article links and were not retrofitted.

## Session 3A — unified historical timeline (2026-12-11)
- **Session:** 3A. **Branch:** `feature/unified-historical-timeline`, cut from `origin/main` at `461f352`.
- **Git (as the session ended):** no push, no merge, no deploy, no Wrangler command. `main` was not touched
  during the session.
- **Merge record (added later, same day):** the owner approved the merge, so the branch was merged into
  `main` with `--no-ff` from `461f352`: merge commit `ac5ab69`, branch commit `1c1720f`. `git merge-base
  --is-ancestor 1c1720f origin/main` now returns true, and the merged tree
  `659911f134dc7b75253055ac95ee3dc27ef92727` is identical to the branch tree that the deployed build came
  from. `npm run check` passed on the merged `main` before it was pushed.

### Timeline architecture
- `/timeline` stays the only timeline route; all 58 event ids, dates, alternatives, sources, confidence and
  reliability fields, period and category ids and every `/timeline/:id` URL are unchanged.
- `TimelineOverview` now carries three things in one compact block: the four-era ribbon and cards, a
  three-step «چگونه این گاهشمار را بخوانیم» guide, and the lesson counts with links to
  `/timeline?course=…`. Era cards keep their period links, counts and featured milestone.
- `Filters` has a primary row (search, period, category) and a collapsed «جستوجوی بیشتر» block (linked
  course, person, place, date reliability, historical confidence). Every filter still syncs to the URL
  (`q`, `period`, `category`, `course`, `person`, `place`, `reliability`, `confidence`); unknown values in
  the URL fall back to «all», as before.
- `EventCard` adds a «نقطه عطف» marker for existing `featured` events, a «درس مرتبط» badge when the event
  has lessons, and a lazy 16:9 thumbnail only when the event already had an image (24 of 58 events).

### Event-to-lesson model
- The relationship lives only on the event, as `relatedLessons?: { course, lessonId }[]` in `events.json`
  (`EventLessonRef` in `src/types/event.ts`). Nothing is stored on the lesson records.
- The old `events: string[]` field was removed from `CourseLesson` and from all 19 lesson JSON files; the
  lesson pages now derive their event list with `eventsForLesson(events, courseId, lessonId)`
  (`src/utils/courseLinks.ts`). Adding, changing or removing a link on the event updates both directions.
- `resolveLessonRefs` reads titles and order from the course data, so no lesson title is duplicated. Course
  paths and short titles come from `src/lib/courseMeta.ts`.
- `EventLessonCards` is lazy-loaded on the event page, so the course chunks stay out of the timeline bundle.
- Validation (`validateDatasets`) rejects an unknown course id, an unknown lesson id, a duplicate
  `course/lessonId` pair and an entry without both fields.
- Tests: `src/utils/courseLinks.test.ts`, 13 tests (valid resolution, derived reverse list, link removed,
  link moved, unknown course, unknown lesson, duplicate, empty entry, non-array value, no lesson-side copy,
  totals, routes). `src/utils/filterEvents.test.ts` gained 4 tests for the course, person and place filters.

### Event detail page
- New section «این رویداد را بیشتر بشناسید» after «اختلاف منابع و تفسیرها»: lesson cards grouped by course,
  then glossary chips. It renders only when the event has a lesson link or related terms; people, places,
  articles and sources keep their own sections below, all conditional.

### Relationships audit (19 links, single source: `events.json`)
| Event | Connected lesson | Reason |
|---|---|---|
| mukhtar-revolt | mahdism-iran / mahdism-and-early-expectations | The lesson names Mukhtar's revolt (685–687) as the first movement whose leadership carried a Mahdist colour. |
| ibn-hanafiyya-death | mahdism-iran / mahdism-and-early-expectations | The lesson explains that the Kaysaniyya called Ibn al-Hanafiyya the Mahdi and said he was hidden at Mount Radwa. |
| musa-kazim-death | mahdism-iran / mahdism-and-early-expectations | The lesson says the Waqifiyya stopped the imamate at Musa al-Kazim and awaited his return. |
| waqifi-revival | mahdism-iran / mahdism-and-early-expectations | The lesson says two groups took up the Waqifi idea when the Imamiyya split after the eleventh imam. |
| minor-occultation-begins | mahdism-iran / mahdism-and-early-expectations | The lesson gives the minor occultation as 874–941 and explains what changed in 874. |
| major-occultation-begins | mahdism-iran / mahdism-and-early-expectations | The lesson separates the two occultations and dates the end of organised contact to 941. |
| qarmatian-insurrection | mahdism-iran / mahdism-and-early-expectations | The lesson describes the Isma'ili and Qarmati phase as one of the three early expectation currents. |
| fatimid-caliphate | mahdism-iran / mahdism-and-early-expectations | The lesson says the Isma'ili دعوت ended in the Fatimid caliphate in North Africa and Egypt. |
| abu-sahl-tanbih | mahdism-iran / mahdism-and-early-expectations | The lesson names Abu Sahl al-Nawbakhti as one of the scholars who separated the occultation from apocalyptic expectation. |
| ibn-qiba-polemics | mahdism-iran / mahdism-and-early-expectations | The same sentence names Ibn Qiba al-Razi beside al-Nawbakhti. |
| wikala-network | iran-shia / early-shia-communities | The lesson gives Qom's link with the imams and «شبکه وکالت» as the reason the city stayed Imami. |
| kulayni-kafi | iran-shia / early-shia-communities | The lesson states that about 80 percent of the traditions in al-Kafi were transmitted from Qom scholars. |
| buyid-baghdad | iran-shia / buyid-period | The lesson narrates Mu'izz al-Dawla's entry into Baghdad in 334 AH and the Buyid takeover. |
| ashura-baghdad | iran-shia / buyid-period | The lesson dates the first public Ashura procession in Baghdad to 352 AH. |
| mufid-death | iran-shia / buyid-period | The lesson lists Shaykh al-Mufid among the Baghdad scholars who wrote on imamate and occultation. |
| murtada-death | iran-shia / buyid-period | The same passage names Sharif al-Murtada. |
| tusi-ghayba | iran-shia / buyid-period | The same passage names Shaykh al-Tusi and his work on occultation. |
| seljuq-baghdad | iran-shia / seljuq-mongol | The lesson describes Tughril Beg's entry into Baghdad in 447 AH and the end of Buyid rule. |
| mongol-baghdad | iran-shia / seljuq-mongol | The lesson narrates the fall of Baghdad in 1258 and the end of the Abbasid caliphate. |

- **Totals:** 19 relationships, 19 events with at least one lesson (9 events link to C1, 10 to C2),
  spread over 4 distinct lessons: C1 lessons 2, 4 and 5, and C2 lesson 1. 39 events are intentionally left
  without a lesson link.
- **Removed in this session** (they were on lesson records and were not supported by the lesson text):
  `iran-shia/early-shia-communities → askari-surveillance` (the lesson never mentions Samarra, al-Askari or
  surveillance); `iran-shia/buyid-period → karajaki-kalam` and `→ qadir-manifesto` (neither al-Karajaki nor
  the Qadir manifesto is named in the lesson).
- **Considered and not added:** `hallaj-claim` and `hallaj-execution` (no lesson discusses al-Hallaj);
  `majlesi-bihar` (C1 lesson 6 names Majlesi as a Safavid scholar but does not discuss Bihar al-Anwar);
  `saduq-kamal`, `nuamani-ghayba`, `ibn-ruh-*`, `samarri-*`, `tawqiat-collections`, `four-deputies-scheme`
  (the deputy period is only summarised as background in C2 lessons 1 and 6, not taught lesson by lesson);
  `zanj-revolt`, `qarmatian-mecca`, `qadir-manifesto`, `seat-of-imam` (no lesson text covers them);
  `fatimid-caliphate → buyid-period` (the Buyid lesson discusses Fatimid rivalry, not the 909 proclamation).
  C2 lessons 5–8 have no event link because the timeline's 58 events end in 1258 and contain no Shaykhi,
  Babi or Baha'i event.

### Images
- Three new files, all **Public domain**, downloaded from the Wikimedia Commons file page, converted with
  ffmpeg to WebP and stored locally:
  | File | Subject | Size | Manifest id |
  |---|---|---|---|
  | `mecca-kaaba-pilgrims-1910s.webp` | Pilgrims at the Kaaba, Mecca (National Photo Company, Library of Congress, 1909–1919) | 198 KB, 1200 px wide | `mecca-kaaba-pilgrims-1910s` |
  | `baghdad-traditional-houses-1932.webp` | Traditional houses in a Baghdad quarter (American Colony Photo Department, Library of Congress, 1932) | 167 KB, 1200 px wide | `baghdad-traditional-houses-1932` |
  | `samarra-ghaibat-al-mahdi-1912.webp` | The cellar known as «غیبت مهدی» in the Askari shrine, Samarra (Ernst Herzfeld, Smithsonian, 1911–1913) | 128 KB, 1400 px wide | `samarra-ghaibat-al-mahdi-1912` |
- Attached to `qarmatian-mecca`, `ibn-ruh-death` and `minor-occultation-begins`. Each manifest entry records
  creator, license, source URL, date, Persian alt text and caption, `licenseVerified: true` and byte size.
  The 1932 Baghdad photograph is captioned as a modern-era document, not as a picture of the event.
- No existing image, credit, license record or file was changed. Manifest total: 42 files.
- Images are `loading="lazy"` with fixed 16:9 boxes on cards, so no layout shift and no eager loading.

### Checks
- `npm run check`: typecheck, ESLint, **92 tests in 12 files**, data validation and build all pass. The only
  warnings are the two inherited undated people (`jafar-al-askari`, `hallaj`).
- `scripts/timeline-check.mjs` (new): **30/30** at 1280×900 and 390×844 — overview, period card filtering,
  URL-synced course filter, all 58 event routes, event → lesson and lesson → event links, people/places/
  sources sections, lazy images with no broken file, both themes, keyboard focus, labelled icon buttons, no
  internal status wording, no horizontal overflow, and screenshots.
- `scripts/browser-check.mjs`: **49/49**. `scripts/iran-shia-check.mjs`: **125/125**.
  `scripts/mahdism-iran-check.mjs`: **151/151**.
- Visual spot-check: 1280 px and 390 px screenshots of `/timeline`, plus the «این رویداد را بیشتر بشناسید»
  section on `/timeline/buyid-baghdad`. The lesson card, the glossary chips and the four era cards render in
  RTL order without overflow. Era-card metadata was raised from `text-2xs` to `text-xs` after that review.
- Bundle: entry `index` 723.61 kB (183.90 gzip), `TimelinePage` 18.33 kB, `EventLessonCards` 1.17 kB in its
  own chunk, `iranShia` 128.84 kB and `mahdismIran` 130.28 kB unchanged in their lazy chunks.

### Remaining work
- 39 events still have no lesson link; the reasons above are content gaps in the courses, not missing links.
- A C2 lesson on the deputy (wakala) period would let `tawqiat-collections`, `ibn-ruh-*` and `samarri-*` be
  linked honestly.
- The timeline's latest event is 1258, so nothing about Shaykhism, Babism or the contemporary period can be
  reached from `/timeline` yet; that needs new events, not new links.

## Session 3B — interactive historical geography map (2026-12-11)

- **Session:** 3B. **Branch:** `feature/historical-geography-map`. **Start commit:** `c0face0` (head of
  `main` after the Session 3A merge). **End commit:** the commit that carries this report.
- **Scope:** one new route, `/map`, that places the existing events and places on a local map and links
  each place to its events, people and C1/C2 lessons. No event record was given a coordinate: geography
  lives only on the place records.
- **Not pushed, not merged, not deployed.** The branch is local to this repository.
- **Basemap:** Natural Earth 1:110m land polygons (public domain), clipped to lon 10–75 / lat 8–48,
  simplified with Douglas–Peucker at 0.08° and rounded to two decimals — 5 rings, 16,837 bytes, shipped as
  `src/data/geography/region-land.json` with its provenance. The page draws land masses and coastlines only:
  no tiles, no API key, no backend, no country labels and no borders at all, drawn or claimed. A faint
  graticule (5° steps) gives scale without implying a political line. The page states this in one sentence.
- **Coordinates:** OpenStreetMap Nominatim (ODbL), one query per city, recorded in `coordinateSource` with
  its URL; the historical identification of each site keeps pointing at the existing entries in
  `sources.json` through `sourceRefs`. Every place carries `precision` and `verificationStatus`, and
  validation rejects coordinates outside the valid ranges, unknown precisions, missing source references and
  a non-URL coordinate source.

### Geographical verification

| Place | Coordinates | Precision | Verified | Events | Drawn |
| --- | --- | --- | --- | --- | --- |
| بغداد `baghdad` | 33.3061701, 44.3872213 | city-center | yes | 32 | yes |
| سامرا `samarra` | 34.2, 43.9 | city-center | yes | 18 | yes |
| کوفه `kufa` | 32.03444, 44.4031125 | approximate | yes | 8 | yes, dashed ring + «موقعیت تقریبی» |
| قم `qom` | 34.6422939, 50.8801184 | city-center | yes | 5 | yes |
| ری `ray` | 35.5903506, 51.436662 | approximate | yes | 4 | yes, dashed ring + «موقعیت تقریبی» |
| مدینه `medina` | 24.471153, 39.6111216 | city-center | yes | 2 | yes |
| نیشابور `nishapur` | 36.2105604, 58.7922291 | city-center | yes | 1 | yes |
| کوه رضوی `mount-radwa` | — | — | no | 2 | no, list only |

- **Why کوفه and ری are `approximate`:** Nominatim returns the modern city centre, and the historical site
  lies inside or beside the modern built area; a city-centre value would overstate the accuracy. Both are
  drawn with a dashed ring and labelled «موقعیت تقریبی» wherever they appear.
- **Why کوه رضوی is not drawn:** no usable geography exists. Nominatim answered only with streets in Riyadh
  and Tehran that are named after the mountain, and no source in the repository fixes a location. The place
  keeps its two events, appears in the accessible list with them, and is not shown on the map. The public
  interface never prints a verification status: an undrawn place is simply not on the map, and the reason is
  kept here and in the data file, not in the UI.
- **Cap respected:** 8 place records, below the limit of 25. No new place was created; every place already
  existed and already had events.

### Event-to-place audit

- 58 events, 72 place links, 70 of them to a drawn place: 48 events appear on the map, 8 events name no
  place at all, and 2 events (`radwa-army`, `radwa-battle`) name only کوه رضوی.
- Per place: بغداد 32, سامرا 18, کوفه 8, قم 5, ری 4, مدینه 2, کوه رضوی 2, نیشابور 1.
- The map is built from `event.relatedLocations`, the authoritative direction, and derives the reverse index
  in `src/data/index.ts`; no event file was edited in this session.

### Interface

- `/map` in `src/App.tsx` is a lazy route. `HistoricalMap` (SVG + projection + basemap JSON) is a second lazy
  module behind `Suspense`, and a small error boundary (`MapBoundary`) replaces a failed map with a readable
  message instead of a blank card.
- Markers are HTML buttons over the SVG, so they are focusable and announced; each one names its place, its
  event count and the approximate note. One marker per place carries the count, which avoids 70 overlapping
  dots. Pan, zoom and reset buttons are labelled; the map is keyboard-focusable.
- Choosing a place opens a panel with its historical and modern names, its coordinates, its events (each
  linking to `/timeline/:id`) and the lessons that explain them, through the same `EventLessonCards`
  component the timeline uses. Choosing an event opens an event panel with its date, reliability and a link
  to its page. Event pages now link back to `/map?place=…`.
- Filters: search (`q`), period, category and place. All of them live in the URL (`q`, `period`,
  `category`, `placeFilter`, `place`, `event`), so a filtered map can be shared or reloaded. On phones the
  three selects fold behind a «فیلترها» button so the map is not pushed below a screenful of controls.
- The accessible list alternative (`PlacesList`) needs no map: every place, with its events, lessons and a
  «نمایش روی نقشه» button for the drawn ones. The complete list works even if the map chunk fails to load.
- Persian RTL, light and dark themes (`--map-ocean`, `--map-land`, `--map-coast` in both), no horizontal
  overflow at 390 px, and no internal research wording anywhere in the interface.

### Checks

- `npm run check`: typecheck, ESLint, **116 tests in 13 files** (24 of them new, in
  `src/utils/placeGeo.test.ts`), data validation and build all pass. The only warnings remain the two
  inherited undated people (`jafar-al-askari`, `hallaj`).
- `scripts/map-check.mjs` (new): **30/30** at 1280×900 and 390×844 — the map chunk is absent from
  `/timeline` and requested only on `/map`, the basemap draws, all 7 drawn places become markers, place and
  event panels work, the event link opens the real event page, the event page links its place back, the
  approximate note appears, the list shows all 8 places with کوه رضوی kept off the map, period/category/
  place filters and search work through the URL, the panel never covers the map, both themes define the map
  colours, markers take focus, no status wording leaks, and neither viewport overflows.
- `scripts/browser-check.mjs` **49/49**, `scripts/timeline-check.mjs` **30/30**,
  `scripts/iran-shia-check.mjs` **125/125**, `scripts/mahdism-iran-check.mjs` **151/151**.
- Bundle: entry `index` 765.31 kB (197.91 gzip); `MapPage` 20.26 kB and `HistoricalMap` 23.50 kB in their
  own chunks (about 19.7 kB gzip together), plus the 17 kB basemap, all on `/map` only. The entry chunk grew
  from 723.61 kB because the bundler now folds the previously separate shared `jsx-runtime` chunk
  (45.56 kB) into it; the map strings (`Natural Earth`, `projectUnit`, `map-ocean`) do not appear in the
  entry at all, and the browser check confirms the map requests happen only on `/map`.
- Visual review at 1280×900 and 390×844 found three real problems, all fixed: markers were offset from the
  coastlines (the SVG was cropping itself with `slice` while markers used container pixels — now the SVG
  fits the same box and markers use percentages), the land and sea were too close in tone, and the mobile
  map was buried under four filter controls. Mobile now shows dots only and keeps the name of the chosen
  place; the list names the rest.

### Remaining work

- The «عصر غیبت» events are still mapped to modern city centres; a historical-spot coordinate for کوفه and
  ری would allow `precision: "site"` and remove the approximate note.
- کوه رضوی needs a sourced location before it can be drawn.
- `askari-surveillance` lists قم among its locations, which the place filter surfaces; the event text is
  about Samarra. This is inherited data, not a map bug, and needs a content decision.
- No place page exists; a place is reachable only inside event pages and `/map`.

---

# Session 3A.1 — remediation of the Session 3A review findings (2026-12-12)

## Git
- Starting commit: `b72ccd5` (`origin/main`, the Session 3B merge; contains the Session 3A merge `ac5ab69`).
- Branch: `fix/session-3a-review-findings`, created from the verified `origin/main`.
- Final commit: the commit that adds this report.
- No push, no merge, no deploy, no Wrangler command. Branch `fix/historical-map-usability` (Session 3C) and
  `main` are untouched.
- `npm ci` is not possible in this repository: there is no `package-lock.json`, the project installs with
  `bun.lock`. The isolated worktree was prepared with `bun install --frozen-lockfile`.

This session fixes only the eight confirmed findings of the Session 3A code review (`F1`–`F8`). Event IDs,
dates, sources, event-to-lesson links and lesson text were not changed; 19 lesson links are still spread over
the same 19 events and four lessons.

## Corrections

| ID | Status | Change |
|---|---|---|
| F1 | Fixed | `eventsForLesson` now sorts with `sortEvents`, so every lesson page lists its events oldest first. The lesson page for «دوره آل بویه» now shows ۳۳۴، ۳۵۲، ۴۱۳، ۴۳۶ and ۴۶۰ AH instead of the file order. |
| F2 | Fixed | `EventLessonCards` imports a course only for the courses an event actually references. A C1 event no longer downloads the C2 chunk, and an event without links downloads neither. The heading moved into the cards block, so the same component owns the loading, empty and filled states. |
| F3 | Fixed | Lesson order renders through `formatCount`, so the card reads «درس ۴» like the rest of the site. |
| F4 | Fixed | The overview range comes from the events: `eventYearRange` reads `dates.sortYear` and prints «۵۸ رویداد از ۶۸۶ تا ۱۶۹۹ م». Period boundaries are no longer used for this sentence. |
| F5 | Fixed | An advanced filter from the URL opens the panel and the summary names the active filters («فیلتر فعال: اندیشه مهدویت»). The visitor can still close the panel; it opens again when the filter combination changes. |
| F6 | Fixed | The section heading and its explanatory sentence live inside the cards block and appear only when at least one reference resolves. A stale reference renders no heading, no paragraph and no empty list. |
| F7 | Fixed | `validateDatasets` now fails when any event or glossary record carries `relatedLessons` but no course list was supplied. A dataset with no lesson links still validates without the course argument. |
| F8 | Fixed | The Mecca caption now says the photograph is from the early 20th century and not a picture of the 317 AH attack. File, creator, source URL, licence and alt text are unchanged. |

## Files changed
- `src/components/EventLessonCards.tsx` — per-course dynamic imports, Persian numerals, own heading, empty state.
- `src/pages/EventDetail.tsx` — the lesson block decides on resolved data; the duplicated heading was removed.
- `src/components/CourseViews.tsx`, `src/pages/IranShiaLessonPage.tsx` — unchanged code, chronological order now
  comes from `eventsForLesson` (verified in the browser on both courses).
- `src/utils/courseLinks.ts`, `src/utils/dateUtils.ts` — sorting in the reverse direction, new `eventYearRange`.
- `src/components/TimelineOverview.tsx` — event-based year range.
- `src/components/Filters.tsx` — discoverable advanced filters.
- `src/utils/dataValidation.ts` — no silent skip of course checks.
- `src/data/events.json`, `src/data/images.json` — the Mecca caption only (one field in each file).
- Tests: `courseLinks.test.ts`, `dataValidation.test.ts`, `dateUtils.test.ts` extended; `content.test.ts` and
  `placeGeo.test.ts` now pass the course list to validation.

## Checks
- `npm run check`: typecheck, ESLint, **123 tests in 13 files**, data validation and build all pass. Warnings
  are still only the two inherited undated people.
- `scripts/timeline-check.mjs` **30/30**, `scripts/browser-check.mjs` **49/49**,
  `scripts/iran-shia-check.mjs` **125/125**, `scripts/mahdism-iran-check.mjs` **151/151**.
- Browser checks done by hand at 1280×900 and 390×844: both lesson pages in date order, «درس ۴», overview
  «۵۸ رویداد از ۶۸۶ تا ۱۶۹۹ م», the advanced panel opening with one, two and three active filters, collapsing,
  reopening after a new filter, clearing one filter without clearing the others, reload keeping both filters
  and the open panel, and no horizontal overflow.

## Bundle and network (production build)
| Chunk | Before (`b72ccd5`) | After |
|---|---|---|
| entry `index` | 765.31 kB (197.91 gzip) | 765.40 kB (197.89 gzip) |
| `TimelinePage` | 17.84 kB | 18.54 kB |
| `EventDetail` | 16.13 kB | 15.54 kB |
| `EventLessonCards` | 1.17 kB | 2.47 kB |
| `iranShia` | 128.84 kB | 128.91 kB |
| `mahdismIran` | 130.28 kB | 130.36 kB |

Measured with the resource timing API on the built site:

| Page | Before | After |
|---|---|---|
| C1 event `/timeline/buyid-baghdad` | `EventLessonCards` + `iranShia` + `mahdismIran` (260.29 kB) | `EventLessonCards` + `iranShia` (131.38 kB) |
| C2 event `/timeline/mukhtar-revolt` | both courses | `EventLessonCards` + `mahdismIran` (132.83 kB) |
| event without links `/timeline/baghdad-founded` | both courses | no course chunk |
| lesson page `/learn/iran-shia/buyid-period` | `iranShia` | `iranShia` (unchanged) |

## Remaining limitations
- An event whose only stored references are stale still gives `<section>` its top border, because the page
  cannot know the resolution result before the course chunk loads. No heading, paragraph or list appears.
  Validation (F7) now blocks such data.
- No event currently links two lessons of the same course, so that case is covered by unit tests
  (`resolves several lessons of one course in order`) and not by a browser route.
- The F6 empty-result branch cannot occur in the shipped data; it is covered by the resolver tests and by the
  component returning nothing when the resolved list is empty.
- The sitewide back/forward filter history behaviour is unchanged (filters still replace the history entry),
  as it was before Session 3A.

## Session 3C — map usability and interaction (2026-12-12)

### Start and branch

- Starting commit: `b72ccd5` (merge of Session 3B into `main`), verified with `git log` and a clean tree.
- Branch: `fix/historical-map-usability`, created from `b72ccd5`.
- Code commit: `1ba16bd` `fix(map): improve marker selection and map interactions`. This report follows it as
  a small documentation commit on the same branch; `git log --oneline fix/historical-map-usability` shows the
  branch tip. No push, no merge, no deploy.
- Session 3B files were inspected as they are, not from the earlier report.

### Root causes of the reported faults

1. **The zoom buttons did nothing.** On every `pointerdown` that was not on a marker, the map container called
   `setPointerCapture`. The capture sent the matching `pointerup` to the container, so the browser never fired
   a `click` on the button and no `onClick` ran. Reproduced in headless Chrome: a CDP press and release on
   «بزرگ‌نمایی نقشه» left the camera at `8971.78`, while `element.click()` changed it to `13009.08`.
   Fix: the map starts a drag only after 4 CSS pixels of movement, and markers and the control group stop
   their own `pointerdown`. The same test now moves the camera with a real press and release.
2. **Wheel zoom could not stop the page from scrolling.** React attaches `wheel` listeners as passive, so the
   handler's `preventDefault()` was ignored and the page scrolled under the cursor. Fix: a native,
   non-passive listener on the container.
3. **Zoom had no anchor and no limits.** It only multiplied the fitted scale and always zoomed around the
   centre of the surface. Fix: one `zoomAt` function keeps the coordinate under the pointer fixed, with a
   floor of 0.9× and a ceiling of 16× the fitted scale.
4. **Overlapping markers.** At the fitted view Baghdad and Kufa sat 37 CSS pixels apart and Samarra and
   Baghdad 29, so the marker drawn last took every click. Fix: see clustering below.
5. **Marker labels collided, and a dot did not sit on its coordinate.** The dot was the first child of a
   flex column that also held the name, so the dot centre was 21.0 px away from the true position (measured
   for all 7 markers). Wrong marker and label positions in a click can select the neighbouring city.
   Fix: the dot is centred in its button with absolute positioning, and the name is absolutely placed above
   or below. After the fix the browser check measures 0.0 px error for all 7 places, after zooming and after
   panning.

### Marker clustering and collision handling

- Clustering is pure screen-space work in `src/utils/mapLayout.ts`: union-find over marker centres, radius
  42 CSS pixels, recomputed on every camera change and on every resize (the radius is converted through the
  real container width, so a phone groups more than a desktop). The data and the coordinates are untouched;
  a cluster is only a drawing decision.
- A group of two or more places becomes one round marker with its count («۳ مکان»), placed at the mean of
  its members. Choosing it zooms toward the places' bounds (`cameraForCoordinates`), at most 2.4× per click
  and at least 1.45×, and opens a list under the map that names every place in the group with its event
  count. Each entry selects that place.
- So every place in a crowd is reachable without moving any coordinate: Baghdad, Samarra and Kufa share one
  marker at the fitted view, and the list exposes all three. When the markers separate, the individual
  markers take over. If a group still cannot separate at the maximum zoom, the same list stays the way to
  reach each place; no marker is displaced and no leader line is needed.
- Place names are placed with a collision test (`visibleMarkerLabels`): the chosen place keeps its name
  always; other names appear only when they fit next to the names already placed. Country names use the same
  rule against markers, marker labels and each other.
- The chosen place always keeps its own name inside a cluster, and the approximate style (dashed ring) is
  kept for a cluster whose members are all approximate.

### Country borders and names

- Data: Natural Earth 1:110m Admin 0 boundary lines (`ne_110m_admin_0_boundary_lines_land`) and the label
  points and Persian names of `ne_110m_admin_0_countries` (`LABEL_X`, `LABEL_Y`, `NAME_FA`). Public domain.
- `scripts/build-geography.mjs` regenerates the file: Liang–Barsky clip to lon 10–75 / lat 8–48,
  Douglas–Peucker at 0.05°, coordinates rounded to 2 decimals. Result: 124 border lines with 807 points and
  64 label records; 17,146 bytes on disk. Source files (340,010 and 838,726 bytes) are not shipped.
- Borders are drawn as a separate SVG group: 1.1 units wide, `--map-border` (warm tan) in both themes,
  distinct from the coastline stroke and from the graticule, which is now a fine dashed grid. Land keeps its
  fill and the sea keeps its own colour, so the sea reads as sea.
- Country names are the dataset's Persian names at the dataset's label points. Size tiers keep small
  countries off the fitted view: area ≥ 35 square degrees always, ≥ 12 from 1.9×, the rest from 3.6×. A name
  is dropped if it would fall outside the map edge, cover a marker or a marker label, or cover another name.
  6–8 names appear at the fitted view; on a phone map narrower than 480 px only the country names and the
  chosen place name are drawn, which keeps «ایران» readable at 390 px.
- No city or province borders were invented, no historical border is drawn, and the header text states that
  borders and country names are modern and only help orientation. No sea names are drawn: there is no
  matching label point in the data used, and none were invented.

### Zoom, pan and touch

- Basemap, country borders, country names and markers share one camera (`src/utils/mapCamera.ts`); nothing
  is drawn in container pixels while the geometry uses another projection. `screenPosition` and
  `unprojectPoint` are inverses, and the tests confirm a marker lands back on its stored coordinate.
- Buttons zoom around the surface centre, the wheel zooms around the pointer, double-finger pinch zooms
  around the midpoint of the fingers and follows it, one finger or a mouse drag pans with a 4 px threshold,
  and the map never stays in a dragging state (`pointercancel`, pointer leave and pointer up all end it).
- Wheel zoom runs when the map has keyboard focus or when Ctrl/Cmd is held, so an ordinary wheel still
  scrolls the page. The legend says «بزرگ‌نمایی: دکمه‌ها، چرخ ماوس با Ctrl، یا دو انگشت».
- Keyboard: arrows pan, `+`/`-` zoom, `0`/`Home` reset, `Esc` closes the cluster list. Markers are buttons
  and take focus. Buttons and marker dots use 32–40 px targets, and the three buttons sit in a row on phones
  so they no longer cover a third of the small map.
- Button zoom and reset animate with a 220 ms `requestAnimationFrame` tween; `prefers-reduced-motion: reduce`
  makes them jump. Drag and pinch never animate.

### Coordinates and historical data

- `src/data/places.json` is unchanged: same 8 places, same coordinates, precisions, verification statuses,
  notes and sources. کوفه and ری are still `approximate` and still show «موقعیت تقریبی»; کوه رضوی is still
  list-only. No place was added. A test compares the geography block before and after clustering.
- The event-to-place data is unchanged, so event pages, lesson cards and the `?place=` round trip still work.

### Checks

- `npm run check`: typecheck, ESLint, **136 tests in 14 files**, data validation and build pass. The 20 new
  tests in `src/utils/mapInteraction.test.ts` cover clustering at several zoom levels and two viewport sizes,
  every place appearing exactly once, the Iraqi and Rey/Qom pairs separating at 4×, cluster centres and
  counts, unchanged coordinates, anchored zoom, zoom limits, marker-to-coordinate alignment after repeated
  zooming, the fitted view, cluster framing, camera interpolation, border bounds and provenance, Persian
  country names, label tiers, label-versus-marker and label-versus-label collisions, and marker label
  collision.
- `scripts/map-check.mjs` (rewritten): **68/68** at 1280×900 and 390×844. It uses real CDP mouse, wheel,
  keyboard and multi-touch input, and checks: no map chunk on `/timeline`; map chunks only on `/map`; no
  request leaves the site; land, borders and their own stroke colour; country names and no overlap with
  markers; clustering at the fitted view; every place represented once; zoom-in, zoom-out and reset changing
  the camera and the land geometry; the 16× and 0.9× limits; 0.0 px marker alignment; the Iraqi and Rey/Qom
  groups separating; Samarra, Baghdad, Kufa, Qom and Rey each opening their own panel; cluster zoom and the
  cluster list; drag panning without selection, the 2 px threshold and no stuck drag; Ctrl + wheel; `+`,
  arrow and `0` keys; two-finger zoom and one-finger pan; the event page round trip; the approximate note;
  the list alternative; filters and search; no panel over the map; no horizontal overflow; both themes;
  focus; no research wording; the navigation link.
- `scripts/browser-check.mjs` **49/49**, `scripts/timeline-check.mjs` **30/30**,
  `scripts/iran-shia-check.mjs` **125/125**, `scripts/mahdism-iran-check.mjs` **151/151**.
- Bundle: entry `index` 765.31 kB (197.91 gzip), unchanged. `MapPage` 20.31 kB (5.29 gzip),
  `HistoricalMap` 51.48 kB (19.82 gzip, was 23.50 kB) because the border lines and label points are inlined,
  and the basemap 16,837 bytes; all of it is requested on `/map` only, which the check confirms.

### Visual review

Screenshots inspected: the fitted view, the Iraqi group at 2.4×, the Rey/Qom group, the phone view at
390×844, and a one-off build with the border group coloured red to confirm that every border follows the
coastline and none was drawn over the sea at random. Problems found this way and fixed:

- country names were clipped by the map edge («ترکیه» lost its first letter) and are now dropped near edges;
- a cluster label sat on top of «ایران» on the phone map, so country labels now avoid marker labels too;
- the approximate marker was a solid gold dot with a dashed border in the same colour, so it looked exact;
  it is now a hollow dashed ring;
- the three zoom buttons covered a third of the phone map and are now a row of 32 px buttons.

### Not physically verified

- Two-finger pinch and one-finger pan were verified through CDP touch events in headless Chrome only. No
  real phone or tablet was used, and Safari/iOS behaviour was not tested.
- Hover states, screen-reader announcements of the camera changes and the cluster list were not tested with
  assistive technology.

### Remaining limitations

- Place names are hidden when they do not fit; they are never moved away from their dot.
- The cluster list stays open until the visitor closes it; it does not follow the camera.
- Borders are 1:110m, so small islands and small border details are absent. No sea or gulf names are drawn.
- The «عصر غیبت» places still sit on modern city centres (کوفه and ری approximate), and کوه رضوی still
  needs a sourced location before it can be drawn.
- The inherited `askari-surveillance` / قم content question and the missing event-to-lesson link for قم are
  untouched, as this session required.

### Proof of no deployment

No push, merge, Wrangler command or Cloudflare change was made in this session. `main` and `origin/main`
remain at `b72ccd5`; the work sits only on `fix/historical-map-usability`.

## Session 3D — complete international land borders (2026-12-12)

- **Session:** 3D. **Branch:** `feature/complete-international-borders`. **Start revision:** `d9dd2b7`
  (`fix/historical-map-usability`). **Worktree:** `../mahdi-3d`. **Code commit:** `4d054cb`; this report is
  the commit after it.
- **Scope:** borders between countries only. No province, state or other internal boundary was added, and
  no historical boundary is drawn.

### Dataset

- Natural Earth **1:10m Admin 0 — Boundary Lines — Land Boundaries**, file
  `ne_10m_admin_0_boundary_lines_land.geojson`, release **5.1.2** (tag `v5.1.2` of
  `nvkelso/natural-earth-vector`). 2,284,669 bytes, SHA-256
  `74d9c16229c095fde65943a9919e337682f044bcebccb120764f38edf3b70f4a`. Public domain.
- The file is the dedicated land-boundary layer. Admin 1 provinces, maritime boundaries and exclusive
  economic zones, and country polygon outlines were not used. Attributes inspected before processing:
  `FEATURECLA`, `ADM0_LEFT`, `ADM0_RIGHT`, `TYPE`, `NOTE`, `MIN_ZOOM`, `ne_id`.
- Country names and label points still come from `ne_110m_admin_0_countries` (`NAME_FA`, `LABEL_X`,
  `LABEL_Y`), unchanged, so no Persian name was invented or rewritten.

### Coverage and counts

- Map extent: lon 10–75, lat 8–48, the same box the land layer is clipped to. The fitted view and the
  widest allowed zoom-out (0.9×) stay well inside it, so no clip edge is visible.
- Source features: **515**. Features whose geometry intersects the extent: **188**. Features included:
  **188** (every one). Excluded: **327** outside the extent, **0** without geometry. **15** clipped pieces
  collapsed to a single point after rounding (a border that only touches the box edge) and were dropped.
- Output: **2,028 border lines, 18,918 points, 308,234 bytes** in `src/data/geography/countries.json`
  (was 124 lines, 807 points, 17,147 bytes). No Douglas–Peucker simplification; coordinates rounded to
  3 decimals (about 110 m). The 64 label records are unchanged.
- `scripts/build-geography.mjs` regenerates the file and records the dataset version, tag, source hashes and
  the counts above in `provenance`.

### Geometry integrity

- Every output vertex is either a source vertex (rounded) or lies on the clip box edge: 0 unknown vertices.
- 2,008 endpoints lie inside the box; every one is shared with another piece or is a source line end
  (tripoint or coast): 0 unmatched endpoints, so no segment was broken by the clip.
- No duplicate lines: 0 of 2,028 share the same start, middle and end point.
- Shared borders are continuous because the source stores each border once; nothing was merged or redrawn.

### Rendering

- The border geometry is projected once into map units (0..1) and drawn as one SVG group moved by a single
  `translate(...) scale(...)` transform. Panning and zooming therefore move the layer with the camera
  instead of re-projecting 18,918 points on every frame. Stroke stays 1.1 map units, so its on-screen width
  is the same as before, and it keeps `--map-border` (warm tan), apart from the 0.75-unit coastline stroke.
- Land, coastlines, country labels, markers, clustering, zoom and pan code are unchanged.

### Verification

- Alignment: 18–60 sampled border vertices per view, at the fitted view, 2× and 5× zoom, at 1280×900 and
  390×844. Largest deviation from the projection formula: **0.017 px**.
- Screenshots inspected at 1280×900 and 390×844: fitted view, zoomed Iran–Iraq, zoomed Turkey and
  neighbours, zoomed Afghanistan and neighbours. Borders are continuous, distinct from the coastline, and
  do not shift while panning or zooming.
- `npm run check`: typecheck, ESLint, **136 tests in 14 files**, data validation and build pass.
  `scripts/map-check.mjs` **68/68** (includes two-finger pinch, one-finger pan, drag panning, clustering and
  marker alignment). `scripts/browser-check.mjs` **49/49**.
- Load: map ready in 476–517 ms and 0 long tasks, against 502–563 ms on `d9dd2b7`.
- Bundle: `HistoricalMap` 51.48 kB → **342.97 kB (19.83 → 112.86 kB gzip)**; entry `index` unchanged at
  765.31 kB. The map chunk is still requested only on `/map`.

### Remaining limitations

- The land and coastline layer is still 1:110m. Near a coast, a 1:10m border can end a few kilometres past
  the coarse 1:110m coastline at high zoom. The border geometry itself is not altered.
- Natural Earth is a cartographic dataset, not a legal statement. Disputed or undefined boundaries are
  drawn as the source draws them, including its «Indefinite» lines, and no commentary was added.
- Two-finger pinch was verified through CDP touch events in headless Chrome only; no real phone or tablet
  was used.

### Proof of no deployment

No push, merge, Wrangler command or Cloudflare change was made. `main` and `origin/main` stay at
`b72ccd5`; the work sits only on `feature/complete-international-borders`.

## Final integration and release (2026-12-12)

### Integration

- Worktree `../mahdi-integration`, branch `integration/final-release`, created from the verified
  `origin/main` `b72ccd5`. Dependencies installed with `bun install --frozen-lockfile`.
- Merges, in order, all with `--no-ff` and no rebase or squash:
  1. `fix/session-3a-review-findings` (`3e39d9d`) → merge `69514f7`.
  2. `fix/historical-map-usability` (`d9dd2b7`) → merge `1287bca`.
  3. `feature/complete-international-borders` (`9cf7ab2`, which already contains 3C) → merge `3213a54`.
  4. Session 3C.1 fix, committed directly on the integration branch → `dbb1d25`.
  5. Integration branch merged into `main` → `d438a68`.
- Conflicts: one merge conflicted, the 3C merge, and only in `docs/progress.md` (the summary block and the
  end-of-file reports). Resolution kept every report: 3B merged note, 3A.1 report, 3C report, and later the
  3D report. No code file conflicted. The 3D merge auto-merged the same file.
- `git worktree list` showed no other agent working; the original working directory stayed on
  `fix/historical-map-usability` and was never changed.

### Session 3C.1 — mobile map controls

- Worktree `../mahdi-3c1` (branch `fix/map-mobile-control-hit-testing`) held no commits and no uncommitted
  changes, so nothing was lost. The fix was written on the integration branch.
- Cause: the control strip had no stacking order. Cluster and marker buttons are `z-20` / `z-10` and are
  siblings of the strip, so a cluster marker painted over the strip and took the tap at 390×844.
- Fix: the strip is `z-30`, above every marker, and each button is 44×44 CSS pixels (`size-11`) with a
  `size-5` icon. Marker and cluster click handling, the cluster list, drag and pinch are unchanged.
- `scripts/map-check.mjs` now runs three zoom steps at 390×844 and checks `document.elementFromPoint()` at
  the centre of `+`, `−` and reset. Each control receives the hit (its own icon or path is returned).
  Measured before the deploy: 44×44 px each, all three receive, no horizontal overflow.

### Checks on the integrated tree

- `npm run check`: typecheck, ESLint, **143 tests in 14 files**, data validation and build pass.
- `scripts/map-check.mjs` **70/70**; `scripts/browser-check.mjs` **49/49**; `scripts/timeline-check.mjs`
  **30/30**; `scripts/iran-shia-check.mjs` **125/125**; `scripts/mahdism-iran-check.mjs` **151/151**
  (run with `BASE_URL=http://127.0.0.1:5351`; without it the script targets port 5352).
- Border data after the merge: 2,028 lines, 18,918 points, 64 labels, Natural Earth 5.1.2.
- Session 3D's 15 collapsed pieces reconciled: all 15 are clipped pieces whose vertices fall on the box
  edge and collapse to one point after 3-decimal rounding, so they have no length. Verification against the
  source found 0 unknown vertices and 0 unmatched interior endpoints, and all 188 intersecting source
  features are present. No meaningful border segment is missing.
- Console: no errors on `/`, `/timeline`, `/map`, the event page or `/glossary` at 1280×900 and 390×844;
  no failed requests; no horizontal overflow. The map chunk is still requested only on `/map`.

### Push

- `origin/main` went from `b72ccd5` to `d438a68` (fast-forward, no force). Remote `main` was confirmed with
  `git ls-remote` to equal the local commit. No feature branch was pushed.

### Deploy

- No GitHub Actions workflow exists, so there is no auto-deploy. `npx wrangler whoami` showed a valid login.
- `npm run build` then `npx wrangler deploy` from the integration worktree on `main`. Worker `mahdi`,
  static assets from `./dist`, SPA fallback, no bindings and no new resources.
- Version ID `0cb2c910-35f8-4aa8-98c2-c88ebd087de5`, 30 assets uploaded, live at
  https://mahdi.kruxe.workers.dev.
- This documentation commit follows the deployed build and changes no asset.

### Live verification

- `/`, `/timeline`, `/map`, `/timeline/mukhtar-revolt`, `/glossary`, `/map?place=samarra` return 200 with the
  expected titles and h1, no console errors, no failed requests and no overflow.
- Deep-link refresh on `/learn/iran-shia/buyid-period` and `/timeline/mukhtar-revolt` serves the SPA and the
  correct page. Both course pages and their first lessons open.
- Deployed asset hashes match the build: `index-BNfr8lOx.js`, `HistoricalMap-CkkTBYvy.js`,
  `MapPage-DMBLoveP.js`.
- `/map` at 390×844 after three zoom steps: 2,028 border paths, country label «ایران», two clusters and two
  markers, three 44×44 controls that all receive the hit at their centre.

### Preserved after release

- Branches kept: `integration/final-release`, `fix/session-3a-review-findings`, `fix/historical-map-usability`,
  `feature/complete-international-borders`, `fix/map-mobile-control-hit-testing`, and all older branches.
- Worktrees kept: `../mahdi-3c1`, `../mahdi-3d`, `../mahdi-integration`, plus the original directory.

## Session 3D.1 — Qom location and event-to-lesson links (2026-12-12)

### Git

- Start: `126ce11295f681567cb3fb3f54c31690d152d2c2` on `origin/main`, confirmed with `git cat-file -t` and
  `git merge-base --is-ancestor`. The remote had not advanced.
- Worktree `../mahdi-qom-fix`, branch `fix/qom-event-location-and-lesson-links`. The original directory and
  the other worktrees were not changed.
- `npm ci` cannot run in this repository (no `package-lock.json`); the worktree was installed with
  `bun install --frozen-lockfile`.

### Issue A — `askari-surveillance` locations

Source: `iranica-askari`, Heinz Halm, *Encyclopaedia Iranica*, Vol. II, Fasc. 7, p. 769,
https://www.iranicaonline.org/articles/askari-abu-mohammad-hasan-b (section: the imamate and the Ghulat
groups). The page was opened and read; the event's own `sourceIds` cite only this entry.

| Location | Source sentence (exact) | Decision |
|---|---|---|
| سامرا | «He died on 8 Rabīʿ I 260/January 1, 874 in Sāmarrā» | Kept: the imamate was lived and ended there. |
| کوفه | «the Namīrīya, the adherents of Moḥammad b. Noṣayr Namīrī … in Kūfa» | Removed: the Namīrīya is a background group, not a central participant. |
| قم | «the Ḥasakīya, the supporters and disciples of ʿAlī b. Ḥasaka, in Qom» | Removed: same reason; the event did not take place in Qom. |

- The event is the Abbasid surveillance of the eleventh imam, so the only place it happened is Samarra.
  Kufa, Basra and Qom are named only as places where Ghulat groups were active. Basra and Madāʾen never
  appeared in `relatedLocations`.
- Final `relatedLocations`: `["samarra"]`. The contextual sentence stays in `description`
  («در همین سالها گروههایی از غالیان … در کوفه، بصره و قم فعال بودند»), so no information was lost.
- Side effect on the site: the Qom place filter no longer lists this event; the map count for Qom drops by
  one event. Coordinates, map geometry and the place records are untouched.
- `relatedPeople` (`hasan-al-askari`) is unchanged: he is the central participant.

### Issue B — event-to-lesson links

Lesson 2 `early-shia-communities` was read in full, as were all nine C2 lessons and the other C1 lessons.

| Event | Lesson 2 evidence (≤15 words) | Alternative lesson | Decision |
|---|---|---|---|
| `kulayni-kafi` | «حدود ۸۰ درصد روایات الکافی کلینی از عالمان قم نقل شده است» | none (lesson 4 does not discuss hadith collections) | Existing link kept; it is the same link Session 3A added and documented. |
| `ibn-ruh-qom` | Not covered | C2 lesson 1 «دو غیبت و یک پرسش» explains mediation and its end in 941, but not this correspondence | No link |
| `saduq-kamal` | Not covered | none; no lesson names Sheykh Saduq, Kamāl al-Dīn or the travel to Nishapur | No link |
| `saduq-birth` | Not covered | none; no lesson names his birth or his father | No link |

- No lesson names Ḥosayn b. Ruh, Sheykh Saduq, Ebn Bābawayh, Kamāl al-Dīn or Nīshāpūr in this context.
  A link for those three events would rest only on the shared city or period, which the brief forbids.
- `askari-surveillance` stays unlinked (Session 3A.1 removal, no new evidence).
- Total lesson references stay at 19; nothing was added or removed.
- Lesson 2 was not modified. Word count by one method (JSON text, punctuation stripped, whitespace split):
  **1,437 before and 1,437 after**; under the 1,800 cap. No lesson text was added, so no new source was
  needed.

### Files changed

- `src/data/events.json` — `relatedLocations` of `askari-surveillance` only.
- `src/utils/content.test.ts`, `src/utils/filterEvents.test.ts`, `src/utils/courseLinks.test.ts` — focused tests.
- `docs/progress.md` — this report.

### Checks

- `npm run check`: typecheck, ESLint, tests, data validation and build.
- `scripts/timeline-check.mjs`, `scripts/iran-shia-check.mjs`, `scripts/mahdism-iran-check.mjs`,
  `scripts/browser-check.mjs` and `scripts/map-check.mjs` re-run against the built site.

## Session 3E — visual content audit and contextual images (2026-12-13)

### What the audit found

Counts were recomputed from the data files on `origin/main` (`d1ad132`), not copied from older notes.

| Area | Before | After |
| --- | --- | --- |
| Timeline events with an image | 24 / 58 | 30 / 58 |
| Articles with a hero image | 7 / 19 | 8 / 19 |
| Lessons with a section figure | 0 / 19 | 8 / 19 |
| Image manifest entries | 42 | 56 |
| Local image files | 42 | 56 |

People biographies (21), facts (30) and glossary terms (70) carry no images before or after.

### Decisions

| Page / content | Current visual | Gap | Decision | Reason |
| --- | --- | --- | --- | --- |
| Home | Hero, feature cards, image archive block | none | already illustrated | The archive grid already shows six photographs. |
| Timeline cards | Thumbnail only when the event has one | 28 events had none | add image to the 6 events with a real subject | Only events with a documented place or object got one. |
| Event pages | `EventFigure` under the summary | same 6 events | add image | See the list below. |
| C1 lessons | None | 10 lessons, no figures | section figure in 4 lessons | One photograph per lesson, placed in the section it explains. |
| C2 lessons | None | 9 lessons, no figures | section figure in 4 lessons | Same rule. |
| Articles | Hero photo on 7 of 19 | Conceptual articles | 1 added, 11 left without | A portrait or scene would be invented; text only is honest. |
| People (21) | None | No authentic portraits | no image needed | A modern drawing of an Imam or a scholar is decoration, not evidence. |
| Facts (30) | None | Short statements | no image needed | No fact is about one object or building. |
| Glossary (70) | None | Terms, not things | no image needed | Only «سرداب» could use a photo, and the file found is already used on the occultation event. |
| About / image archive | Six featured photos + count | none | already illustrated | The grid and the manifest count update by themselves. |
| Map | Historical map with markers | none | no image needed | Out of scope in this session. |

### Images added (all licences read on the Commons file page)

Samarra, Ernst Herzfeld excavation photographs, 1911–1913, public domain:

| File | Placed on |
| --- | --- |
| `samarra-shrine-domes-1913.webp` | event `askari-surveillance` |
| `samarra-ghaibat-view-1913.webp` | event `major-occultation-begins` |
| `samarra-domes-east-1913.webp` | event `mutawakkil-samarra` |
| `samarra-ghaibat-dome-1913.webp` | event `samarri-final-letter` |
| `samarra-hadi-askari-shrine-1913.webp` | article `succession-crisis-article` |

Other files:

| File | Creator | Licence | Placed on |
| --- | --- | --- | --- |
| `kufa-mosque-2016.webp` | David Stanley | CC BY 2.0 | event `mukhtar-revolt` (modern photo) |
| `ibn-babawayh-cemetery.webp` | GTVM92 | CC BY-SA 4.0 | event `saduq-kamal` (modern photo) |
| `tehran-parliament-1906.webp` | unknown | public domain | C1 `qajar-constitutional`, section 3 |
| `shah-ismail-chehel-sotoun.webp` | ca. 1647 artist | public domain | C1 `safavid-establishment`, section 2 |
| `fatima-masumeh-shrine.webp` | Amir Pashaei | CC BY-SA 4.0 | C1 `early-shia-communities`, section 1 (modern photo) |
| `arg-karim-khan.webp` | Mostafameraji | CC BY-SA 4.0 | C1 `afsharid-zand`, section 4 (modern photo) |
| `ahmad-al-ahsai-drawing.webp` | unknown | public domain | C2 `qajar-shaykhism`, section 2 (19th-century drawing) |
| `ardabil-sheikh-safi-shrine.webp` | MAF70 | CC BY-SA 4.0 | C2 `safavid-origins-and-mahdist-claims`, section 1 (modern photo) |
| `house-of-the-bab-2008.webp` | NicholasJB | CC BY-SA 3.0 | C2 `from-shaykhism-to-babism`, section 3 (modern photo) |

Reused: `buyid-coin-muayyad` on C1 `buyid-period`, section 4. No other existing image was repeated.

### Data model and rendering

- `src/types/course.ts`: `CourseSection` gains an optional `imageId`.
- `src/components/CourseViews.tsx` (C2) and `src/pages/IranShiaLessonPage.tsx` (C1) render that image with
  the existing `ContextFigure` under the section paragraphs.
- `src/utils/dataValidation.ts` rejects an unknown lesson `imageId`, the same way it already checks articles.
- `ContextFigure` and `EventFigure`: the caption span got `min-w-0`, so a long Persian caption wraps instead
  of running past the card edge.
- `scripts/iran-shia-check.mjs`: the «no stray Latin words» check now ignores `figcaption`, because the photo
  credit is Latin by design. The prose scan itself is unchanged.

### Budget and bundle

- 14 new files, 1,961 KB in total (largest 189 KB); each is WebP, 1600 px at most. No existing file changed.
- Main bundle `index-*.js`: 765.2 kB before, 779.8 kB after; gzip 198.8 kB → 201.5 kB. The growth is the new
  manifest records and event captions, which ship in the data chunk; no component was added to the entry.

### Checks

- `npm run check`: pass (146 tests, 14 files, 2 known date warnings).
- `scripts/browser-check.mjs` 49/49, `scripts/timeline-check.mjs` 30/30, `scripts/iran-shia-check.mjs` 125/125,
  `scripts/mahdism-iran-check.mjs` 151/151.
- Manual view at 1280×900 and 390×844: event, C1 lesson, C2 lesson, article and the About archive; no broken
  image, no horizontal overflow, captions and credits visible.

### Gaps left for a later session

- C2 `ilkhanid-timurid-movements`: the Jami' al-Tawarikh miniature could not be downloaded (the file page
  returned 404); no other licensed image was verified for that lesson.
- No authentic image was found for the tawqi' collections, the wikala network, the Samarra succession crisis
  (event), or the four deputies as people, so those stay text-only.
- 21 person biographies have no image, by decision.

## Session 3F — premium glass material (2026-12-13)

Branch `feature/subtle-glass-refinement`, started from `6d43760` (`origin/main`, image work included).

### Three tiers

| Tier | Selector | Blur | Used by |
| --- | --- | --- | --- |
| 1 floating | `header.glass`, `.glass[class~='sticky']`, `.glass[class~='fixed']` | 18 px dark / 16 px light, saturate 150 % / 135 % | sticky navbar (and any future sticky bar) |
| 2 surface | `.glass` | none | event, article, fact, term, person and course cards; page headers; hero panels; filters; image frames and captions; map container |
| 3 reading | `.glass:has(.article-prose)`, `.glass:has(article[id^='source-'])` | none, near-opaque | source lists and any panel that would hold prose |

The mobile menu panel and the map controls keep their small Tailwind blur classes (tier 1 by nature);
the menu went from `backdrop-blur-xl` (24 px) to `backdrop-blur-md` (12 px).

### Variables (dark → light)

| Token | Before | After |
| --- | --- | --- |
| `--glass` (tier 2 fill) | one gradient, alpha 0.72 mid | renamed `--glass-surface`, alpha 0.76 mid |
| `--glass-float` | absent | new tier 1 fill, alpha 0.56 mid (dark) / 0.86 (light) |
| `--glass-quiet` | absent | new tier 3 fill, ~0.95 opaque |
| `--glass-border` | `rgb(198 228 206 / 0.15)` / `rgb(44 92 60 / 0.2)` | `0.12` / `0.18` |
| `--glass-border-bottom` | absent | new, `rgb(0 0 0 / 0.32)` / `rgb(44 92 60 / 0.15)` |
| `--glass-sheen` | absent | new top sheen, `rgb(255 255 255 / 0.05)` / `0.55` |
| `--glass-edge-light` | inset highlight 0.06 / 0.95 | 0.12 / 0.95 |
| `--glass-edge-shade` | absent | new bottom inner shade |
| `--glass-shadow` | 2 layers, `0 30px 70px -40px` | 4 layers, adds tinted close shadow |
| `--glass-shadow-float` | absent | new deeper shadow for tier 1 |
| blur | hard-coded `16px` on every `.glass` | `--glass-blur-float` 18 px / 16 px, tier 1 only |
| saturate | 140 % on every `.glass` | `--glass-saturate` 150 % / 135 %, tier 1 only |

### Selectors and guards

- `@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` wraps the only
  backdrop-filter rule, and both properties are set.
- `@supports not (...)` keeps the solid `--surface-solid` fallback.
- `@media (prefers-reduced-transparency: reduce)` makes every tier solid and drops the blur.
- `@media (prefers-contrast: more)` uses solid fills, `--line-strong` borders and a gold top edge.
- `@media (forced-colors: active)` uses `Canvas`/`CanvasText` and no blur.
- `@media (prefers-reduced-motion: reduce)` was already in the file and is unchanged; no motion was added.
- `figure.glass figcaption` gets a hairline top inner line so the caption reads as a separate strip.

### Measurements

| Metric | Before | After |
| --- | --- | --- |
| CSS size | 57,741 B (gzip 11,243) | 62,207 B (gzip 11,941) |
| backdrop-filter elements, timeline | 69 | 1 |
| …, homepage | 28 | 1 |
| …, event page | 12 | 1 |
| …, article | 25 | 2 |
| …, lesson | 19 | 2 |
| …, About | 8 | 1 |
| …, map | 24 | 9 (5 visible: navbar, 3 zoom buttons, scale pill; 4 are 0×0 tooltips) |
| max blur anywhere | 16 px | 18 px |
| layout boxes (7 pages × 2 viewports × 2 themes) | baseline | identical, overflow 0 |
| map controls after 3 zoom steps (`elementFromPoint`) | all hit | all hit |
| contrast, dark card | ink2 12.49, subtle 5.60, gold 8.36 | ink2 10.99, subtle 4.93, gold 7.35 |
| contrast, light card | ink2 13.74, subtle 4.77, gold 4.98 | ink2 13.86, subtle 4.81, gold 5.02 |
| 4× CPU scroll, timeline p95 / frames > 50 ms | 63 ms / 9 | 52 ms / 4 |
| 4× CPU scroll, homepage p95 / frames > 50 ms | 74 ms / 4 | 35 ms / 0 |

All measured ratios stay above 4.5:1; the lowest is the dark `--subtle` caption at 4.93:1 and the light
`--subtle` at 4.81:1. The tinted shadows keep the emerald hue instead of pure black.

### Checks

- `npm run check` pass (146 tests); `browser-check` 49/49, `timeline-check` 30/30, `map-check` 70/70,
  `iran-shia-check` 125/125, `mahdism-iran-check` 151/151.
- Screenshots at 1280×900 and 390×844, dark and light, for home, timeline, event, article, lesson,
  map and About were compared with the baseline build; mean pixel difference is 0.8–4.4 per channel,
  so the change stays a refinement.
- Not covered: Safari and Firefox rendering, real-device scroll feel, and `prefers-contrast` on a
  system that actually sets it.
