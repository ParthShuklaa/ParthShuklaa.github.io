// Builds index.html, trainer-profile.html, resume-lines.html, feed.xml and sitemap.xml
// from the JSON files in data/.
// Edit content in data/*.json, then run: node scripts/build.mjs
// (The GitHub Action in .github/workflows/site.yml runs this automatically.)

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
const profile = read("profile.json");
// Newest first: shipped date, or start date for in-progress projects.
const projectDate = (p) => p.shipped || p.started || "";
const projects = read("projects.json").sort((a, b) => projectDate(b).localeCompare(projectDate(a)));
const updates = read("updates.json").sort((a, b) => b.date.localeCompare(a.date));
const github = read("github.json");

const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmtDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const PLATFORM = {
  linkedin: { label: "LinkedIn", cls: "p-linkedin" },
  github: { label: "GitHub", cls: "p-github" },
  x: { label: "X", cls: "p-x" },
  instagram: { label: "Instagram", cls: "p-instagram" },
  certification: { label: "Certification", cls: "p-cert" },
  blog: { label: "Article", cls: "p-blog" },
  talk: { label: "Session", cls: "p-talk" },
};

const updateCard = (u) => {
  const p = PLATFORM[u.platform] || { label: u.platform, cls: "p-blog" };
  return `<article class="update">
      <div class="update-meta"><span class="pill ${p.cls}">${esc(p.label)}</span><time datetime="${esc(u.date)}">${fmtDate(u.date)}</time></div>
      <h3><a href="${esc(u.url)}" target="_blank" rel="noopener">${esc(u.title)}</a></h3>
      <p>${esc(u.summary)}</p>
    </article>`;
};

const projectStatus = (p) =>
  p.status === "in-progress"
    ? `<span>In progress · started <time datetime="${esc(p.started)}">${fmtDate(p.started)}</time> · ship target <time datetime="${esc(p.target)}">${fmtDate(p.target)}</time></span>`
    : `<time datetime="${esc(p.shipped)}">Shipped ${fmtDate(p.shipped)}</time>`;

const projectCard = (p) => `<article class="project">
      <div class="project-top"><span class="project-no">${esc(p.id.toUpperCase())}</span>${projectStatus(p)}</div>
      <h3>${esc(p.title)}</h3>
      <p class="problem">${esc(p.problem)}</p>
      <p>${esc(p.summary)}</p>
      <div class="tags">${p.stack.map((s) => `<span>${esc(s)}</span>`).join("")}</div>
      <div class="project-links">
        <a href="${esc(p.repo)}" target="_blank" rel="noopener">Code on GitHub ↗</a>
        ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo ↗</a>` : ""}
      </div>
    </article>`;

// Repos that already have a project card are not listed again.
const projectRepos = new Set(projects.map((p) => p.repo.toLowerCase().replace(/\/$/, "")));
const ghRepos = (github.repos || [])
  .filter((r) => !projectRepos.has(r.url.toLowerCase().replace(/\/$/, "")))
  .map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a><span>${esc(r.description || "")}</span><time datetime="${esc(r.pushedAt)}">updated ${fmtDate(r.pushedAt.slice(0, 10))}</time></li>`)
  .join("");

const latest = updates.slice(0, 6).map(updateCard).join("");
const older = updates.slice(6).map(updateCard).join("");

// Empty links (for example "x": "") are hidden everywhere.
const SOCIAL_LABEL = { linkedin: "LinkedIn", github: "GitHub", x: "X", instagram: "Instagram" };
const socialLinks = (skip = []) =>
  Object.entries(profile.links)
    .filter(([k, url]) => url && !skip.includes(k))
    .map(([k, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(SOCIAL_LABEL[k] || k)} ↗</a>`)
    .join("");

// "Book a call": the booking page in a new tab, or an email if bookingUrl is empty.
const bookingFallback = `mailto:${profile.email}?subject=${encodeURIComponent(profile.bookingFallbackSubject || "Let's talk")}`;
const bookAttrs = profile.bookingUrl
  ? `href="${esc(profile.bookingUrl)}" target="_blank" rel="noopener"`
  : `href="${esc(bookingFallback)}"`;

// The PDF link appears only once trainer-profile.pdf (or an absolute URL) exists, so it is never a dead link.
const tpUrl = profile.trainerProfileUrl || "";
const tpReady = /^https?:\/\//.test(tpUrl) || (tpUrl && existsSync(new URL(`../${tpUrl}`, import.meta.url)));

// Title, description, canonical, Open Graph and Twitter tags for every page (US-17).
const seoHead = ({ title, description, path, noindex = false }) => {
  const url = `${profile.siteUrl}${path}`;
  const img = `${profile.siteUrl}/og-image.png`;
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta name="theme-color" content="#0D1117" />
<link rel="canonical" href="${esc(url)}" />
${noindex ? `<meta name="robots" content="noindex, nofollow" />\n` : ""}<meta property="og:type" content="website" />
<meta property="og:site_name" content="${esc(profile.name)}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${esc(url)}" />
<meta property="og:image" content="${esc(img)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(profile.ogImageAlt)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${esc(img)}" />
<meta name="twitter:image:alt" content="${esc(profile.ogImageAlt)}" />`;
};

// GoatCounter (US-16): no cookies, so no banner. Loaded only on the live site, never on
// localhost, private-network addresses or file:// previews. Empty code = no analytics.
const analytics = profile.goatcounterCode
  ? `<script>
  (function () {
    var h = location.hostname;
    if (location.protocol === 'file:' || /^(localhost|127\\.|0\\.0\\.0\\.0|10\\.|192\\.168\\.|\\[?::1\\]?$)/.test(h)) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://${esc(profile.goatcounterCode)}.goatcounter.com/count');
    document.head.appendChild(s);
  })();
</script>`
  : "";

// Learn hub (Sprint 5, US-20): Skill Switch cards. Hidden until learn.live is true,
// so the site never links to a /skill-switch/ page that is not published yet.
// Tutorial repo cards (US-25, US-26) show on their own, so the section appears before Skill Switch is live.
const learn = profile.learn && profile.learn.live ? profile.learn : null;
const tutorials = (profile.learn && profile.learn.tutorials) || [];
const showLearn = Boolean(learn || tutorials.length);
const learnLink = (anchor) => `${learn.url}#${anchor}`;
const tutorialCards = tutorials.length
  ? `${learn ? `<h3 class="learn-sub">${esc(profile.learn.tutorialsTitle || "Tutorials")}</h3>` : ""}
  <div class="grid grid-2">${tutorials.map((t) => `<article class="service"><h3><a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.title)} ↗</a></h3><p>${esc(t.body)}</p>${t.credit ? `<small>${esc(t.credit)}</small>` : ""}</article>`).join("")}</div>`
  : "";
