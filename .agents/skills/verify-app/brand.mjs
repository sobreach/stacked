import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const views = ["Architecture", "Workflow", "Skill library", "Setup guide"];
const tools = ["Worktree ports", "Push tester", "PR pushback"];
const widths = [320, 390, 768, 1440];

// Runs in the page. Lists visible text below WCAG AA and, with ring set, a weak or missing focus ring.
function lowContrast({ ring }) {
  const parse = (color) => (color.match(/[\d.]+/g) ?? []).map(Number);
  const luminance = (rgb) => {
    const [r, g, b] = rgb.slice(0, 3).map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };
  const ancestors = (element) => (element ? [element, ...ancestors(element.parentElement)] : []);
  const backdrop = (element) =>
    ancestors(element)
      .map((node) => parse(getComputedStyle(node).backgroundColor))
      .find((color) => color.length === 3) ?? [255, 255, 255];
  if (ring) {
    const focused = document.activeElement;
    if (!focused || focused === document.body) return [];
    const name = focused.getAttribute("aria-label") ?? focused.textContent;
    const target = ancestors(focused).find((node) => {
      const { outlineStyle, outlineWidth } = getComputedStyle(node);
      return outlineStyle !== "none" && parseFloat(outlineWidth) >= 2;
    });
    if (!target) return [`${name} has no focus ring`];
    const { outlineColor, outlineOffset } = getComputedStyle(target);
    const behind = parseFloat(outlineOffset) < 0 ? target : target.parentElement;
    const value = ratio(parse(outlineColor), backdrop(behind));
    return value < 3 ? [`${name} focus ring ${value.toFixed(2)}`] : [];
  }
  const failures = [];
  const check = (text, element, color) => {
    if (!text || !element.checkVisibility() || element.closest("svg, script, :disabled")) return;
    const value = ratio(parse(color), backdrop(element));
    if (value < 4.5) failures.push(`${text.slice(0, 40)} ${value.toFixed(2)}`);
    if (ancestors(element).some((node) => getComputedStyle(node).opacity !== "1"))
      failures.push(`${text.slice(0, 40)} is faded`);
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    check(walker.currentNode.textContent.trim(), element, getComputedStyle(element).color);
  }
  for (const field of document.querySelectorAll("input, textarea")) {
    check(field.placeholder, field, getComputedStyle(field, "::placeholder").color);
    check(field.value, field, getComputedStyle(field).color);
  }
  return failures;
}

async function checkIcons(page, base) {
  const icons = await page.locator('link[rel~="icon"], link[rel="apple-touch-icon"]').evaluateAll((links) =>
    Promise.all(
      links.map(async (link) => {
        const response = await fetch(link.href);
        const type = response.headers.get("content-type");
        const image = new Image();
        image.src = link.href;
        await image.decode();
        return `${response.status} ${new URL(link.href).pathname} ${type} ${image.naturalWidth}`;
      }),
    ),
  );
  const svgPrefix = `200 ${base}favicon.svg image/svg+xml`;
  assert.deepEqual(
    icons.map((icon) => (icon.startsWith(svgPrefix) ? svgPrefix : icon)),
    [
      svgPrefix,
      `200 ${base}favicon-32.png image/png 32`,
      `200 ${base}apple-touch-icon.png image/png 180`,
    ],
  );
  console.log("Favicon, PNG fallback and home screen icon loaded.");
}

export async function checkBrand(url, temp) {
  const rawBase = new URL(url).pathname;
  const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
  const browser = await chromium.launch({
    channel: "chrome",
    env: { ...process.env, HOME: temp, TMPDIR: temp },
  });
  try {
    for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
      const page = await browser.newPage({ colorScheme, reducedMotion: "reduce" });
      page.setDefaultTimeout(3000);
      const broken = [];
      page.on("response", (response) => {
        if (response.status() >= 400) broken.push(`${response.status()} ${response.url()}`);
      });
      page.on("requestfailed", (request) => {
        broken.push(`FAILED ${request.url()} (${request.failure()?.errorText ?? "unknown"})`);
      });
      await page.goto(url);
      const button = (name) => page.getByRole("button", { name, exact: true });
      await button(colorScheme === "dark" ? "Light mode" : "Dark mode").waitFor();
      if (colorScheme === "light") await checkIcons(page, base);
      const inspect = async (name) => {
        const failures = await page.evaluate(lowContrast, { ring: false });
        const controls = await page.locator("button:enabled, input, textarea").count();
        for (let i = 0; i <= controls; i++) {
          await page.keyboard.press("Tab");
          failures.push(...(await page.evaluate(lowContrast, { ring: true })));
        }
        assert.deepEqual([...new Set(failures)], [], `${name} in ${colorScheme}`);
        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 });
          const content = await page.evaluate(() => document.documentElement.scrollWidth);
          assert.ok(content <= width, `${name} is ${content}px wide at ${width}px`);
        }
      };
      for (const view of views) {
        await page.locator("nav").getByRole("button", { name: view }).click();
        await inspect(view);
        if (view !== "Workflow") continue;
        for (const tool of tools) {
          await button(tool).click();
          await inspect(tool);
        }
      }
      await button("Search").click();
      await inspect("Search window");
      await page.getByRole("textbox").fill("verify-app");
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name: "Prove runtime behavior" }).waitFor();
      await inspect("Skill window");
      assert.deepEqual(broken, [], `Broken network requests in ${colorScheme}`);
      await page.close();
      console.log(`Text contrast, every focus ring and four widths passed in ${colorScheme}.`);
    }
  } finally {
    await browser.close();
  }
}
