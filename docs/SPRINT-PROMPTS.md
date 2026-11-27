# Sprint prompts

The exact prompts used to build and run this site with Claude Code, in order. Each one was pasted into a Claude Code session opened in the repo root. Claude follows the rules in [`CLAUDE.md`](../CLAUDE.md) for every prompt: it shows the diff and a preview command, and commits only after approval.

Values in `<angle brackets>` were filled in later in the same session.

> The prompt for the first Sprint 1 build (commit `82354af`, 25 Nov 2026) was not saved. The prompts below start from the project setup on 26 Nov 2026.

---

## 0. Project setup (26 Nov 2026)

```text
You're helping me finish my personal website, parthshuklaa.github.io (GitHub Pages, static site). Before changing anything:

1. Explore the repo and tell me: file structure, how index.html renders content, which data/*.json files exist and their fields, and whether there's any build step or GitHub Action already.
2. Create CLAUDE.md at the repo root with these project rules:
   - Content lives in data/*.json; index.html only renders it. Prefer editing JSON over HTML.
   - Static site only: no backend, no secrets or API keys in the repo, no paid services.
   - Every page must work at 375 px width and load fast on mobile.
   - No client company names or client data unless already public on the site.
   - I'm on Windows 11 with PowerShell; give PowerShell commands.
   - Before any commit: show me the diff and a local preview command, then wait for my OK.
   - Commit messages: conventional commits (feat/fix/docs/chore).
3. Create docs/ROADMAP.md with this checklist and mark what the current site already does:
   Sprint 1 (27 Nov): US-01 hero, US-02 sticky nav, US-03 JSON data, US-08 project cards, US-10 services, US-15 certs with verify links
   Sprint 2 (28–29 Nov): US-04 updates feed, US-05 add update via Claude, US-06 RSS feed.xml, US-07 nightly GitHub Action -> data/github.json
   Sprint 3 (30 Nov – 2 Dec): US-09 resume lines, US-11 readiness check link, US-12 booking link, US-13 trainer profile PDF
   Sprint 4 (3–4 Dec): US-16 analytics, US-17 Open Graph + sitemap, US-18 /how-this-site-works page; US-14 embeds = only if time left
4. Tell me the local preview command (e.g. `npx serve .` or `python -m http.server 8000`).

Commit CLAUDE.md and docs/ROADMAP.md with "docs: add CLAUDE.md and roadmap" after I approve.
```

## 1. Sprint 1 close-out

```text
Sprint 1 close-out. Follow CLAUDE.md. Show me the diff before committing.

1. Add project P02 to data/projects.json:
   - title: Trainer Skills for Claude
   - status: In progress · started 26 Nov 2026 · ship target 11 Dec 2026
   - problem: AI-made training labs often fail in the room (blanks, code that doesn't run)
   - what: open-source Claude Agent Skills that build runnable lab notebooks, assessments and cohort reports
   - stack: Claude Code, Agent Skills, Jupyter
   - repo: https://github.com/ParthShuklaa/trainer-skills-for-claude
   Add an update entry dated 2026-11-26: "Started Project 2: Trainer Skills for Claude – first skill (lab-notebook-builder) pushed".
2. Remove the duplicate GitHub link for P01 so the repo link appears only on its project card.
3. Make the nav labels and section headings match (Updates, Projects, Services, About, Contact) and check every anchor scrolls to the right section, including on 375 px.
4. Add Instagram https://instagram.com/psshukla to the social links in Contact and the footer. Add an X field to the profile data but leave it hidden until I give the handle.
5. Certifications: list each one with its verify URL in a table for me and flag any that share the same URL. Don't invent URLs; I'll paste the right ones.
6. Contact: the form can't submit on a static site. Replace it with three clear buttons: Email, LinkedIn, Book a call (mailto for now).
7. Under the 4.5+/5 stat add the small label "avg. cohort CSAT".

Then give me the preview command, a short test checklist (desktop + 375 px), and the commit "fix: P02 card, nav, socials, contact, stat label".
```

## 2. Sprint 3: booking link, trainer profile, resume lines

```text
Sprint 3: US-09, US-12, US-13 now; US-11 after the readiness check is deployed. Follow CLAUDE.md.

1. Booking link (US-12): add "bookingUrl" to data/profile.json = <I'll paste my Google Calendar appointment link>. Every "Book a call" button uses it (open in a new tab). Keep email as the fallback if bookingUrl is empty.

2. Trainer profile (US-13): create trainer-profile.html, a print-ready A4 one-pager built from data/profile.json and data/projects.json: positioning line, 3 proof numbers, services, topics I train (Copilot & agentic AI adoption, Claude, Azure/.NET full stack, Databricks data engineering, Power BI/Excel, Python), certifications, delivery formats (online, in-person, outstation), contact. No client company names. Add print CSS so Ctrl+P -> Save as PDF gives one clean page. Then tell me to save it as trainer-profile.pdf in the repo root, and link "Download trainer profile (PDF)" from Services.

3. Resume lines (US-09): add a resumeLine field to each project in data/projects.json in this format:
   "<Project> | <stack> | <Mon YYYY> | <repo link> – <problem, what it does, one measurable detail>"
   Write lines for P01 and P02. Create resume-lines.html (unlisted, not in nav) that lists all resume lines with a copy button.

4. Readiness check (US-11) – only when I say "P01 is live at <url>": add "readinessCheckUrl" to profile.json and point the hero button and the Services card to it, opening in a new tab.

Show diff -> I preview -> commit "feat: booking link, trainer profile, resume lines".
```

## 3. Sprint 4: analytics, share previews, AI case study

```text
Sprint 4: US-16, US-17, US-18. Follow CLAUDE.md. Skip US-14 embeds.

1. Analytics (US-16): add the GoatCounter script with my code <I'll paste it>. No cookies, no banner. Exclude localhost.

2. Share previews + SEO (US-17):
   - Title, meta description, canonical URL, Open Graph and Twitter card tags on every page.
   - Create og-image.png (1200x630): my name, "AI Transformation Lead", "10,000+ professionals trained", "Microsoft Certified: AI Transformation Leader (AB-731)". Build it from an HTML/SVG template and export it with a script; no photos.
   - sitemap.xml + robots.txt.
   - Tell me to test the preview with LinkedIn Post Inspector.

3. AI case study page (US-18): create how-this-site-works.html covering:
   - The problem (work scattered across 100+ repos and 4 platforms) and the goal (one link for everything)
   - Architecture diagram (simple inline SVG): JSON data -> index.html; nightly GitHub Action -> github.json + feed.xml; Claude Code -> updates.json
   - The exact prompts used (link to docs/SPRINT-PROMPTS.md)
   - Time saved: before vs after for adding an update (I'll give the numbers)
   - What a team can copy for its own AI adoption
   Link it from the footer ("How this site runs on AI").

4. Update docs/ROADMAP.md: tick every story done, mark US-14 "deferred".

Commit "feat: analytics, share previews, AI case study page" after I approve.
```

## Adding an update (everyday prompt)

```text
Add an update: <link> – <one-line summary>
```

Claude runs `npm run add-update`, rebuilds, shows the diff and waits for OK.