const learnSection = showLearn
  ? `<section id="learn"><div class="wrap">
  <p class="eyebrow">${esc(profile.learn.eyebrow)}</p>
  <h2>${esc(profile.learn.title)}</h2>
  ${learn ? `<p class="lead">${esc(learn.lead)}</p>
  <div class="grid">${learn.skills.map((s) => `<article class="service"><h3><a href="${esc(learnLink(s.anchor))}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></h3><p>${esc(s.body)}</p></article>`).join("")}</div>
  <p class="services-more"><a class="btn btn-gold" href="${esc(learnLink(learn.navigator.anchor))}" target="_blank" rel="noopener">${esc(learn.navigator.label)} ↗</a></p>
  ` : `<p class="lead">Free, step-by-step projects you can build and put on your GitHub.</p>
  `}${tutorialCards}
</div></section>
`
  : "";

// Skilling Playbook (Sprint 7, US-31 to US-33). Hidden until playbook.live is true.
// To preview it locally without publishing: npm run build -- --preview
const pb = read("playbook.json");
const showPlaybook = pb.live || process.argv.includes("--preview");
const CHECKLIST_PDF = "skilling-checklist.pdf";
const checklistFile = existsSync(new URL(`../${CHECKLIST_PDF}`, import.meta.url)) ? CHECKLIST_PDF : "checklist.html";
// GoatCounter counts clicks on links that carry this attribute.
const checklistAttrs = `href="/${checklistFile}" target="_blank" rel="noopener" data-goatcounter-click="checklist-open"`;

