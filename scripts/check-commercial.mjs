import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { build, preview } from "vite";
import { withChrome } from "../.agents/skills/verify-app/browser.mjs";
import { lowContrast, openShell, paintedSurface } from "../.agents/skills/verify-app/brand.mjs";

const widths = [320, 390, 768, 820, 1024, 1440];

async function checkOffer(page) {
  const offer = readFileSync("GLOSSARY.md", "utf8").split(/\n\s*\n/)
    .find(entry => entry.startsWith("**Founding Client offer**"));
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  const pitch = await page.locator(".hero").innerText();
  const price = await page.locator("#pricing").getByRole("heading", { level: 2 }).innerText();
  const errors = [];
  for (const [place, text] of [["GLOSSARY.md", offer], ["Search description", description], ["Hero", pitch]]) {
    if (!text?.includes("$4,500") || !text.includes("2–4 weeks")) errors.push(place);
  }
  if (!/\$4,500\s+flat/i.test(price)) errors.push("Pricing");
  assert.deepEqual(errors, [], "Match the Founding Client offer ($4,500 flat, 2–4 weeks) in the listed places");
}

async function checkLanguage(page) {
  const body = page.locator("body");
  const copy = [await body.innerText(), await body.ariaSnapshot()].join("\n");
  const rejected = copy.match(/\b(?:by hand|take the controls|release gates?)\b/gi) ?? [];
  assert.deepEqual([...new Set(rejected)], [],
    "Replace these phrases in SoBreach copy or accessible labels with a job or its business consequence");
}

async function checkHeadings(page) {
  const repeats = await page.getByRole("heading").evaluateAll(headings =>
    headings.filter(h => !h.matches(".hero h1") && [h, ...h.querySelectorAll("*")].some(el => {
      const { fontFamily, fontStyle } = getComputedStyle(el);
      return fontStyle !== "normal" && /(?:^|,\s*)serif$/i.test(fontFamily);
    })).map(h => h.innerText));
  assert.deepEqual(repeats, [], "Reserve italic serif for the SoBreach hero headline");
}

function checkRelease(outDir) {
  assert.deepEqual(readdirSync(outDir).sort(), ["assets", "index.html", "privacy"]);
  assert.deepEqual(readdirSync(join(outDir, "privacy")), ["index.html"]);
  const assets = readdirSync(join(outDir, "assets"));
  const staticFiles = assets.filter(name => !/\.(js|css)$/.test(name));
  const approved = [
    "public/favicon.svg",
    "commercial/josh.jpg",
    "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
    "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  ];
  const shipped = staticFiles.map(file => readFileSync(join(outDir, "assets", file)));
  assert.equal(shipped.length, approved.length);
  for (const path of approved) {
    const original = readFileSync(path);
    assert.ok(shipped.some(bytes => bytes.equals(original)), `Missing or changed asset: ${path}`);
  }
  for (const file of ["index.html", "privacy/index.html", ...assets.filter(f => /\.(js|css)$/.test(f)).map(f => "assets/" + f)]) {
    assert.doesNotMatch(
      readFileSync(join(outDir, file), "utf8"),
      /gh-sobreach|sobreach-token|sqv-systems|squareV|\/work\/atlas\/|Stack Atlas|below-the-waterline|\.scratch\//i,
    );
  }
}

async function inspect(page, label) {
  await page.evaluate(() => document.fonts.ready);
  await checkLanguage(page);
  await checkHeadings(page);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth - 15), label + " overflow");
  const surface = await paintedSurface(page, true);
  const failures = await page.evaluate(lowContrast, { surface });
  const controls = await page.locator("a:visible, button:visible:not(:disabled), input:visible:not(:disabled)").all();
  await controls[1].focus();
  await page.keyboard.press("Shift+Tab");
  for (const control of controls) {
    assert.ok(await control.evaluate(el => el === document.activeElement), label + " tab order");
    failures.push(...await page.evaluate(lowContrast, { surface, ring: true, sampleAll: true }));
    if (control !== controls.at(-1)) await page.keyboard.press("Tab");
  }
  await surface.dispose();
  assert.deepEqual(failures, [], label);
}

