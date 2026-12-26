// The site's own end-to-end gate, run by verify_live on the deployed copy in
// Chromium and WebKit. It drives the two tools and the contact form the way
// a visitor does and prints one VERIFY_LIVE line; it exits non-zero when any
// check fails.
import { chromium, webkit } from "playwright";
import { readFileSync } from "node:fs";

const base = process.env.SHIPSITE_URL;
const browserKind = process.env.SHIPSITE_BROWSER || "chromium";
const results = { controls: [], downloads: [], share: { ok: false }, overflow: [], consoleErrors: [], failedRequests: [] };

function record(name, ok, detail) {
  results.controls.push({ name, ok, detail });
  if (!ok) process.exitCode = 1;
}

function expectText(haystack, needles, label) {
  const missing = needles.filter((needle) => !haystack.includes(needle));
  record(label, missing.length === 0, missing.length ? `missing: ${missing.join(" | ")}` : needles.join(" + "));
}

async function newPage(browser, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  page.on("console", (message) => {
    const text = message.text();
    if (message.type() === "error" && !text.includes("[Report Only]") && !text.includes("delivered in report-only mode")) {
      results.consoleErrors.push(text.slice(0, 200));
    }
  });
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (url.origin === baseOrigin && response.status() >= 400) {
      results.failedRequests.push(`${response.status()} ${url.pathname}`);
    }
  });
  page.on("requestfailed", (request) => {
    const url = new URL(request.url());
    if (url.origin !== baseOrigin) return;
    // An ERR_ABORTED while the page is closing is the browser cutting an
    // in-flight RSC prefetch or the telemetry sink probe at teardown — the
    // same URL served 200 earlier. Failures on a live page are all recorded.
    if (page.__closing && request.failure()?.errorText === "net::ERR_ABORTED") return;
    results.failedRequests.push(`failed ${url.pathname} ${request.failure()?.errorText ?? "unknown"}`);
  });
  return { context, page };
}

/** Settle every page of a context, flag it closing, then close: in-flight
 * prefetches and the sink probe end cleanly; aborts at close are the
 * teardown's own, not a visitor's failed request. */
async function settleAndClose(context) {
  await Promise.all(context.pages().map((page) => page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {})));
  for (const page of context.pages()) page.__closing = true;
  await context.close();
}

const baseOrigin = new URL(base).origin;
const browser = browserKind === "webkit" ? await webkit.launch() : await chromium.launch();

// — the visa checker —
{
  const { context, page } = await newPage(browser, { viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });

  const home = JSON.parse(readFileSync(new URL("../content/home.json", import.meta.url), "utf8"));
  const h1 = await page.locator("h1").first().textContent();
  record("home h1", Boolean(h1 && (h1 ?? "").trim() === home.h1), (h1 ?? "").slice(0, 60));

  const toolRoot = page.locator('[data-capability="visa-checker"]');
  record("checker root", (await toolRoot.count()) === 1, "data-capability=visa-checker");
  record("checker opens filled", (await page.locator('[data-tool-input="passport-country"]').inputValue()) === "united-states"
    && (await page.locator('[data-tool-input="entry-mode"]').inputValue()) === "direct-30", "united-states + direct-30");

  const country = page.locator('[data-tool-input="passport-country"]');
  const mode = page.locator('[data-tool-input="entry-mode"]');
  const check = page.locator('[data-tool-action="check-passport"]');
  const output = toolRoot.locator("[data-tool-output]");

  await check.click();
  await page.waitForTimeout(650);
  expectText(await output.textContent(), ["No visa-free route for this passport", "not on the visa-free list", "240-hour rule", "Hainan", "25 November 2026"], "us direct-30 answer is honest");
  record("us stamp state", (await toolRoot.getAttribute("data-state")) === "success", "data-state=success");

  await country.selectOption("germany");
  await mode.selectOption("transit-240");
  await check.click();
  await page.waitForTimeout(650);
  expectText(await output.textContent(), ["240-hour visa-free transit", "10 days"], "germany transit-240 answer");

  await country.selectOption("india");
  await mode.selectOption("direct-30");
  await check.click();
  await page.waitForTimeout(650);
  expectText(await output.textContent(), ["not on the visa-free list", "25 November 2026"], "india honest answer");

  await mode.selectOption("direct-30");
  for (const [passport, extra] of [
    ["united-kingdom", ["British citizens"]],
    ["russia", []],
    ["canada", []],
  ]) {
    await country.selectOption(passport);
    await check.click();
    await page.waitForTimeout(650);
    expectText(await output.textContent(), ["30-day unilateral visa-free entry", "30 days", "31 December 2028", ...extra], `${passport} direct-30 policy expiry`);
  }

  await country.selectOption("india");
  await mode.selectOption("transit-240");
  await check.click();
  await page.waitForTimeout(650);
  expectText(await output.textContent(), ["not on the visa-free list"], "india transit-240 honest (India is on no exemption list)");

  await country.selectOption("");
  await check.click();
  await page.waitForTimeout(400);
  record("missing-country state", (await toolRoot.getAttribute("data-state")) === "error", "data-state=error");
  expectText(await output.textContent(), ["Choose your passport country"], "missing-country message");
  await settleAndClose(context);
}

