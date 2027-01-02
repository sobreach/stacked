import assert from "node:assert/strict";

const views = ["Architecture", "Workflow", "Skills", "Setup guide"];
const widths = [320, 390, 768, 1440];

// Keep layout, layers and backgrounds intact while exposing the pixels behind the text.
export async function paintedSurface(page, hideText = false) {
  // Chrome drops the scrollbar while it captures a full page, so hold the width the live page has beside it.
  const room = await page.evaluate(() => document.documentElement.clientWidth);
  const mask = hideText
    ? "* { -webkit-text-fill-color: transparent !important; text-shadow: none !important; outline-color: transparent !important }"
    : "";
  const style = await page.addStyleTag({ content: `html { width: ${room}px } ${mask}` });
  try {
    if (hideText) await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    const capture = await page.screenshot({ fullPage: true, scale: "css" });
    return await page.evaluateHandle(async (encoded) => {
      const image = new Image();
      image.src = "data:image/png;base64," + encoded;
      await image.decode();
      const ctx = new OffscreenCanvas(image.width, image.height).getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0);
      return ctx;
    }, capture.toString("base64"));
  } finally {
    await style.evaluate((element) => element.remove());
  }
}

// Runs in the page. Lists visible text below WCAG AA and, with ring set, a weak or missing focus ring.
export function lowContrast({ ring, surface, introOnly, sampleAll }) {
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
  const sample = (x, y) =>
    Array.from(surface.getImageData(x + scrollX, y + scrollY, 1, 1).data);
  if (ring) {
    const focused = document.activeElement;
    if (!focused || focused === document.body) return [];
    // The browser draws its own ring on each control inside the player.
    if (focused.matches("video:not(:focus)")) return [];
    const name = focused.getAttribute("aria-label") ?? focused.textContent;
    const target = [focused.querySelector(".node-label"), ...ancestors(focused)].filter(Boolean).find((node) => {
      const { outlineStyle, outlineWidth } = getComputedStyle(node);
      return outlineStyle !== "none" && parseFloat(outlineWidth) >= 2;
    });
    if (!target) return [`${name} has no focus ring`];
    const { outlineColor, outlineOffset } = getComputedStyle(target);
    const behind = parseFloat(outlineOffset) < 0 ? target : target.parentElement;
    const color = parse(outlineColor);
    let value = ratio(color, backdrop(behind));
    // Sample the sides over the page, header, reading panels and inset controls.
    if (surface && (sampleAll || target.matches("nav button, .search, .primary, .outline, .zoom button, .copy"))) {
      const { left, right, top, height } = target.getBoundingClientRect();
      const gap = parseFloat(outlineOffset) + 1;
      const y = top + height / 2;
      value = Math.min(ratio(color, sample(left - gap, y)), ratio(color, sample(right + gap, y)));
    }
    if (surface && focused.matches(".node[aria-pressed=true]")) {
      const { left, right, top, bottom } = target.getBoundingClientRect();
      const gap = parseFloat(outlineOffset) + 1;
      const radius = parseFloat(getComputedStyle(target).borderRadius);
      for (let x = left + radius; x < right - radius; x++) {
        value = Math.min(value, ratio(color, sample(x, top - gap)), ratio(color, sample(x, bottom + gap)));
      }
      for (let y = top + radius; y < bottom - radius; y++) {
        value = Math.min(value, ratio(color, sample(left - gap, y)), ratio(color, sample(right + gap, y)));
      }
    }
    return value < 3 ? [`${name} focus ring ${value.toFixed(2)}`] : [];
  }
  const failures = [];
  const check = (text, element, color, node) => {
    if (!text || !element.checkVisibility() || element.closest("svg, script, :disabled")) return;
    const ink = parse(color);
    let value = ratio(ink, backdrop(element));
    if (surface && node) {
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        // A narrow streak can cross just the tops or bottoms of the letters.
        for (const line of introOnly ? [0.2, 0.5, 0.8] : [0.5]) {
          const y = rect.y + rect.height * line;
          for (let x = rect.left + 1; x < rect.right; x += 3) {
            value = Math.min(value, ratio(ink, sample(x, y)));
          }
        }
      }
    }
    if (value < 4.5) failures.push(`${text.slice(0, 40)} ${value.toFixed(2)}`);
    if (ancestors(element).some((ancestor) => getComputedStyle(ancestor).opacity !== "1"))
      failures.push(`${text.slice(0, 40)} is faded`);
  };
  const root = introOnly ? document.querySelector(".heading") : document.body;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    check(walker.currentNode.textContent.trim(), element, getComputedStyle(element).color, walker.currentNode);
  }
  for (const field of root.querySelectorAll("input, textarea")) {
    check(field.placeholder, field, getComputedStyle(field, "::placeholder").color);
    check(field.value, field, getComputedStyle(field).color);
  }
  return failures;
}

// Sample the rendered water just outside the device, clear of its label and artwork.
async function checkSelection(page, selected) {
  const current = page.getByRole("button", { pressed: true });
  assert.equal(await current.count(), 1);
  assert.equal(await current.getAttribute("aria-label"), selected);
  await page.getByRole("heading", { name: selected, exact: true }).waitFor();
  const nodes = ["Desktop", "Build", "Review", "Phone"];
  const regions = await Promise.all(nodes.map((name) =>
    page.getByRole("button", { name, exact: true }).boundingBox(),
  ));
  const surface = await paintedSurface(page);
  const lit = await surface.evaluate((ctx, boxes) => {
    return boxes.map(({ x, y, width, height }) => {
      const data = ctx.getImageData(x + width, y + height * 0.58 + scrollY, 30, height * 0.42).data;
      let amber = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] > data[i + 2] + 60) amber++;
      }
      return amber > 12;
    });
  }, regions);
  await surface.dispose();
  assert.deepEqual(nodes.filter((_, i) => lit[i]), [selected], "Only the current node reflects amber");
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

