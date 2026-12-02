# trysoup.dev — project catalog

A static site that presents the company and all of its projects from
`./site.json`, loaded at runtime. Built with React + TypeScript + Vite.

<!-- Optional: add a live copy link here (GitHub Pages, Vercel, Netlify). -->

## Build

```bash
npm install && npm run build
```

`npm run build` writes `dist/` with `index.html` at its root; `dist.zip` is the
contents of that folder (no parent folder). Serve it with any static server, for
example `cd dist && python3 -m http.server`. Replacing `dist/site.json` shows a
different data set with no rebuild. `npm run dev` runs the dev server.

## Submission notes

**Designed for:** a visitor who is not an ML engineer. The first screen states the
company and its one-line promise in plain words and explains it in short
paragraphs; every project card gives a plain-language summary and an honest
status, so a reader can tell in seconds what each project does, who it is for and
what can be used today.

**Main decisions**

- Content-first, nothing hardcoded: every company/project field is read from
  `./site.json` at runtime and shown as plain text; the code holds only generic
  interface words.
- One normalizer turns untrusted JSON into a single safe shape (no
  `null`/`undefined`, no empty blocks) and one sanitizer reduces every link to
  `http`/`https`/`mailto`; HTML, `javascript:` and invalid URLs become
  non-clickable text. No `innerHTML` anywhere.
- Hash routing only (`#/`, `#/projects/<id>`), so the same folder works on any
  static host without rewrites.
- The whole app is inlined into one `index.html` (~258 KB), so the first load
  makes no external requests and stays far under the size limit.
- Calm under stress: long unbroken words wrap (`overflow-wrap: anywhere`),
  `dir="auto"` handles RTL, broken images hide via `onError`, unknown statuses
  show as given, orphan/cyclic `parent` links are dropped, the theme follows the
  system with a switch, and animations stop under `prefers-reduced-motion`.

**What I would change next:** a richer status vocabulary (an icon per status),
sticky in-page navigation on long project pages, and real screenshots in this
README.

**AI tools:** used an assistant for scaffolding, the normalizer/sanitizer edge
cases and the wording here; all product content comes only from `site.json`.

