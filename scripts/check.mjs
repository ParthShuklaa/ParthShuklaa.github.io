// Validates the data files so a bad edit never breaks the live site.
import { readFileSync } from "node:fs";
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
const errors = [];
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
const isUrl = (u) => /^https?:\/\//.test(u);

const p = read("profile.json");
for (const k of ["name", "headline", "intro", "email", "siteUrl"]) if (!p[k]) errors.push(`profile.json: missing ${k}`);
// bookingUrl may be empty (the site then falls back to email), otherwise it must be an https link.
if (p.bookingUrl && !/^https:\/\//.test(p.bookingUrl)) errors.push("profile.json: bookingUrl must be empty or start with https://");
if (!p.trainer?.positioning || !p.trainer?.topics?.length || !p.trainer?.formats?.length) errors.push("profile.json: trainer needs positioning, topics and formats");
for (const v of p.trainer?.proofStats || []) if (!p.stats.some((s) => s.value === v)) errors.push(`profile.json: trainer.proofStats value "${v}" is not in stats`);
// GoatCounter code is the subdomain part of <code>.goatcounter.com; empty turns analytics off.
if (p.goatcounterCode && !/^[a-z0-9-]+$/.test(p.goatcounterCode)) errors.push("profile.json: goatcounterCode must be the code only (lowercase letters, digits, hyphens), not a URL");
if (!p.ogImageAlt) errors.push("profile.json: missing ogImageAlt");
// Learn hub (US-20): five skill cards plus the navigator, all deep links into Skill Switch.
if (p.learn) {
  if (!/^https:\/\//.test(p.learn.url || "")) errors.push("profile.json: learn.url must start with https://");
  if (!p.learn.navigator?.anchor || !p.learn.navigator?.label) errors.push("profile.json: learn.navigator needs label and anchor");
  (p.learn.skills || []).forEach((s, i) => {
    if (!/^[a-z0-9-]+$/.test(s.anchor || "")) errors.push(`profile.json: learn.skills[${i}].anchor must be lowercase-with-hyphens`);
    if (!s.title || !s.body) errors.push(`profile.json: learn.skills[${i}] needs title and body`);
  });
  if (!p.learn.skills?.length) errors.push("profile.json: learn.skills needs at least one skill");
  // Tutorial repo cards (US-25, US-26).
  (p.learn.tutorials || []).forEach((t, i) => {
    if (!t.title || !t.body) errors.push(`profile.json: learn.tutorials[${i}] needs title and body`);
    if (!/^https:\/\//.test(t.url || "")) errors.push(`profile.json: learn.tutorials[${i}].url must start with https://`);
  });
}
const cs = read("case-study.json");
for (const k of ["title", "description", "problem", "goal", "promptsUrl"]) if (!cs[k]) errors.push(`case-study.json: missing ${k}`);
if (!cs.copyThis?.length) errors.push("case-study.json: copyThis needs at least one item");
// Resume line format: <Project> | <stack> | <Mon YYYY> | <repo link> – <problem, what it does, one measurable detail>
const RESUME_LINE = /^[^|]+ \| [^|]+ \| (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \| \S+ – .+$/;
read("updates.json").forEach((u, i) => {
  if (!isDate(u.date)) errors.push(`updates.json[${i}]: bad date`);
  if (!isUrl(u.url)) errors.push(`updates.json[${i}]: bad url`);
  if (!u.title || !u.summary) errors.push(`updates.json[${i}]: missing title or summary`);
});
read("projects.json").forEach((pr, i) => {
  if (pr.status === "in-progress") {
    // In-progress projects need start and target dates; shipped date and resume line come later.
    if (!isDate(pr.started)) errors.push(`projects.json[${i}]: bad started date`);
    if (!isDate(pr.target)) errors.push(`projects.json[${i}]: bad target date`);
  } else {
    if (!isDate(pr.shipped)) errors.push(`projects.json[${i}]: bad shipped date`);
    if (!pr.resumeLine) errors.push(`projects.json[${i}]: missing resumeLine`);
  }
  if (pr.resumeLine && !RESUME_LINE.test(pr.resumeLine)) errors.push(`projects.json[${i}]: resumeLine must be "<Project> | <stack> | <Mon YYYY> | <repo link> – <detail>"`);
  if (!/^p\d+$/.test(pr.id || "")) errors.push(`projects.json[${i}]: id must look like p01`);
  if (!isUrl(pr.repo)) errors.push(`projects.json[${i}]: bad repo url`);
  for (const k of ["title", "problem", "summary"]) if (!pr[k]) errors.push(`projects.json[${i}]: missing ${k}`);
});
// Skilling Playbook (US-31, US-32).
const pb = read("playbook.json");
if (typeof pb.live !== "boolean") errors.push("playbook.json: live must be true or false");
for (const k of ["navLabel", "ctaLabel", "title", "description", "opening", "idea"]) if (!pb[k]) errors.push(`playbook.json: missing ${k}`);
(pb.groups || []).forEach((g, i) => {
  if (!/^[a-z0-9-]+$/.test(g.id || "") || !g.title) errors.push(`playbook.json: groups[${i}] needs title and a lowercase-with-hyphens id`);
  (g.items || []).forEach((it, j) => {
    for (const k of ["dont", "do", "basis"]) if (!it[k]) errors.push(`playbook.json: groups[${i}].items[${j}] missing ${k}`);
    if (it.sourceUrl && !/^https:\/\//.test(it.sourceUrl)) errors.push(`playbook.json: groups[${i}].items[${j}].sourceUrl must start with https://`);
  });
});
const questions = (pb.checklist?.stages || []).flatMap((s) => s.questions || []);
if (!pb.checklist?.title || !pb.checklist?.closing) errors.push("playbook.json: checklist needs title and closing");
if (questions.length !== 12 || questions.some((q) => !q)) errors.push(`playbook.json: checklist needs 12 questions, found ${questions.filter(Boolean).length}`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Data files OK");
