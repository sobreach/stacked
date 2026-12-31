import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { build, preview } from "vite";
import { withChrome } from "../.agents/skills/verify-app/browser.mjs";
import { lowContrast, openShell, paintedSurface } from "../.agents/skills/verify-app/brand.mjs";

const widths = [320, 390, 768, 820, 1024, 1440];

function checkRelease(outDir) {
  assert.deepEqual(readdirSync(outDir).sort(), ["assets", "index.html", "privacy"]);
  assert.deepEqual(readdirSync(join(outDir, "privacy")), ["index.html"]);
  const assets = readdirSync(join(outDir, "assets"));
  const staticFiles = assets.filter(name => !/\.(js|css)$/.test(name));
  const approved = [
    "public/favicon.svg", "commercial/josh.jpg", "src/assets/water.webp",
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
    assert.doesNotMatch(readFileSync(join(outDir, file), "utf8"),
      /gh-sobreach|sobreach-token|sqv-systems|squareV|\/work\/atlas\/|Stack Atlas|below-the-waterline|\.scratch\//i);
  }
}

async function inspect(page, label) {
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth - 15), label);
  const surface = await paintedSurface(page, true);
  const failures = await page.evaluate(lowContrast, { surface });
  const controls = await page.locator("button, a").all();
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
  for (const theme of ["dark", "light"]) {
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
    await openShell(page, url, "dark");
    if (theme === "light") {
      await page.getByRole("button", { name: "Light mode" }).click();
      await page.waitForLoadState("networkidle");
      await openShell(page, url, theme);
    }
    await page.getByRole("heading", { name: "$3,500" }).waitFor();
    await page.getByRole("img", { name: "Josh Auman" }).evaluate(img => img.decode());
    const result = page.getByRole("status");
    const units = n => page.getByRole("button", { name: n + " units" });
    const boxes = () => page.locator("a, button").evaluateAll(controls =>
      controls.map(c => {
        const { x, y, width, height } = c.getBoundingClientRect();
        return [x, y + scrollY, width, height];
      }));
    const resources = () => page.evaluate(() => performance.getEntriesByType("resource").map(r => r.name));
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await inspect(page, `Home ${width} ${theme}`);
      const before = await boxes();
      const requests = await resources();
      await units(3).press("Enter");
      assert.ok(await units(3).evaluate(el => el === document.activeElement));
      assert.match(await result.textContent(), /\$270.*\$300.*Hold.*\$30/);
      assert.deepEqual(await boxes(), before, "Changing quantity moved controls");
      await inspect(page, `Hold ${width} ${theme}`);
      await units(2).tap();
      assert.match(await result.textContent(), /\$180.*\$180.*Pass/);
      assert.deepEqual(await resources(), requests, "Simulation made a request");
    }
    await page.getByRole("link", { name: "Privacy" }).first().click();
    assert.equal(page.url(), url + "privacy/");
    await page.getByRole("heading", { name: "Privacy", exact: true }).waitFor();
    await page.waitForLoadState("networkidle");
    await openShell(page, url + "privacy/", theme);
    await page.waitForLoadState("networkidle");
    await page.reload();
    await page.getByRole("heading", { name: "Privacy", exact: true }).waitFor();
    await page.waitForLoadState("networkidle");
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await inspect(page, `Privacy ${width} ${theme}`);
    }
    await page.getByRole("link", { name: "Back to SoBreach" }).click();
    assert.equal(page.url(), url);
    for (const n of [0, 1]) {
      await page.waitForLoadState("networkidle");
      await page.getByRole("link", { name: /Book a free/ }).nth(n).click();
      await page.getByText("Scheduling substitute").waitFor();
      assert.equal(page.url(), event);
      await page.goBack({ waitUntil: "networkidle" });
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`SoBreach ${theme} passed both pages at six widths, quote, focus, touch and both booking links.`);
  }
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
