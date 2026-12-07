# Mahdi Timeline | گاه‌شمار مهدویت

An interactive Persian (RTL) historical timeline of the development of Mahdism in Twelver Shi'ism, from
early Islamic messianic movements to the Minor Occultation, the four deputies, and the formation of
Imami theology. Every event, person and place is linked to a source record; verified and unverified
material is kept visibly distinct.

## Features

- Vertical timeline with period grouping, search and filters (period, category, date reliability,
  historical confidence), all reflected in the URL.
- Stable, directly linkable event pages at `/timeline/:id`.
- Per-event detail: dual-calendar dates with alternatives, historical context, significance, points of
  disagreement, related people and places, and the sources attached to that event.
- Sources page grouped into primary, classical, academic and encyclopedia works, with verified /
  needs-verification badges and links to the events that cite each source.
- Persian RTL interface with self-hosted Vazirmatn and Inter, plus a light/dark theme toggle.
- Local JSON datasets and a validation command that fails on duplicate IDs, broken references or
  malformed dates and URLs.
- Static build only: no backend, database or runtime services.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Vitest, ESLint, Wrangler (static assets).

## Local development

The repository ships a Bun lockfile; `npm install` works too.

```sh
bun install          # or: npm install
npm run dev          # http://127.0.0.1:5351
npm run validate:data
npm test
npm run typecheck
npm run lint
npm run build
npm run check        # typecheck + lint + tests + data validation + build
```

## Deployment (Cloudflare Workers Static Assets)

The repository ships a static-only `wrangler.jsonc` (`name: mahdi`, assets from `./dist`,
`not_found_handling: single-page-application`, no Worker script and no bindings).

```sh
npx wrangler login
npm run deploy        # build + wrangler deploy
npm run preview:worker  # local Worker preview of the built assets
```

The intended address is `https://mahdi.timeline.workers.dev`: the Worker name is `mahdi`, so the
account's `workers.dev` subdomain must be `timeline`. That subdomain is an account-level setting and
must be confirmed in the Cloudflare dashboard.

For Workers Builds, connect the GitHub repository with build command `npm run build` and deploy
command `npx wrangler deploy`.

## Historical sources and limitations

Research was based on fetched reference works, above all Encyclopaedia Iranica entries (Halm on
al-Askari, Klemm on the deputies, Arjomand on *ḡayba*, Amir-Moezzi on the Twelver concept of the Mahdi)
and their bibliographies, together with the classical Imami corpus they cite (al-Kulayni, al-Nu'mani,
Ibn Babawayh, al-Mufid, al-Tusi, al-Majlisi, al-Nawbakhti, al-Qummi).

- Encyclopaedia entries whose pages were read are marked `verified`; primary and academic works whose
  bibliographic data came from those bibliographies, but whose texts were not collated, are marked
  `needs_verification` and display a badge in the interface.
- Persian event texts are original summaries, not translations or reproductions.
- Conflicting reports (for example the birth year of the twelfth Imam, or the day of al-Askari's
  death) are recorded as alternatives with attribution rather than resolved by assertion.
- The archive is deliberately selective: it covers developments relevant to the history of Mahdism, not
  Islamic history in general. Safavid and contemporary history are out of scope except for one
  later scholarly milestone.

See `docs/research.md` for the checked source record and `docs/progress.md` for the project log.
