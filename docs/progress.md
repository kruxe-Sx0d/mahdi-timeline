# Mahdi Timeline — progress

Updated: 2026-12-09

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