// — the trip planner —
{
  const { context, page } = await newPage(browser, { viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}/trip-planner/`, { waitUntil: "networkidle" });
  const toolRoot = page.locator('[data-capability="trip-planner"]');
  const days = page.locator('[data-tool-input="days"]');
  const draft = page.locator('[data-tool-action="draft-trip"]');
  const output = toolRoot.locator("[data-tool-output]");

  record("planner opens filled", (await days.inputValue()) === "10", "days=10");

  await draft.click();
  await page.waitForTimeout(650);
  const tenDay = await output.textContent();
  expectText(tenDay, ["Beijing", "Shanghai", "Day 10"], "10-day plan");
  record("10-day state", (await toolRoot.getAttribute("data-state")) === "success", "data-state=success");

  await days.fill("30");
  await draft.click();
  await page.waitForTimeout(650);
  expectText(await output.textContent(), ["Chengdu", "Day 30"], "30-day plan");

  await days.fill("5");
  await draft.click();
  await page.waitForTimeout(400);
  record("range error state", (await toolRoot.getAttribute("data-state")) === "error", "data-state=error");
  expectText(await output.textContent(), ["between 10 and 30 days"], "range error message");

  await days.fill("");
  await draft.click();
  await page.waitForTimeout(400);
  record("empty-days not ready", (await draft.getAttribute("data-ready")) === "false"
    && ((await draft.textContent()) ?? "").includes("Enter your visa-free days")
    && (await toolRoot.getAttribute("data-state")) === "error"
    && (await output.textContent()).includes("Enter your visa-free days"), "data-ready=false, not-ready label, error state, message naming the missing field");

  // share link restores the plan in a fresh page
  const sharePage = await (await newPage(browser, { viewport: { width: 1440, height: 900 } })).page;
  await sharePage.goto(`${base}/trip-planner/?days=17`, { waitUntil: "networkidle" });
  await sharePage.waitForTimeout(900);
  expectText(await sharePage.locator('[data-capability="trip-planner"] [data-tool-output]').textContent(), ["Xi'an", "Day 17"], "share link restores 17-day plan");
  const shareHref = await sharePage
    .locator('[data-capability="trip-planner"] a[href*="days="]')
    .first()
    .getAttribute("href")
    .catch(() => null);
  const shareOk = Boolean(shareHref && shareHref.includes("/trip-planner/?days=17"));
  record("share link carries the day count", shareOk, shareHref ?? "no ?days= link under the draft");
  results.share.ok = shareOk;
  await settleAndClose(context);
  await settleAndClose(sharePage.context());
}

// — the contact form —
{
  const { context, page } = await newPage(browser, { viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}/contact/`, { waitUntil: "networkidle" });
  const form = page.locator("[data-shipsite-contact]");
  record("contact form", (await form.count()) === 1, "data-shipsite-contact");
  const send = form.locator('button[type="submit"]');
  const status = form.locator("[data-shipsite-status]");

  await page.locator('[name="name"]').fill("QA Visit");
  await page.locator('[name="email"]').fill("qa-visit@example.com");
  await page.locator('[name="message"]').fill("Testing the contact form end to end on the deployed copy.");
  await send.click();
  await page.waitForTimeout(1200);
  const successText = await status.textContent();
  record("contact success", Boolean(successText && successText.toLowerCase().includes("sent")), (successText ?? "").slice(0, 80));

  await page.locator('[name="message"]').fill("hi");
  await send.click();
  await page.waitForTimeout(600);
  const errorText = await status.textContent();
  record("contact error line", Boolean(errorText && errorText.length > 5), (errorText ?? "").slice(0, 80));
  await settleAndClose(context);
}

// — phone width: the loop still runs, nothing overflows —
{
  const { context, page } = await newPage(browser, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await page.addInitScript(() => { delete Navigator.prototype.gpu; });
  for (const path of ["/", "/trip-planner/", "/contact/", "/privacy/", "/terms/"]) {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    results.overflow.push({ path, px: overflow });
    if (overflow > 0) { record(`overflow ${path}`, false, `${overflow}px past 390`); process.exitCode = 1; }
  }
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await page.locator('[data-tool-input="passport-country"]').selectOption("germany");
  await page.locator('[data-tool-input="entry-mode"]').selectOption("transit-240");
  await page.locator('[data-tool-action="check-passport"]').click();
  await page.waitForTimeout(650);
  expectText(await page.locator('[data-capability="visa-checker"] [data-tool-output]').textContent(), ["240-hour visa-free transit", "10 days"], "phone checker answer");
  await settleAndClose(context);
}

await browser.close();
results.overflow = results.overflow.filter((entry) => entry.px > 0);
if (results.consoleErrors.length || results.failedRequests.length) process.exitCode = 1;
console.log("VERIFY_LIVE " + JSON.stringify(results));
