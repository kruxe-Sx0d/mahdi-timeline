# Mahdi Timeline | گاه‌شمار مهدویت

An educational Persian (RTL) archive of the history of Mahdism in Twelver Shi'ism: a learning path for
beginners, a searchable glossary, short historical facts, detailed scholarly articles, biographies, and
an interactive timeline from early Islamic messianic movements to the Minor Occultation, the four
deputies and the formation of Imami theology.

## Features

- **Learning hub** (`/learn`): 18 articles in three levels with a seven-step reading path, reading-time
  estimates and links between articles, events, people and terms.
- **Interactive timeline** (`/timeline`): 47 events sorted by `dates.sortYear`, grouped by period, with
  search and filters (period, category, date reliability, historical confidence) synced to the URL.
- **Event pages** (`/timeline/:id`): dual-calendar dates with source alternatives, context, significance,
  recorded disagreements, related people, places, articles and sources.
- **Glossary** (`/glossary`): 27 theological and historical terms with searchable definitions and
  historical context.
- **Historical facts** (`/facts`): 16 short, sourced answers to common questions, filterable by period.
- **Sources** (`/sources`): bibliography grouped into primary, classical, academic and encyclopedia
  works, with links to the events that cite each source.
- Persian RTL interface with self-hosted Vazirmatn and Inter, a warm-green glassmorphism design and
  light/dark themes.
- Local JSON datasets and a validation command that fails on duplicate IDs, broken references or
  malformed dates and URLs.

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

## Deployment (Cloudflare Workers Static Assets)

The repository ships a static-only `wrangler.jsonc` (`name: mahdi`, assets from `./dist`,
`not_found_handling: single-page-application`, no Worker script and no bindings).

```sh
npx wrangler login
npm run deploy          # build + wrangler deploy
npm run preview:worker  # local Worker preview of the built assets
```

The intended address is `https://mahdi.timeline.workers.dev`: the Worker name is `mahdi`, so the
account's `workers.dev` subdomain must be `timeline`. That subdomain is an account-level setting and
must be confirmed in the Cloudflare dashboard.

For Workers Builds, connect the GitHub repository with build command `npm run build` and deploy
command `npx wrangler deploy`.

## Historical sources and limitations

Research is based on fetched reference works, above all Encyclopaedia Iranica entries (Halm on
al-Askari, Klemm on the deputies, Arjomand on *ḡayba*, Amir-Moezzi on the Twelver concept of the Mahdi,
Kennedy on Baghdad) and the classical Imami corpus they cite (al-Kulayni, al-Nu'mani, Ibn Babawayh,
al-Mufid, al-Tusi, al-Majlisi, al-Nawbakhti, al-Qummi).

- Persian texts are original summaries, not translations or reproductions.
- Conflicting reports — the birth year of the twelfth Imam, the day of al-Askari's death, the
  historiography of the four deputies — are recorded as alternatives with attribution.
- The bibliographic data of classical works and academic monographs comes from the reference
  bibliographies; their Arabic or English texts were not collated, and the sources page says so plainly.
- The archive is deliberately selective: it covers developments relevant to the history of Mahdism, not
  Islamic history in general. Safavid and contemporary history are out of scope except for one later
  scholarly milestone.

See `docs/research.md` for the checked source record and `docs/progress.md` for the project log.
