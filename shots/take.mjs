import { chromium } from "playwright";

const base = process.env.SHOTS_URL;
const shots = [
  ["home-1440", "/", 1440],
  ["home-390", "/", 390],
  ["planner-1440", "/trip-planner/", 1440],
  ["planner-390", "/trip-planner/", 390],
  ["contact-1440", "/contact/", 1440],
  ["contact-390", "/contact/", 390],
  ["privacy-1440", "/privacy/", 1440],
  ["terms-1440", "/terms/", 1440],
];

const browser = await chromium.launch();
for (const [name, path, width] of shots) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality: 72, fullPage: true });
  await page.close();
}
await browser.close();
console.log("shots written");