const title = `${profile.name} | ${profile.headline}`;
const description = `${profile.name}: ${profile.headline}. ${profile.subhead}. ${profile.stats[0].value} ${profile.stats[0].label.toLowerCase()}.`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${seoHead({ title, description, path: "/" })}
<link rel="alternate" type="application/rss+xml" title="${esc(profile.name)} – updates" href="${esc(profile.siteUrl)}/feed.xml" />
${analytics}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
<style>
  :root { --ink:#0D1117; --ink-2:#161D2B; --ink-3:#222C3F; --gold:#C8A96E; --gold-light:#E8CFA0; --gold-pale:rgba(200,169,110,.12); --text:#E8EDF5; --dim:#97A3BA; --border:rgba(255,255,255,.08); --azure:#3D9BE9; --green:#3ECFA8; }
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{background:var(--ink);color:var(--text);font:16px/1.6 'DM Sans',system-ui,sans-serif}
  a{color:var(--gold-light)}
  .wrap{max-width:1080px;margin:0 auto;padding:0 24px}
  nav{position:sticky;top:0;z-index:10;background:rgba(13,17,23,.88);backdrop-filter:blur(16px);border-bottom:1px solid var(--border)}
  nav .wrap{display:flex;align-items:center;justify-content:space-between;height:64px;gap:16px}
  .logo{font-family:'Instrument Serif',serif;font-size:1.3rem;color:var(--gold-light);text-decoration:none}
  .nav-links{display:flex;gap:22px;list-style:none}
  .nav-links a{color:var(--dim);text-decoration:none;font-size:.82rem;font-weight:500;letter-spacing:.06em;text-transform:uppercase}
  .nav-links a:hover{color:var(--gold-light)}
  .btn{display:inline-block;padding:11px 20px;border-radius:8px;font-weight:700;font-size:.92rem;text-decoration:none;border:1px solid var(--gold)}
  .btn-gold{background:var(--gold);color:var(--ink)}
  .btn-ghost{color:var(--gold-light)}
  .btn:hover{transform:translateY(-1px)}
  header.hero{padding:72px 0 40px}
  .badge{display:inline-flex;gap:8px;align-items:center;background:var(--gold-pale);border:1px solid rgba(200,169,110,.35);color:var(--gold-light);padding:6px 14px;border-radius:999px;font-size:.82rem;font-weight:500}
  h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(2.6rem,6vw,4.4rem);line-height:1.05;margin:20px 0 10px}
  h1 em{color:var(--gold-light)}
  .subhead{color:var(--gold-light);font-weight:500;margin-bottom:18px}
  .intro{color:var(--dim);font-size:1.1rem;max-width:720px;margin-bottom:28px}
  .cta{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:40px}
  .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
  .stat{background:var(--ink-2);border:1px solid var(--border);border-radius:12px;padding:16px}
  .stat b{display:block;font-family:'Instrument Serif',serif;font-size:2rem;font-weight:400;color:var(--gold-light)}
  .stat span{color:var(--dim);font-size:.85rem}
  .stat small{display:block;color:var(--dim);font-size:.72rem;opacity:.85}
  section{padding:56px 0;border-top:1px solid var(--border);scroll-margin-top:64px}
  .eyebrow{color:var(--gold);text-transform:uppercase;letter-spacing:.12em;font-size:.75rem;font-weight:700}
  h2{font-family:'Instrument Serif',serif;font-weight:400;font-size:2.2rem;margin:6px 0 8px}
  .lead{color:var(--dim);max-width:680px;margin-bottom:28px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
  .grid-2{grid-template-columns:repeat(2,1fr)}
  .update,.project,.service,.cert{background:var(--ink-2);border:1px solid var(--border);border-radius:12px;padding:20px}
  .update h3,.project h3,.service h3{font-size:1.08rem;margin:8px 0 6px}
  .update h3 a{color:var(--text);text-decoration:none}
  .update h3 a:hover{color:var(--gold-light)}
  .update p,.project p,.service p{color:var(--dim);font-size:.95rem}
  .update-meta,.project-top{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:.8rem;color:var(--dim)}
  .project-top span:last-child{text-align:right}
  .pill{padding:3px 10px;border-radius:999px;font-size:.72rem;font-weight:700;letter-spacing:.04em}
  .p-linkedin{background:#0A66C2;color:#fff}.p-github{background:#2b3137;color:#fff;border:1px solid #444}.p-x{background:#000;color:#fff;border:1px solid #444}
  .p-instagram{background:#C13584;color:#fff}.p-cert{background:var(--gold);color:var(--ink)}.p-blog,.p-talk{background:var(--ink-3);color:var(--text)}
  details{margin-top:16px}summary{cursor:pointer;color:var(--gold-light);font-weight:500}
  details .grid{margin-top:16px}
  .project-no{font-family:'Instrument Serif',serif;font-size:1.4rem;color:var(--gold)}
  .problem{color:var(--text)!important;font-style:italic;margin-bottom:6px}
  .tags{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}
  .tags span{background:var(--ink-3);color:var(--text);font-size:.75rem;padding:3px 10px;border-radius:6px}
  .project-links{display:flex;gap:16px;font-weight:500;font-size:.92rem}
  .gh-list{list-style:none;margin-top:24px;border:1px solid var(--border);border-radius:12px;overflow:hidden}
  .gh-list li{display:grid;grid-template-columns:240px 1fr auto;gap:12px;padding:12px 16px;border-top:1px solid var(--border);font-size:.9rem}
  .gh-list li:first-child{border-top:none}.gh-list span,.gh-list time{color:var(--dim)}
  .timeline{display:grid;gap:14px}
  .tl{display:grid;grid-template-columns:200px 1fr;gap:20px;padding:18px 0;border-top:1px solid var(--border)}
  .tl:first-child{border-top:none}
  .tl .period{color:var(--gold);font-size:.88rem;font-weight:500}
  .tl h3{font-size:1.05rem}.tl .org{color:var(--dim);font-size:.9rem;margin-bottom:6px}
  .tl ul{padding-left:18px;color:var(--dim);font-size:.94rem}
  .cert{display:flex;flex-direction:column;gap:4px}
  .cert .issuer{color:var(--gold);font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
  .cert b{font-weight:500}.cert small{color:var(--dim)}
.service small{color:var(--dim);font-size:.8rem}
.learn-sub{font-size:1.1rem;margin:28px 0 12px}
  .skills{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px}
  .skills h3{font-size:.95rem;color:var(--gold-light);margin-bottom:8px}
  .services-more{margin-top:20px}
  .contact-actions{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:24px}
  .contact-meta{display:flex;flex-wrap:wrap;gap:8px 20px;color:var(--dim);font-size:.92rem}
  footer{border-top:1px solid var(--border);padding:28px 0;color:var(--dim);font-size:.85rem}
  footer .wrap{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
  .footer-links{display:flex;flex-wrap:wrap;gap:16px}
  @media (max-width:760px){.wrap{padding:0 16px}.grid-2{grid-template-columns:1fr}nav .btn{display:none}.logo{display:none}nav .wrap{justify-content:flex-start}.nav-links{gap:14px;overflow-x:auto;white-space:nowrap}.nav-links a{font-size:.72rem;letter-spacing:.03em}.stats{grid-template-columns:repeat(2,1fr)}.tl{grid-template-columns:1fr}.gh-list li{grid-template-columns:1fr}header.hero{padding-top:40px}}
</style>
</head>
<body>
<nav><div class="wrap">
  <a class="logo" href="#top">${esc(profile.name)}</a>
  <ul class="nav-links">
    ${showPlaybook ? `<li><a href="/playbook/">${esc(pb.navLabel)}</a></li>` : `<li><a href="#updates">Updates</a></li>`}<li><a href="#projects">Projects</a></li><li><a href="#services">Services</a></li>${showLearn ? `<li><a href="#learn">Learn</a></li>` : ""}
    <li><a href="#about">About</a></li><li><a href="#contact">Contact</a></li>
  </ul>
  <a class="btn btn-gold" ${bookAttrs}>Book a call</a>
</div></nav>

<header class="hero" id="top"><div class="wrap">
  <span class="badge">✦ ${esc(profile.badge)}</span>
  <h1>${esc(profile.name)}<br /><em>${esc(profile.headline)}</em></h1>
  <p class="subhead">${esc(profile.subhead)}</p>
  <p class="intro">${esc(profile.intro)}</p>
  <div class="cta">
    <a class="btn btn-gold" ${bookAttrs}>Book a call</a>
    ${showPlaybook ? `<a class="btn btn-ghost" ${checklistAttrs}>${esc(pb.ctaLabel)}</a>` : `<a class="btn btn-ghost" href="#projects">View projects</a>`}
    <a class="btn btn-ghost" href="${esc(profile.readinessCheckUrl)}" target="_blank" rel="noopener">AI readiness check ↗</a>
  </div>
  <div class="stats">${profile.stats.map((s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span>${s.note ? `<small>${esc(s.note)}</small>` : ""}</div>`).join("")}</div>
</div></header>

<section id="updates"><div class="wrap">
  <p class="eyebrow">Updates from everywhere</p>
  <h2>Updates</h2>
  <p class="lead">Posts, projects, certifications and sessions from LinkedIn, GitHub and beyond, in one place. <a href="feed.xml">Subscribe via RSS</a>.</p>
  <div class="grid">${latest}</div>
  ${older ? `<details><summary>See all ${updates.length} updates</summary><div class="grid">${older}</div></details>` : ""}
</div></section>

<section id="projects"><div class="wrap">
  <p class="eyebrow">One AI project a week</p>
  <h2>Projects</h2>
  <p class="lead">Each project is a real business use case built with Claude, Copilot or Azure AI, open source on GitHub.</p>
  <div class="grid">${projects.map(projectCard).join("")}</div>
  ${ghRepos ? `<ul class="gh-list">${ghRepos}</ul>` : ""}
</div></section>

<section id="services"><div class="wrap">
  <p class="eyebrow">How I help teams adopt AI</p>
  <h2>Services</h2>
  <p class="lead">${esc(profile.availability)}.</p>
  <div class="grid grid-2">${profile.services.map((s) => `<article class="service"><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p><div class="tags">${s.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div></article>`).join("")}</div>
  ${tpReady ? `<p class="services-more"><a class="btn btn-ghost" href="${esc(tpUrl)}" target="_blank" rel="noopener">Download trainer profile (PDF)</a></p>` : ""}
</div></section>

${learnSection}<section id="about"><div class="wrap">
  <p class="eyebrow">13+ years where technology meets people</p>
  <h2>About</h2>
  <div class="timeline">${profile.experience.map((e) => `<div class="tl"><div class="period">${esc(e.period)}</div><div><h3>${esc(e.role)}</h3><p class="org">${esc(e.org)}</p><ul>${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div></div>`).join("")}</div>
</div></section>

<section id="certifications"><div class="wrap">
  <p class="eyebrow">Credentials</p>
  <h2>Certifications</h2>
  <div class="grid">${profile.certifications.map((c) => `<div class="cert"><span class="issuer">${esc(c.issuer)}${c.year ? ` · ${esc(c.year)}` : ""}</span><b>${esc(c.name)}</b>${c.note ? `<small>${esc(c.note)}</small>` : ""}${c.verifyUrl ? `<a href="${esc(c.verifyUrl)}" target="_blank" rel="noopener">Verify ↗</a>` : ""}</div>`).join("")}</div>
  <div class="skills" style="margin-top:32px">${Object.entries(profile.skills).map(([k, v]) => `<div><h3>${esc(k)}</h3><div class="tags">${v.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>`).join("")}</div>
</div></section>

<section id="contact"><div class="wrap">
  <p class="eyebrow">Let's talk about your AI rollout</p>
  <h2>Contact</h2>
  <div class="contact-actions">
    <a class="btn btn-gold" href="mailto:${esc(profile.email)}">Email</a>
    <a class="btn btn-ghost" href="${esc(profile.links.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
    <a class="btn btn-ghost" ${bookAttrs}>Book a call</a>
  </div>
  <div class="contact-meta">
    <span>✉️ ${esc(profile.email)}</span>
    ${socialLinks(["linkedin"])}
    <span>📍 ${esc(profile.location)}</span>
  </div>
</div></section>

<footer><div class="wrap">
  <span>© ${new Date().getFullYear()} ${esc(profile.name)} · ${esc(profile.headline)}</span>
  <span class="footer-links">${socialLinks()}</span>
  <span><a href="how-this-site-works.html">How this site runs on AI</a> · built from JSON with Claude Code · last updated ${fmtDate(new Date().toISOString().slice(0, 10))}</span>
</div></footer>
</body>
</html>
`;

// ---------- trainer-profile.html: print-ready A4 one-pager (US-13) ----------
const t = profile.trainer;
const shortUrl = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const proof = t.proofStats.map((v) => profile.stats.find((s) => s.value === v));
const bookText = profile.bookingUrl ? shortUrl(profile.bookingUrl) : profile.email;
const bookHref = profile.bookingUrl || bookingFallback;

const trainerHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${seoHead({ title: `${profile.name} – Trainer profile`, description: `${profile.name}: ${t.positioning}`, path: "/trainer-profile.html" })}
${analytics}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
<style>
  :root{--ink:#0D1117;--gold:#9A7B3F;--text:#1B2230;--dim:#4F5B70;--line:#E2DCCD;--pale:#F7F3EA}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#E9E6DF;color:var(--text);font:14px/1.5 'DM Sans',system-ui,sans-serif}
  a{color:inherit}
  .toolbar{max-width:210mm;margin:16px auto 0;padding:0 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
  .toolbar a{color:var(--dim)}
  .toolbar button{font:inherit;font-weight:700;background:var(--ink);color:#fff;border:0;border-radius:8px;padding:10px 16px;cursor:pointer}
  .sheet{background:#fff;max-width:210mm;margin:12px auto 24px;padding:14mm 14mm 12mm;box-shadow:0 2px 16px rgba(0,0,0,.12)}
  header{display:grid;grid-template-columns:1fr auto;gap:20px;border-bottom:2px solid var(--gold);padding-bottom:12px}
  h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:34px;line-height:1.05}
  .role{color:var(--gold);font-weight:700;font-size:13px;margin-top:4px}
  .positioning{margin-top:8px;font-size:13.5px;max-width:110mm}
  .contact{list-style:none;font-size:12px;text-align:right;color:var(--dim);display:grid;gap:3px;align-content:start}
  .contact a{text-decoration:none;color:var(--text)}
  .proof{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}
  .proof div{background:var(--pale);border-radius:8px;padding:8px 12px}
  .proof b{display:block;font-family:'Instrument Serif',serif;font-weight:400;font-size:26px;line-height:1.1;color:var(--gold)}
  .proof span{font-size:11.5px;color:var(--dim)}
  .cols{display:grid;grid-template-columns:1.15fr 1fr;gap:20px}
  h2{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold);margin:12px 0 6px;border-bottom:1px solid var(--line);padding-bottom:3px}
  .cols > div > h2:first-child{margin-top:0}
  .svc{margin-bottom:8px}.svc b{font-size:13px}.svc p{font-size:12px;color:var(--dim)}
  ul.list{padding-left:16px;font-size:12.5px}ul.list li{margin-bottom:2px}
  ul.list small{color:var(--dim)}
  footer{margin-top:14px;border-top:1px solid var(--line);padding-top:8px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--dim)}
  footer b{color:var(--text)}
  @media (max-width:640px){.sheet{padding:20px 16px;margin:12px 0}header,.cols{grid-template-columns:1fr}.contact{text-align:left}.proof{grid-template-columns:1fr 1fr 1fr;gap:6px}.proof b{font-size:20px}h1{font-size:30px}}
  @page{size:A4;margin:0}
  @media print{
    body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .toolbar{display:none}
    .sheet{box-shadow:none;margin:0;max-width:none;width:210mm;height:297mm;overflow:hidden;padding:13mm 14mm 11mm}
    a{text-decoration:none}
  }
</style>
</head>
<body>
<div class="toolbar"><a href="./">← ${esc(shortUrl(profile.siteUrl))}</a><button type="button" onclick="window.print()">Print / Save as PDF</button></div>
<main class="sheet">
  <header>
    <div>
      <h1>${esc(profile.name)}</h1>
      <p class="role">${esc(profile.headline)} · ${esc(profile.subhead)}</p>
      <p class="positioning">${esc(t.positioning)}</p>
    </div>
    <ul class="contact">
      <li><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></li>
      ${profile.links.linkedin ? `<li><a href="${esc(profile.links.linkedin)}">${esc(shortUrl(profile.links.linkedin))}</a></li>` : ""}
      <li><a href="${esc(profile.siteUrl)}/">${esc(shortUrl(profile.siteUrl))}</a></li>
      <li>${esc(profile.location)}</li>
    </ul>
  </header>

  <div class="proof">${proof.map((s) => `<div><b>${esc(s.value)}</b><span>${esc(s.note || s.label)}</span></div>`).join("")}</div>

  <div class="cols">
    <div>
      <h2>Services</h2>
      ${profile.services.map((s) => `<div class="svc"><b>${esc(s.title)}</b><p>${esc(s.body)}</p></div>`).join("")}
      <h2>Delivery formats</h2>
      <ul class="list">${t.formats.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
    </div>
    <div>
      <h2>Topics I train</h2>
      <ul class="list">${t.topics.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <h2>Certifications</h2>
      <ul class="list">${profile.certifications.map((c) => `<li>${esc(c.name)} <small>${esc([c.issuer, c.year].filter(Boolean).join(", "))}</small></li>`).join("")}</ul>
      <h2>Recent builds</h2>
      <ul class="list">${projects.map((p) => `<li><b>${esc(p.title)}</b>${p.status === "in-progress" ? " <small>(in progress)</small>" : ""}: ${esc(p.summary)}</li>`).join("")}</ul>
    </div>
  </div>

  <footer>
    <span><b>Book a call:</b> <a href="${esc(bookHref)}">${esc(bookText)}</a></span>
    <span>${esc(profile.availability)}</span>
  </footer>
</main>
</body>
</html>
`;

// ---------- resume-lines.html: unlisted page with copy buttons (US-09) ----------
const withLines = projects.filter((p) => p.resumeLine);
const resumeHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${seoHead({ title: `Resume lines – ${profile.name}`, description: `ATS-friendly resume lines for ${profile.name}'s projects.`, path: "/resume-lines.html", noindex: true })}
${analytics}
<style>
  :root{--ink:#0D1117;--ink-2:#161D2B;--gold:#C8A96E;--gold-light:#E8CFA0;--text:#E8EDF5;--dim:#97A3BA;--border:rgba(255,255,255,.08)}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--ink);color:var(--text);font:15px/1.6 system-ui,sans-serif}
  main{max-width:860px;margin:0 auto;padding:32px 16px}
  a{color:var(--gold-light)}
  h1{font-size:1.6rem;margin:8px 0 4px}
  .lead{color:var(--dim);margin-bottom:24px}
  .line{background:var(--ink-2);border:1px solid var(--border);border-radius:12px;padding:16px;margin-bottom:12px}
  .line-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}
  .line-top b{color:var(--gold-light)}
  .line-top small{color:var(--dim)}
  .line p{font-size:.92rem;overflow-wrap:anywhere}
  button{font:inherit;font-weight:700;font-size:.85rem;background:var(--gold);color:var(--ink);border:0;border-radius:8px;padding:8px 14px;cursor:pointer;flex-shrink:0}
</style>
</head>
<body>
<main>
  <a href="./">← Back to site</a>
  <h1>Resume lines</h1>
  <p class="lead">One ATS-friendly line per project, newest first. Unlisted page.</p>
  ${withLines.map((p) => `<div class="line">
    <div class="line-top"><span><b>${esc(p.id.toUpperCase())}</b> <small>${p.status === "in-progress" ? "in progress" : "shipped " + fmtDate(p.shipped)}</small></span><button type="button" class="copy">Copy</button></div>
    <p>${esc(p.resumeLine)}</p>
  </div>`).join("\n  ")}
</main>
<script>
  // Clipboard API needs https or localhost; the textarea fallback covers other cases.
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    return Promise.resolve();
  }
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.closest('.line').querySelector('p').textContent;
      copyText(text).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1500);
      });
    });
  });
</script>
</body>
</html>
`;

// ---------- how-this-site-works.html: AI case study (US-18) ----------
const cs = read("case-study.json");
const ts = cs.timeSaved || {};
const hasTimes = Boolean(ts.before && ts.after);

// Architecture diagram. viewBox is 360 wide so labels stay readable at 375 px.
const box = (x, y, w, h, label, sub, cls = "") =>
  `<g class="node ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" />` +
  `<text x="${x + w / 2}" y="${y + (sub ? h / 2 - 3 : h / 2 + 5)}" class="label">${esc(label)}</text>` +
  (sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 15}" class="sub">${esc(sub)}</text>` : "") + `</g>`;
const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="edge" marker-end="url(#arrow)" />`;
const diagram = `<svg class="diagram" viewBox="0 0 360 500" role="img" aria-labelledby="dg-title dg-desc">
  <title id="dg-title">How this site is built</title>
  <desc id="dg-desc">Claude Code adds entries to updates.json. A nightly GitHub Action syncs repos into github.json and rebuilds. All data/*.json files go through scripts/build.mjs, which writes index.html and the other pages, feed.xml and sitemap.xml. GitHub Pages serves the result.</desc>
  <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="head" /></marker></defs>
  ${box(8, 8, 164, 58, "Claude Code", "npm run add-update", "ai")}
  ${box(188, 8, 164, 58, "GitHub Action", "nightly: sync + rebuild", "ai")}
  ${arrow(90, 66, 90, 102)}${arrow(270, 66, 270, 102)}
  ${box(8, 104, 164, 46, "updates.json")}
  ${box(188, 104, 164, 46, "github.json")}
  ${arrow(90, 150, 90, 186)}${arrow(270, 150, 270, 186)}
  ${box(8, 188, 344, 58, "data/*.json", "profile · projects · updates · github")}
  ${arrow(180, 246, 180, 284)}<text x="192" y="270" class="note">npm run build</text>
  ${box(8, 286, 344, 58, "scripts/build.mjs", "check.mjs validates the data first")}
  ${arrow(62, 344, 62, 380)}${arrow(180, 344, 180, 380)}${arrow(298, 344, 298, 380)}
  ${box(8, 382, 108, 58, "index.html", "+ 3 pages", "out")}
  ${box(126, 382, 108, 58, "feed.xml", "RSS", "out")}
  ${box(244, 382, 108, 58, "sitemap.xml", "+ robots.txt", "out")}
  <text x="180" y="476" class="note mid">GitHub Pages serves the files from main</text>
</svg>`;

const caseHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${seoHead({ title: `${cs.title} | ${profile.name}`, description: cs.description, path: "/how-this-site-works.html" })}
${analytics}
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
<style>
  :root{--ink:#0D1117;--ink-2:#161D2B;--ink-3:#222C3F;--gold:#C8A96E;--gold-light:#E8CFA0;--text:#E8EDF5;--dim:#97A3BA;--border:rgba(255,255,255,.08)}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--ink);color:var(--text);font:16px/1.65 'DM Sans',system-ui,sans-serif}
  a{color:var(--gold-light)}
  main{max-width:780px;margin:0 auto;padding:28px 24px 48px}
  .back{font-size:.9rem}
  .eyebrow{color:var(--gold);text-transform:uppercase;letter-spacing:.12em;font-size:.75rem;font-weight:700;margin-top:28px}
  h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(2.2rem,6vw,3.4rem);line-height:1.08;margin:8px 0 12px}
  h2{font-family:'Instrument Serif',serif;font-weight:400;font-size:1.9rem;margin:44px 0 10px}
  p{color:var(--dim);margin-bottom:12px}
  p strong{color:var(--text)}
  .lede{font-size:1.12rem}
  .card{background:var(--ink-2);border:1px solid var(--border);border-radius:12px;padding:18px 20px;margin:12px 0}
  .diagram{display:block;width:100%;max-width:520px;margin:16px auto 0;height:auto}
  .diagram .node rect{fill:var(--ink-2);stroke:rgba(255,255,255,.18)}
  .diagram .node.ai rect{stroke:var(--gold)}
  .diagram .node.out rect{fill:var(--ink-3)}
  .diagram .label{fill:var(--text);font:700 14px 'DM Sans',system-ui,sans-serif;text-anchor:middle}
  .diagram .sub{fill:var(--dim);font:12px 'DM Sans',system-ui,sans-serif;text-anchor:middle}
  .diagram .note{fill:var(--gold-light);font:12px 'DM Sans',system-ui,sans-serif}
  .diagram .note.mid{text-anchor:middle}
  .diagram .edge{stroke:var(--gold);stroke-width:1.5}
  .diagram .head{fill:var(--gold)}
  .times{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
  .times div{background:var(--ink-2);border:1px solid var(--border);border-radius:12px;padding:16px}
  .times b{display:block;font-family:'Instrument Serif',serif;font-weight:400;font-size:2.2rem;color:var(--gold-light);line-height:1.1}
  .times span{display:block;color:var(--text);font-weight:700;font-size:.85rem;text-transform:uppercase;letter-spacing:.08em}
  .times p{font-size:.92rem;margin:8px 0 0}
  ol.copy{list-style:none;counter-reset:c;display:grid;gap:12px;margin-top:12px}
  ol.copy li{counter-increment:c;background:var(--ink-2);border:1px solid var(--border);border-radius:12px;padding:16px 18px 16px 56px;position:relative}
  ol.copy li::before{content:counter(c);position:absolute;left:18px;top:14px;font-family:'Instrument Serif',serif;font-size:1.6rem;color:var(--gold)}
  ol.copy b{display:block;color:var(--text);margin-bottom:2px}
  ol.copy p{margin:0;font-size:.95rem}
  footer{border-top:1px solid var(--border);margin-top:48px;padding-top:20px;font-size:.88rem;color:var(--dim);display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between}
  @media (max-width:640px){main{padding:20px 16px 40px}.times{grid-template-columns:1fr}}
</style>
</head>
<body>
<main>
  <a class="back" href="./">← ${esc(profile.name)}</a>
  <p class="eyebrow">AI case study</p>
  <h1>${esc(cs.title)}</h1>
  <p class="lede">${esc(cs.description)}</p>

  <h2>The problem</h2>
  <p>${esc(cs.problem)}</p>
  <div class="card"><p><strong>Goal:</strong> ${esc(cs.goal)}</p></div>

  <h2>How it works</h2>
  <p>Every piece of content is a JSON file. A build script turns the files into the pages, so neither people nor AI ever edit HTML by hand.</p>
  ${diagram}

  <h2>The exact prompts</h2>
  <p>The site was built and is run with Claude Code, one sprint prompt at a time. Every prompt is saved word for word, with the project rules Claude follows.</p>
  <p><a href="${esc(cs.promptsUrl)}" target="_blank" rel="noopener">Read the sprint prompts ↗</a> · <a href="https://github.com/ParthShuklaa/parthshuklaa.github.io/blob/main/CLAUDE.md" target="_blank" rel="noopener">CLAUDE.md house rules ↗</a></p>
${hasTimes ? `
  <h2>Time saved</h2>
  <p>${esc(ts.task)}.</p>
  <div class="times">
    <div><span>Before</span><b>${esc(ts.before)}</b>${ts.beforeSteps ? `<p>${esc(ts.beforeSteps)}</p>` : ""}</div>
    <div><span>After</span><b>${esc(ts.after)}</b>${ts.afterSteps ? `<p>${esc(ts.afterSteps)}</p>` : ""}</div>
  </div>` : ""}

  <h2>What a team can copy</h2>
  <p>The same pattern works for any team adopting AI for routine content and reporting work:</p>
  <ol class="copy">${cs.copyThis.map((c) => `<li><b>${esc(c.title)}</b><p>${esc(c.body)}</p></li>`).join("")}</ol>

  <footer>
    <span>© ${new Date().getFullYear()} ${esc(profile.name)}</span>
    <span><a href="./">Home</a> · <a href="./#contact">Contact</a></span>
  </footer>
</main>
</body>
</html>
`;

const rssItems = updates
  .slice(0, 20)
  .map((u) => `  <item>
    <title>${esc(u.title)}</title>
    <link>${esc(u.url)}</link>
    <guid isPermaLink="false">${esc(u.date + "-" + u.url)}</guid>
    <pubDate>${new Date(u.date + "T09:00:00+05:30").toUTCString()}</pubDate>
    <category>${esc((PLATFORM[u.platform] || { label: u.platform }).label)}</category>
    <description>${esc(u.summary)}</description>
  </item>`)
  .join("\n");

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(profile.name)} – updates</title>
  <link>${esc(profile.siteUrl)}/</link>
  <atom:link href="${esc(profile.siteUrl)}/feed.xml" rel="self" type="application/rss+xml" />
  <description>${esc(profile.headline)}: projects, posts, certifications and sessions.</description>
  <language>en</language>
${rssItems}
</channel>
</rss>
`;

// resume-lines.html is unlisted (noindex), so it is left out of the sitemap.
const today = new Date().toISOString().slice(0, 10);
const sitemapPaths = ["/", "/how-this-site-works.html", "/trainer-profile.html", "/case-studies/governed-ai-agent-pilot/", ...(showPlaybook ? ["/playbook/", "/checklist.html"] : [])];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths.map((p) => `  <url><loc>${esc(profile.siteUrl)}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}${learn ? `\n  <url><loc>${esc(learn.url)}</loc><lastmod>${today}</lastmod></url>` : ""}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${profile.siteUrl}/sitemap.xml
`;

// ---------- playbook/index.html and checklist.html (US-31, US-32) ----------
const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />`;
// Items marked "draft": true stay in the data file and are never shown.
const pbGroups = pb.groups.map((g) => ({ ...g, items: g.items.filter((i) => !i.draft) })).filter((g) => g.items.length);
const pbItem = (i) => `<li class="pair">
      <div class="dont"><span>Don't</span><p>${esc(i.dont)}</p></div>
      <div class="do"><span>Do instead</span><p>${esc(i.do)}</p></div>
      <p class="basis">${esc(i.basis)}${i.sourceUrl ? ` <a href="${esc(i.sourceUrl)}" target="_blank" rel="noopener">Source ↗</a>` : ""}</p>
    </li>`;

const playbookHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${seoHead({ title: `${pb.title} – ${profile.name}`, description: pb.description, path: "/playbook/" })}
${analytics}
${fonts}
<style>
  :root{--ink:#0D1117;--ink-2:#161D2B;--gold:#C8A96E;--gold-light:#E8CFA0;--text:#E8EDF5;--dim:#97A3BA;--border:rgba(255,255,255,.08);--green:#3ECFA8;--red:#F0938A}
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{background:var(--ink);color:var(--text);font:16px/1.6 'DM Sans',system-ui,sans-serif}
  a{color:var(--gold-light)}
  main{max-width:860px;margin:0 auto;padding:28px 24px 48px}
  .back{font-size:.9rem}
  h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(2.2rem,6vw,3.4rem);line-height:1.08;margin:28px 0 12px}
  h2{font-family:'Instrument Serif',serif;font-weight:400;font-size:1.9rem;margin:44px 0 14px;scroll-margin-top:16px}
  .lede{font-size:1.15rem;margin-bottom:12px}
  .idea{color:var(--dim);margin-bottom:22px}
  .actions{display:flex;flex-wrap:wrap;gap:12px}
  .btn{display:inline-block;padding:11px 20px;border-radius:8px;font-weight:700;font-size:.92rem;text-decoration:none;border:1px solid var(--gold);color:var(--gold-light)}
  .btn-gold{background:var(--gold);color:var(--ink)}
  .jump{margin-top:18px;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:.95rem}
  .pairs{list-style:none;display:grid;gap:14px}
  .pair{background:var(--ink-2);border:1px solid var(--border);border-radius:12px;padding:18px 20px;display:grid;grid-template-columns:1fr 1fr;gap:12px 24px}
  .pair span{display:block;font-size:.8rem;font-weight:700;margin-bottom:4px}
  .dont span{color:var(--red)}.do span{color:var(--green)}
  .dont p{color:var(--dim)}
  .basis{grid-column:1/-1;color:var(--dim);font-size:.88rem;border-top:1px solid var(--border);padding-top:10px}
  .check{background:var(--ink-2);border:1px solid var(--gold);border-radius:12px;padding:24px;margin-top:44px}
  .check h2{margin:0 0 8px}
  .check p{color:var(--dim);margin-bottom:16px}
  footer{border-top:1px solid var(--border);margin-top:48px;padding-top:20px;font-size:.88rem;color:var(--dim);display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between}
  @media (max-width:640px){main{padding:20px 16px 40px}.pair{grid-template-columns:1fr;padding:16px}}
</style>
</head>
<body>
<main>
  <a class="back" href="/">← ${esc(profile.name)}</a>
  <h1>${esc(pb.title)}</h1>
  <p class="lede">${esc(pb.opening)}</p>
  <p class="idea">${esc(pb.idea)}</p>
  <div class="actions"><a class="btn btn-gold" ${checklistAttrs}>Get the 12-question checklist</a></div>
  <p class="jump">${pbGroups.map((g) => `<a href="#${esc(g.id)}">${esc(g.title)}</a>`).join("")}</p>
  ${pbGroups.map((g) => `<h2 id="${esc(g.id)}">${esc(g.title)}</h2>
  <ul class="pairs">${g.items.map(pbItem).join("")}</ul>`).join("\n  ")}
  <section class="check">
    <h2>Planning a programme now?</h2>
    <p>${esc(pb.checklist.closing)}</p>
    <div class="actions"><a class="btn btn-gold" ${checklistAttrs}>Open the checklist</a><a class="btn" ${bookAttrs}>Book a call</a></div>
  </section>
  <footer>
    <span>© ${new Date().getFullYear()} ${esc(profile.name)}</span>
    <span><a href="/">Home</a> · <a href="/#contact">Contact</a></span>
  </footer>
</main>
</body>
</html>
`;

let qNo = 0;
const checklistHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
${seoHead({ title: `${pb.checklist.title} – ${profile.name}`, description: pb.description, path: "/checklist.html" })}
${analytics}
${fonts}
<style>
  :root{--ink:#0D1117;--gold:#8A6D33;--text:#1B2230;--dim:#4F5B70;--line:#D9D3C5}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#E9E6DF;color:var(--text);font:15px/1.5 'DM Sans',system-ui,sans-serif}
  a{color:inherit}
  .toolbar{max-width:210mm;margin:16px auto 0;padding:0 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
  .toolbar button{font:inherit;font-weight:700;background:var(--ink);color:#fff;border:0;border-radius:8px;padding:10px 16px;cursor:pointer}
  .sheet{background:#fff;max-width:210mm;margin:12px auto 24px;padding:15mm;box-shadow:0 2px 16px rgba(0,0,0,.12)}
  h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:32px;line-height:1.1;padding-bottom:12px;border-bottom:2px solid var(--gold)}
  h2{font-size:15px;color:var(--gold);margin:16px 0 4px}
  ol{list-style:none}
  li{display:grid;grid-template-columns:16px 24px 1fr;gap:8px;align-items:start;padding:7px 0;border-bottom:1px solid var(--line)}
  li i{width:14px;height:14px;border:1.5px solid var(--dim);border-radius:3px;margin-top:4px}
  li b{color:var(--gold)}
  .closing{margin-top:18px;font-weight:700}
  .contact{margin-top:6px;color:var(--dim);display:flex;flex-wrap:wrap;gap:2px 18px;font-size:14px}
  @media (max-width:640px){.sheet{padding:20px 16px;margin:12px 0}h1{font-size:27px}}
  @page{size:A4;margin:0}
  @media print{body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.toolbar{display:none}.sheet{box-shadow:none;margin:0;max-width:none;width:210mm;height:296mm;overflow:hidden}}
</style>
</head>
<body>
<div class="toolbar"><a href="/playbook/">← ${esc(pb.title)}</a><button type="button" onclick="window.print()">Print / Save as PDF</button></div>
<main class="sheet">
  <h1>${esc(pb.checklist.title)}</h1>
  ${pb.checklist.stages.map((st) => `<h2>${esc(st.title)}</h2>
  <ol>${st.questions.map((q) => `<li><i></i><b>${++qNo}</b><span>${esc(q)}</span></li>`).join("")}</ol>`).join("\n  ")}
  <p class="closing">${esc(pb.checklist.closing)}</p>
  <p class="contact"><span>${esc(profile.name)}, ${esc(profile.headline)}</span><a href="${esc(bookHref)}">${esc(bookText)}</a><a href="${esc(profile.siteUrl)}/">${esc(shortUrl(profile.siteUrl))}</a></p>
</main>
</body>
</html>
`;

const pbDir = new URL("../playbook/", import.meta.url);
const checklistPath = new URL("../checklist.html", import.meta.url);
if (showPlaybook) {
  mkdirSync(pbDir, { recursive: true });
  writeFileSync(new URL("index.html", pbDir), playbookHtml);
  writeFileSync(checklistPath, checklistHtml);
} else {
  // Switched off: remove the generated pages so they are not published.
  rmSync(pbDir, { recursive: true, force: true });
  rmSync(checklistPath, { force: true });
}

writeFileSync(new URL("../index.html", import.meta.url), html);
writeFileSync(new URL("../trainer-profile.html", import.meta.url), trainerHtml);
writeFileSync(new URL("../resume-lines.html", import.meta.url), resumeHtml);
writeFileSync(new URL("../how-this-site-works.html", import.meta.url), caseHtml);
writeFileSync(new URL("../robots.txt", import.meta.url), robots);
writeFileSync(new URL("../feed.xml", import.meta.url), rss);
writeFileSync(new URL("../sitemap.xml", import.meta.url), sitemap);
console.log(`Built index.html (${updates.length} updates, ${projects.length} projects, ${(github.repos || []).length} repos), trainer-profile.html, resume-lines.html (${withLines.length} lines), feed.xml, sitemap.xml`);
console.log(`Also built how-this-site-works.html and robots.txt. Analytics: ${profile.goatcounterCode ? "on (" + profile.goatcounterCode + ")" : "off (goatcounterCode is empty)"}`);
if (!hasTimes) console.log('Note: case-study.json timeSaved.before/after are empty, so the "Time saved" section is hidden.');
if (!existsSync(new URL("../og-image.png", import.meta.url))) console.log("Note: og-image.png is missing. Run: npm run og-image");
if (!tpReady) console.log(`Note: ${tpUrl || "trainerProfileUrl"} not found, so the "Download trainer profile (PDF)" link is hidden. Save the PDF, then rebuild.`);
console.log(`Playbook: ${pb.live ? "live" : showPlaybook ? "preview only (run npm run build before committing)" : "off (playbook.live is false)"}`);
