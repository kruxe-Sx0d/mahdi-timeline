# Mahdi Timeline — progress

Updated: 2026-12-08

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
