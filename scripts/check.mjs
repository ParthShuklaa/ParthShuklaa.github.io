// Validates the data files so a bad edit never breaks the live site.
import { readFileSync } from "node:fs";
const read = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));
const errors = [];
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
const isUrl = (u) => /^https?:\/\//.test(u);

const p = read("profile.json");
for (const k of ["name", "headline", "intro", "email", "siteUrl"]) if (!p[k]) errors.push(`profile.json: missing ${k}`);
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
  if (!/^p\d+$/.test(pr.id || "")) errors.push(`projects.json[${i}]: id must look like p01`);
  if (!isUrl(pr.repo)) errors.push(`projects.json[${i}]: bad repo url`);
  for (const k of ["title", "problem", "summary"]) if (!pr[k]) errors.push(`projects.json[${i}]: missing ${k}`);
});
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Data files OK");
