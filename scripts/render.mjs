// Render one view of the site in headless Chromium and save its images.
// Usage: node scripts/render.mjs --view constellation [--size 2400] [--page constellation.html] [--query by=count]
//
// For each view it writes, under site/images/<view>/:
//   DATE.jpg         this week's image, compressed, kept for the archive
//   latest.png       full-quality copy of the newest image
//   DATE-thumb.jpg   small preview for the archive grid
//   latest-thumb.jpg small preview for the landing page
// and records DATE under <view> in site/images/index.json.
// Simulated data (service.json with "simulated": true) goes to site/images/demo/ only.
// Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const view = val("--view", "constellation");
const size = +val("--size", 2000);
const pageName = val("--page", `${view}.html`);
const extra = val("--query", "");
const quality = +val("--quality", 88);
const thumbWidth = +val("--thumb", 640);
const siteDir = path.resolve("site");
const imgDir = path.join(siteDir, "images");

// Minimal static server so fetch("data/service.json") works
const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png" };
const server = http.createServer((req, res) => {
  const p = path.join(siteDir, decodeURIComponent(new URL(req.url, "http://x").pathname));
  fs.readFile(p.endsWith("/") ? p + "index.html" : p, (err, buf) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" });
    res.end(buf);
  });
}).listen(0);
const port = server.address().port;

const data = JSON.parse(fs.readFileSync(path.join(siteDir, "data/service.json"), "utf8"));
const date = data.snapshot_date;
const demo = flag("--demo") || data.simulated;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: size, height: size } });
const query = `render=1&size=${size}` + (extra ? `&${extra}` : "");
await page.goto(`http://localhost:${port}/${pageName}?${query}`);
await page.waitForFunction(() => window.__done === true, null, { timeout: 120000 });
const canvas = page.locator("#c");

if (demo) {
  const out = path.join(imgDir, "demo", `${view}-${date}.png`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await canvas.screenshot({ path: out });
  console.log("wrote", out);
} else {
  const dir = path.join(imgDir, view);
  fs.mkdirSync(dir, { recursive: true });
  const png = await canvas.screenshot({ path: path.join(dir, "latest.png") });
  await canvas.screenshot({ path: path.join(dir, `${date}.jpg`), type: "jpeg", quality });

  // Thumbnail: draw the PNG at thumbnail width in a blank page and capture it
  const thumb = await browser.newPage({ viewport: { width: thumbWidth, height: thumbWidth } });
  await thumb.setContent(`<body style="margin:0"><img id="t" style="display:block;width:${thumbWidth}px"
    src="data:image/png;base64,${png.toString("base64")}"></body>`);
  await thumb.waitForFunction(() => document.getElementById("t").complete);
  await thumb.locator("#t").screenshot({ path: path.join(dir, `${date}-thumb.jpg`), type: "jpeg", quality: 85 });
  fs.copyFileSync(path.join(dir, `${date}-thumb.jpg`), path.join(dir, "latest-thumb.jpg"));

  // Record the date for this view in the archive index
  const idxPath = path.join(imgDir, "index.json");
  let idx = fs.existsSync(idxPath) ? JSON.parse(fs.readFileSync(idxPath, "utf8")) : {};
  if (Array.isArray(idx)) idx = { constellation: idx }; // older format: constellation dates only
  idx[view] = [...new Set([...(idx[view] || []), date])].sort();
  fs.writeFileSync(idxPath, JSON.stringify(idx, null, 1) + "\n");
  console.log("wrote", dir, date);
}

await browser.close();
server.close();