async function checkSite(open, url) {
  const event = "https://cal.com/sobreach/fit";
  const page = await open({ hasTouch: true, reducedMotion: "reduce", colorScheme: "light" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
  page.on("requestfailed", r => errors.push(r.url() + " " + r.failure()?.errorText));
  await page.route(target => target.origin !== new URL(url).origin, route => {
    const target = route.request().url();
    if (target === event) return route.fulfill({ contentType: "text/html", body: "Scheduling substitute" });
    return route.abort();
  });

  await openShell(page, url, "light");
  await page.getByRole("main").waitFor();
  await checkOffer(page);
  await page.getByRole("img", { name: "Josh Auman" }).evaluate(img => img.decode());

  const press = page.getByRole("region", { name: /quote press/i });
  const status = press.getByRole("status");
  const incLabor = press.getByRole("button", { name: /increase labor hours/i });
  const reset = press.getByRole("button", { name: /reset example values/i });
  const tear = press.getByRole("button", { name: /tear off estimate/i });
  const gateBtn = press.getByRole("button", { name: /test bad math|use margin/i });

  const boxes = () => page.locator("a:visible, button:visible, input:visible").evaluateAll(controls =>
    controls.map(c => {
      const { x, y, width, height } = c.getBoundingClientRect();
      return [Math.round(x), Math.round(y + scrollY), Math.round(width), Math.round(height)];
    }));
  const resources = () => page.evaluate(() => performance.getEntriesByType("resource").map(r => r.name));

  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    await inspect(page, `Home ${width}`);
    if (width <= 768) {
      const bounds = await press.boundingBox();
      assert.ok(bounds && Math.abs(2 * bounds.x + bounds.width - (width - 15)) < 1, `Quote Press off center at ${width}`);
      assert.equal(await press.locator(".cord").isVisible(), false);
      assert.equal(await press.evaluate(el => getComputedStyle(el).transform), "none");
    }
    const before = await boxes();
    const requests = await resources();

    await incLabor.tap();
    assert.match(await status.textContent(), /\$866\.67.*Cost \$650/);
    await reset.tap();
    assert.match(await status.textContent(), /\$800\.00.*Cost \$600/);

    await gateBtn.press("Enter");
    assert.ok(await gateBtn.evaluate(el => el === document.activeElement));
    assert.match(await status.textContent(), /Quote blocked.*\$750\.00.*Margin gives \$800.*lose \$50 in profit/i);
    assert.equal(await tear.isDisabled(), true);
    assert.deepEqual(await boxes(), before, `Testing bad math moved controls at ${width}`);
    await inspect(page, `Blocked ${width}`);

    await gateBtn.tap();
    assert.match(await status.textContent(), /Job estimate.*\$800\.00/i);
    assert.equal(await tear.isDisabled(), false);
    assert.deepEqual(await resources(), requests, "Quote Press made a network request");

    const files = page.getByRole("group", { name: "Sample tools" });
    for (const [button, heading] of [
      ["Crew board", "Daily crew and job board"],
      ["Approvals", "Purchase approvals"],
      ["Follow-ups", "Quote follow-ups"],
    ]) {
      const control = files.getByRole("button", { name: button });
      if (button === "Crew board") await control.press("Enter");
      else await control.tap();
      assert.equal(await control.getAttribute("aria-pressed"), "true");
      assert.equal(await page.getByRole("heading", { name: heading }).isVisible(), true);
      await checkLanguage(page);
      await checkHeadings(page);
      assert.deepEqual(await boxes(), before, `Changing files shifted the page at ${width}`);
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0, "Reduced motion");
    }
  }

  await page.setViewportSize({ width: 1024, height: 800 });
  await tear.click();
  const dialog = page.getByRole("dialog", { name: /job estimate/i });
  await dialog.waitFor();
  await checkLanguage(page);
  await checkHeadings(page);
  assert.match(await dialog.textContent(), /\$800\.00/);
  await page.keyboard.press("Shift+Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), "Print / Save PDF");
  await page.emulateMedia({ media: "print" });
  assert.equal(await dialog.isVisible(), true, "Estimate dialog must remain visible in print media");
  assert.equal(await page.locator("#root").isVisible(), false, "Background page must hide in print media");
  await page.emulateMedia({ media: "screen" });
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.ok(await tear.evaluate(el => el === document.activeElement), "Closing estimate dialog must restore focus to Tear off estimate");

  await page.getByRole("link", { name: "Privacy" }).first().click();
  assert.equal(page.url(), url + "privacy/");
  await page.getByRole("heading", { name: /Privacy/i, level: 1 }).waitFor();
  await page.waitForLoadState("networkidle");
  await openShell(page, url + "privacy/", "light");
  await page.waitForLoadState("networkidle");
  await page.reload();
  await page.getByRole("heading", { name: /Privacy/i, level: 1 }).waitFor();
  await page.waitForLoadState("networkidle");
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    await inspect(page, `Privacy ${width}`);
  }

  await page.getByRole("link", { name: "Back to SoBreach" }).click();
  assert.equal(page.url(), url);
  await page.getByRole("heading", { level: 1, name: /build one tool/i }).waitFor();
  const calls = page.locator(`a[href="${event}"]`);
  const count = await calls.count();
  assert.equal(count, 4, "Expected header + 3 page booking links");
  for (let n = 0; n < count; n++) {
    await page.waitForLoadState("networkidle");
    await calls.nth(n).click();
    await page.getByText("Scheduling substitute").waitFor();
    assert.equal(page.url(), event);
    await page.goBack({ waitUntil: "networkidle" });
  }

  assert.deepEqual(errors, []);
  await page.close();
  console.log("SoBreach commercial site passed both pages at six widths, Quote Press, markup check, tear-off dialog, sample files, reduced motion, focus, touch, and all booking links.");
}

const temp = mkdtempSync(resolve("node_modules/.commercial-"));
const outDir = join(temp, "site");
const config = { configFile: "commercial/vite.config.ts", build: { outDir, emptyOutDir: true }, logLevel: "warn" };
let server;
try {
  await build(config);
  checkRelease(outDir);
  server = await preview({ ...config, preview: { host: "127.0.0.1", port: 0, strictPort: true } });
  process.env.TMPDIR = temp;
  await withChrome(temp, open => checkSite(open, server.resolvedUrls.local[0]));
} finally {
  await server?.close();
  rmSync(temp, { recursive: true, force: true });
}
