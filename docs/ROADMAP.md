# Roadmap

Status as of 23 Dec 2026. `[x]` done, `[~]` built but waiting on an input, `[-]` deferred.

## Sprint 1 (27 Nov)

- [x] **US-01 Hero**: name, headline, subhead, intro, badge, CTAs and 4 stats, all from `data/profile.json`.
- [x] **US-02 Sticky nav**: nav labels match section headings (Updates, Projects, Services, About, Contact); anchors checked at desktop and 375 px.
- [x] **US-03 JSON data**: `data/*.json`; `scripts/check.mjs` validates them before every build.
- [x] **US-08 Project cards**: P01 shipped, P02 in progress (start and target dates); repos with a card are not listed twice.
- [x] **US-10 Services**: 4 service cards from `profile.services`.
- [~] **US-15 Certs with verify links**: renders a "Verify" link when `verifyUrl` is set. Waiting on correct URLs: the two Microsoft certs share one transcript URL; AWS, Anthropic and the 2021 Microsoft certs have none.

## Sprint 2 (28–29 Nov)

- [x] **US-04 Updates feed**: latest 6 updates as cards, the rest in a "See all" toggle.
- [x] **US-05 Add update via Claude**: `npm run add-update` validates and rebuilds (Windows path bug fixed 26 Nov).
- [x] **US-06 RSS feed.xml**: latest 20 updates, linked in `<head>` and the Updates section.
- [x] **US-07 Nightly GitHub Action -> data/github.json**: syncs repos, validates, rebuilds and commits nightly.

## Sprint 3 (30 Nov – 2 Dec)

- [x] **US-09 Resume lines**: `resumeLine` on every project in the agreed format (checked by `check.mjs`); unlisted `resume-lines.html` with copy buttons.
- [~] **US-11 Readiness check link**: hero button links to the GitHub repo. Waiting on the live URL of P01.
- [~] **US-12 Booking link**: every "Book a call" uses `bookingUrl` in a new tab, with email as the fallback. Waiting on the Google Calendar appointment link.
- [x] **US-13 Trainer profile PDF**: `trainer-profile.html` prints to one A4 page; `trainer-profile.pdf` saved (5 Dec) and linked from Services.

## Sprint 4 (3–4 Dec)

- [~] **US-16 Analytics**: GoatCounter loader built (no cookies, no banner, skips localhost and private networks). Waiting on the GoatCounter code.
- [x] **US-17 Open Graph + sitemap**: title, description, canonical, Open Graph and Twitter tags on every page; `og-image.png` (1200x630) exported by `npm run og-image`; `sitemap.xml` and `robots.txt`. Test with LinkedIn Post Inspector after deploy.
- [~] **US-18 /how-this-site-works page**: problem, goal, architecture diagram, prompts (`docs/SPRINT-PROMPTS.md`) and what a team can copy. Waiting on the before/after numbers; the "Time saved" section is hidden until they are in `data/case-study.json`.
- [-] **US-14 Embeds**: deferred.

## Sprint 5 (7–8 Dec): Learn hub (Skill Switch)

- [ ] **US-19 Publish**: Skill Switch live at `/skill-switch/` (own repo `ParthShuklaa/skill-switch`, Pages main/root). Waiting on the repo push.
- [~] **US-20 Learn section**: Learn nav item and 5 skill cards deep-linking to `#ai-literacy`, `#agentic-ai`, `#data-analytics`, `#cybersecurity`, `#creative-resilience`, plus "Find my starting line" (`#navigator`). Data in `profile.learn`; hidden until `learn.live` is `true`. Set it after US-19.
- [ ] **US-21 Updates feed**: launch entry via `npm run add-update` once US-19 is live.
- [~] **US-22 Brand + sharing**: `/skill-switch/` added to `sitemap.xml` when `learn.live` is `true`. Matching colours, back-link and OG image belong in the Skill Switch repo.
- [x] **US-25 Learn Python by Building**: card in the Learn section, feed + RSS entry, in the nightly GitHub sync include list.
- [x] **US-26 AI Portfolio Projects**: card in the Learn section, feed + RSS entry, in the nightly GitHub sync include list. The Learn section and nav item now show with these two cards; the Skill Switch cards join when `learn.live` is `true`.
- [-] **US-23 Hindi toggle**, **US-24 live AI tutor**: later.

## Sprint 6 (23–26 Dec): Safe to share

- [ ] **US-27 Client privacy**: no public repo carries a client's name. Waiting on Parth (repo settings).
- [~] **US-28 Finished case study**: labelled completed and in the sitemap. Waiting on the pilot results.
- [ ] **US-29 Booking and analytics**: closes US-12 and US-16. Waiting on the booking link and GoatCounter code.
- [x] **US-30 Vercel copy**: case studies, learn pages and the Sprint 7 pages are copied to the Vercel build.

## Sprint 7 (30 Dec – 1 Jan): Skilling Playbook

- [~] **US-31 Playbook page**: `/playbook/` built from `data/playbook.json`. Off until `playbook.live` is `true`. Items with `"draft": true` never show.
- [~] **US-32 Checklist**: `/checklist.html` prints to one A4 page. When live, save it as `skilling-checklist.pdf` in the repo root and every checklist link switches to the PDF. Clicks are counted once US-29 is done.
- [~] **US-33 Home page entry**: when live, the second hero button becomes "Skilling checklist" and Playbook replaces Updates in the menu.

Preview without publishing: `npm run build -- --preview`. Run `npm run build` again before committing.

## Sprint 8 (6–8 Jan): Work

- [ ] **US-34 Work section**: Past, Now and Next replace Projects.
- [ ] **US-35 Case study template**: new case studies come from one data entry.

## Sprint 9 (20–22 Jan): Shelf and quotes

- [ ] **US-36 Shelf page**: books and films.
- [ ] **US-37 Quotes**: by role, with written permission.
- [ ] **US-38 Easy updates**: one command to add a book, film, project or playbook point.
