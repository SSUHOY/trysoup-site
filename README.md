# Project catalog (React + TypeScript + Vite)

A static, single-page catalog site that renders its content from `./site.json`
at runtime. No server-side rendering, no rewrites, no external requests.

## Commands

- `npm install`
- `npm run dev` — start the dev server
- `npm run build` — type-check (`tsc -b`) and build to `dist/`
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint

## Data

- Every company/project field comes from `public/site.json`, fetched at runtime
  with `fetch("./site.json")` (relative path — works next to `index.html`).
- Swap `public/site.json` for another data set (1–40 projects); no code changes
  are required.
- `fixtures/site.stress.json` is a stress data set used for manual checks:
  missing/null/empty fields, XSS payloads, long unbroken words, i18n and RTL
  text, a broken image, an unknown status and an orphan/cyclic hierarchy.

## Routing

- Hash routing only: `#/` (home) and `#/projects/<id>` (project page).
- No History API and no server rewrites are used.

## Build & hosting

- `vite.config.ts` sets `base: "./"`.
- `dist/` can be served by any static file server with `index.html` at the root,
  for example `python3 -m http.server` from inside `dist/`.
- `scripts/inline-dist.mjs` (run by `npm run build`) inlines the built JS and CSS
  into `dist/index.html`, so the whole build is a single self-contained page.
- The page always loads its content at runtime with `fetch("./site.json")` (a
  relative path next to `index.html`), so swapping `site.json` next to the built
  page updates the site with no rebuild. To try it, serve the folder with a plain
  static server (`cd dist && python3 -m http.server`) and replace `dist/site.json`.

## Safety & robustness

- All text from the data set is rendered as plain text (never as HTML).
- Links accept only `http:`, `https:` and `mailto:`; anything else (e.g.
  `javascript:`, `data:`, protocol-relative or invalid URLs) is rendered as
  non-clickable text.
- Long words and URLs wrap (`overflow-wrap: anywhere`), and the layout does not
  scroll horizontally from `360px` up.
- Broken images hide themselves cleanly via an `onError` handler.
- Light/dark theme follows `prefers-color-scheme` and has a manual toggle;
  animations are disabled under `prefers-reduced-motion`.

## Submission notes

**Designed for:** someone who is not an ML engineer. The first screen names the
company and its one-line promise, then explains it in short paragraphs; the
project grid gives every project a plain-language summary and an honest status,
so a visitor can tell what is usable today at a glance.

**Main decisions**

- Content-first, nothing hardcoded: every company/project field is loaded from
  `./site.json` and rendered as plain text; the code only holds generic
  interface words.
- Hash routing only (`#/`, `#/projects/<id>`), so the build works on any static
  host without rewrites.
- Safety by construction: one normalizer turns untrusted JSON into safe shapes
  (no `null`/`undefined`, no empty boxes) and one sanitizer reduces links to
  `http`/`https`/`mailto`; anything else becomes non-clickable text. No
  `innerHTML` anywhere.
- Robustness for awkward data: long unbroken words wrap
  (`overflow-wrap: anywhere`), `dir="auto"` for RTL, broken images hide via
  `onError`, unknown statuses are shown as given, orphan/cyclic `parent` links
  are dropped.
- Accessibility and motion: visible `:focus-visible`, a skip link, a
  keyboard-complete UI, a system-following theme with a switch, and animations
  disabled under `prefers-reduced-motion`.

**What I would change next:** a richer status vocabulary (an icon per status),
sticky in-page navigation on long project pages, and a build-time pre-render of
the first screen for an even faster paint.

**AI tools:** used an AI assistant for project scaffolding, the
normalizer/sanitizer edge cases and this README; all product content comes only
from `site.json`.

