# CLAUDE.md

Parth Shukla's personal site and single point of contact, served by GitHub Pages from `main`.

## Content and build

- Content lives in `data/*.json`. `scripts/build.mjs` renders it into `index.html`, `trainer-profile.html`, `resume-lines.html`, `how-this-site-works.html`, `feed.xml`, `sitemap.xml` and `robots.txt`. Prefer editing JSON over HTML; never hand-edit generated files.
- `og-image.png` is exported from `scripts/og-image.html` with `npm run og-image` (needs Chrome or Edge). Re-run it when the name, headline, first stat or first certification changes.
- `trainer-profile.pdf` is saved by hand from `trainer-profile.html` (Ctrl+P, A4, Save as PDF). Re-save it when profile data changes.
- New sprint prompts go into `docs/SPRINT-PROMPTS.md`, word for word.
- Layout or styling changes go in `scripts/build.mjs`, not in `index.html`.
- After any data change run `npm run build` (validates data, then builds) and commit the generated files with the data.
- To add an update: `npm run add-update -- --platform <linkedin|github|x|instagram|certification|blog|talk> --url <url> --title <title> --summary <one line>`.
- `data/github.json` is written by the nightly GitHub Action (`.github/workflows/site.yml`). Do not edit it by hand.
- No build tooling beyond Node 22 built-ins; no npm dependencies.

## Hard rules

- Static site only: no backend, no secrets or API keys in the repo, no paid services.
- Every page must work at 375 px width and load fast on mobile.
- No client company names or client data unless already public on the site.
- Keep wording plain and specific; no hype.

## Working with Parth

- Parth is on Windows 11 with PowerShell. Give PowerShell commands.
- Before any commit: show the diff and a local preview command, then wait for Parth's OK.
- Local preview (PowerShell): `npm run build; python -m http.server 8000`, then open http://localhost:8000
- Commit messages: conventional commits (`feat:`, `fix:`, `docs:`, `chore:`).
- Roadmap and story status: `docs/ROADMAP.md`.
