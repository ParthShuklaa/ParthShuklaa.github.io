// Exports og-image.png (1200x630) from scripts/og-image.html, filled with data/profile.json.
// Uses a locally installed Chrome or Edge in headless mode; no npm packages.
// Run: npm run og-image   (set CHROME_PATH if your browser is somewhere unusual)
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const profile = JSON.parse(readFileSync(root("data/profile.json"), "utf8"));
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The headline cert is the first certification; the stat is the first stat ("10,000+ professionals trained").
const values = {
  site: profile.siteUrl.replace(/^https?:\/\//, ""),
  name: profile.name,
  headline: profile.headline,
  stat: `${profile.stats[0].value} ${profile.stats[0].label.toLowerCase()}`,
  cert: profile.certifications[0].name,
};
const html = readFileSync(root("scripts/og-image.html"), "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => esc(values[k] ?? ""));

const candidates = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error("No Chrome or Edge found. Set CHROME_PATH to your browser's executable.");
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), "og-"));
const page = join(dir, "og.html");
const out = root("og-image.png");
writeFileSync(page, html);
try {
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1200,630", "--virtual-time-budget=8000", `--screenshot=${out}`, pathToFileURL(page).href,
  ], { stdio: "ignore" });
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// Check the PNG size from its header (width and height are bytes 16-23).
const png = readFileSync(out);
const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
if (w !== 1200 || h !== 630) {
  console.error(`og-image.png is ${w}x${h}, expected 1200x630`);
  process.exit(1);
}
console.log(`Saved og-image.png (${w}x${h}, ${Math.round(png.length / 1024)} KB) using ${browser}`);
