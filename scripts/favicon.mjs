// Exports favicon-32.png, apple-touch-icon.png (180x180) and favicon.ico from favicon.svg.
// Uses a locally installed Chrome or Edge in headless mode; no npm packages.
// Run: npm run favicon   (set CHROME_PATH if your browser is somewhere unusual)
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const svg = readFileSync(root("favicon.svg"), "utf8");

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

const dir = mkdtempSync(join(tmpdir(), "favicon-"));
const shoot = (size, file) => {
  const page = join(dir, `icon-${size}.html`);
  writeFileSync(page, `<!DOCTYPE html><html><body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg width="${size}" height="${size}" style="display:block" `)}</body></html>`);
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--default-background-color=00000000", `--window-size=${size},${size}`, `--screenshot=${root(file)}`, pathToFileURL(page).href,
  ], { stdio: "ignore" });
  const png = readFileSync(root(file));
  const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
  if (w !== size || h !== size) {
    console.error(`${file} is ${w}x${h}, expected ${size}x${size}`);
    process.exit(1);
  }
  return png;
};

try {
  const png32 = shoot(32, "favicon-32.png");
  shoot(180, "apple-touch-icon.png");
  // favicon.ico with one embedded 32x32 PNG (supported by every current browser).
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // image count
  header.writeUInt8(32, 6); // width
  header.writeUInt8(32, 7); // height
  header.writeUInt8(0, 8); // palette
  header.writeUInt8(0, 9); // reserved
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png32.length, 14); // image size
  header.writeUInt32LE(22, 18); // image offset
  writeFileSync(root("favicon.ico"), Buffer.concat([header, png32]));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`Saved favicon-32.png, apple-touch-icon.png and favicon.ico using ${browser}`);