// Hold the module so we can see the shell before React can correct a wrong first paint.
export async function openShell(page, url, expected) {
  let scheme;
  await page.route("**/*.js", async (route) => {
    await page.waitForFunction(() => document.body && document.querySelector("link[rel=stylesheet]")?.sheet);
    scheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    await route.continue();
  }, { times: 1 });
  await page.goto(url);
  assert.equal(scheme, expected, "Appearance before the app starts");
}

export async function checkBrand(url, open) {
  const rawBase = new URL(url).pathname;
  const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
  for (const colorScheme of /** @type {const} */ (["light", "dark"])) {
    const page = await open({ colorScheme, reducedMotion: "reduce" });
    const broken = [];
    page.on("response", (response) => {
      if (response.status() >= 400) broken.push(`${response.status()} ${response.url()}`);
    });
    page.on("requestfailed", (request) => {
      // Closing the film cancels the rest of its download. A missing film still fails on its response.
      if (request.resourceType() === "media" && request.failure()?.errorText === "net::ERR_ABORTED") return;
      broken.push(`FAILED ${request.url()} (${request.failure()?.errorText ?? "unknown"})`);
    });
    await openShell(page, url, "dark");
    const button = (name) => page.getByRole("button", { name, exact: true });
    await button("Light mode").waitFor();
    if (colorScheme === "light") {
      await button("Light mode").click();
      await page.waitForLoadState("networkidle");
      await openShell(page, url, "light");
    }
    await button(colorScheme === "dark" ? "Light mode" : "Dark mode").waitFor();
    if (colorScheme === "light") await checkIcons(page, base);
    const inspect = async (name) => {
      // Dialogs scroll independently, so page pixels only line up on the underlying views.
      const surface = (await page.getByRole("dialog").count()) ? null : await paintedSurface(page, true);
      const failures = await page.evaluate(lowContrast, { ring: false, surface });
      const controls = await page.locator("button:enabled, a[href], input, textarea").count();
      for (let i = 0; i <= controls; i++) {
        await page.keyboard.press("Tab");
        // A selected node can add a backing behind its ring to separate it from the reflection.
        const selected = await page.locator(".node[aria-pressed=true]:focus-visible").count();
        const painted = selected ? await paintedSurface(page, true) : surface;
        failures.push(...(await page.evaluate(lowContrast, { ring: true, surface: painted })));
        if (selected) await painted.dispose();
      }
      await surface?.dispose();
      assert.deepEqual([...new Set(failures)], [], `${name} in ${colorScheme}`);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const [content, room] = await page.evaluate(() => {
          const { scrollWidth, clientWidth } = document.documentElement;
          return [scrollWidth, clientWidth];
        });
        assert.ok(content <= room, `${name} is ${content}px wide with ${room}px of a ${width}px window`);
      }
    };
    await page.setViewportSize({ width: 1440, height: 960 });
    await checkSelection(page, "Desktop");
    await inspect("Architecture with Desktop");
    await page.setViewportSize({ width: 1440, height: 960 });
    for (const name of ["Build", "Review"]) {
      await button(name).click();
      await checkSelection(page, name);
    }
    await button("Search").click();
    await page.getByRole("textbox").fill("iphone");
    await page.keyboard.press("Enter");
    await checkSelection(page, "Phone");
    for (const view of views) {
      await page.locator("nav").getByRole("button", { name: view }).click();
      await inspect(view);
      // The horizon passes closest to page intros on tablets and short desktop windows.
      for (const width of [820, 1024]) {
        await page.setViewportSize({ width, height: 768 });
        const surface = await paintedSurface(page, true);
        const failures = await page.evaluate(lowContrast, { introOnly: true, surface });
        await surface.dispose();
        assert.deepEqual(failures, [], `${view} at ${width}px in ${colorScheme}`);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      if (view === "Setup guide") {
        for (const phase of ["Remote devices", "Repository", "Reboot recovery", "Docker & load", "Agent tiers"]) {
          await page.locator(".steps").getByRole("button", { name: new RegExp(phase) }).click();
          await inspect(phase);
        }
      }
      if (view !== "Workflow") continue;
      const toolLabels = (await page.locator(".tool-picker button").allInnerTexts())
        .map((label) => label.trim())
        .filter((label) => label !== "Commands");
      assert.ok(toolLabels.length >= 3, "Expected workflow simulator tabs");
      for (const tool of toolLabels) {
        await button(tool).click();
        await inspect(tool);
        if (tool === "Playbooks") {
          await button("Kill a Bug for Good").click();
          await button("Sandbox / Brutal Testing").click();
          await button("Tech").click();
          await inspect("Sandbox entry");
        }
      }
    }
    await page.locator("nav").getByRole("button", { name: "Architecture" }).click();
    await button("Watch the film").click();
    await inspect("Film window");
    await button("Close").click();
    await button("Search").click();
    await inspect("Search window");
    await page.getByRole("textbox").fill("verify-app");
    await page.keyboard.press("Enter");
    await page.getByRole("heading", { name: "Test the running app" }).waitFor();
    await inspect("Skill window");
    assert.deepEqual(broken, [], `Broken network requests in ${colorScheme}`);
    await page.close();
    console.log(`Text contrast, every focus ring and four widths passed in ${colorScheme}.`);
  }
}
