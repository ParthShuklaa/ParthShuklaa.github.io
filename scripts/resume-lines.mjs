// Prints every project's ATS resume line, newest first (US-09).
import { readFileSync } from "node:fs";
const projects = JSON.parse(readFileSync(new URL("../data/projects.json", import.meta.url), "utf8"));
// In-progress projects have no resume line yet and are skipped.
projects
  .filter((p) => p.resumeLine)
  .sort((a, b) => b.shipped.localeCompare(a.shipped))
  .forEach((p) => console.log("- " + p.resumeLine));
