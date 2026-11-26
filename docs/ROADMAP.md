# Roadmap

Status as of 26 Nov 2026. `[x]` done, `[~]` partly done, `[ ]` not started.

## Sprint 1 (27 Nov)

- [x] **US-01 Hero**: name, headline, subhead, intro, badge, CTAs and 4 stats, all from `data/profile.json`.
- [x] **US-02 Sticky nav**: `position:sticky` nav with section links; on mobile the logo and button hide and links scroll sideways.
- [x] **US-03 JSON data**: `data/profile.json`, `projects.json`, `updates.json`, `github.json`; `scripts/check.mjs` validates them before every build.
- [x] **US-08 Project cards**: number, ship date, problem, summary, stack tags and repo/demo links from `data/projects.json`.
- [x] **US-10 Services**: 4 service cards with tags from `profile.services`.
- [~] **US-15 Certs with verify links**: cards render a "Verify" link when `verifyUrl` is set. Only 2 of 6 certs have one, and both point to the same Microsoft Learn transcript. Missing: AWS AI Practitioner, Anthropic courses.

## Sprint 2 (28–29 Nov)

- [x] **US-04 Updates feed**: latest 6 updates as cards, the rest in a "See all" toggle, from `data/updates.json`.
- [x] **US-05 Add update via Claude**: `npm run add-update` validates and rebuilds; `CLAUDE.md` documents it for Claude.
- [x] **US-06 RSS feed.xml**: built from the latest 20 updates and linked in `<head>` and the Updates section.
- [x] **US-07 Nightly GitHub Action -> data/github.json**: `.github/workflows/site.yml` runs nightly (20:17 UTC) and on data/script pushes, syncs repos, validates, rebuilds and commits. `site-bot` commits on 25 and 26 Nov show it working.

## Sprint 3 (30 Nov – 2 Dec)

- [~] **US-09 Resume lines**: every project has a `resumeLine` and `npm run resume-lines` prints them. Nothing shows them on the site yet, if that is in scope.
- [x] **US-11 Readiness check link**: hero CTA "AI readiness check" links to `profile.readinessCheckUrl` (the GitHub repo; no live demo URL yet).
- [~] **US-12 Booking link**: "Book a call" buttons exist, but `bookingUrl` is a `mailto:` link, not a booking page.
- [ ] **US-13 Trainer profile PDF**: `profile.trainerProfileUrl` exists but is empty, and nothing renders it.

## Sprint 4 (3–4 Dec)

- [ ] **US-16 Analytics**: no analytics script.
- [~] **US-17 Open Graph + sitemap**: OG and Twitter title/description/url tags and `sitemap.xml` exist. Missing: `og:image`, and `robots.txt` pointing to the sitemap.
- [ ] **US-18 /how-this-site-works page**: not started. `sitemap.xml` only lists `/`.
- [ ] **US-14 Embeds**: only if time is left.
