import assert from "node:assert/strict";
import { chromium } from "playwright-core";

// Runs in the page. Names every control, card and label that moved or resized since the last call.
function moved() {
  const before = window.boxes ?? new Map();
  window.boxes = new Map();
  const found = [];
  for (const element of document.querySelectorAll(
    "main button, main .panel, main .node-label, main h2",
  )) {
    const box = element.getBoundingClientRect();
    if (!box.width || element.closest("[inert]")) continue;
    const now = [box.x + scrollX, box.y + scrollY, box.width, box.height];
    // A heading may change its own width with its words. It may not change place or height.
    if (element.tagName === "H2") now[2] = 0;
    window.boxes.set(element, now);
    const then = before.get(element);
    if (then?.some((value, i) => Math.abs(value - now[i]) > 0.5))
      found.push(
        `${element.innerText.trim().split("\n")[0]} ${then.map(Math.round)} to ${now.map(Math.round)}`,
      );
  }
  return found;
}

/** Clicks through every control that swaps content in place. Nothing that stays may move. */
export async function checkSteady(url, temp) {
  const browser = await chromium.launch({
    channel: "chrome",
    env: { ...process.env, HOME: temp, TMPDIR: temp },
  });
  const failures = [];
  async function check(width) {
    // A scrollbar takes 15px of the page on Linux and nothing on macOS. Take it here so both see the same wraps.
    const room = process.platform === "darwin" ? width - 15 : width;
    const page = await browser.newPage({
      viewport: { width: room, height: 900 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(3000);
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const press = async (name) => {
      await page.evaluate(moved);
      await page.locator("main").getByRole("button", { name, exact: true }).first().click();
      const found = await page.evaluate(moved);
      if (found.length) failures.push(`${width}px, ${name}: ${found.slice(0, 3).join("; ")}`);
    };
    const all = async (...names) => {
      for (const name of names) await press(name);
    };
    const open = (name) => page.locator("nav").getByRole("button", { name }).click();

    await all("Laptop", "Phone", "T3 Connect", "Desktop", "Build", "Debug", "Review");
    await all("Play walkthrough", ...Array(6).fill("Next node"), "Finish walkthrough");
    await open("Workflow");
    await all(...Array(5).fill("Next step"), "Start over");
    for (const layer of await page.locator(".pyramid button").allInnerTexts()) await press(layer);
    await press("Push tester");
    await all("Feature", "Main", "Master", "Force feature", "Force main", "Delete main");
    await press("Review feedback");
    await all("Request changes", "Submit fix", "Start checks", "Fail checks", "Submit another fix");
    await all("Start checks", "Pass checks", "Request changes", "Request changes again", "Reset");
    await page.close();
  }
  try {
    await Promise.all([320, 390, 440, 768, 1280, 1440].map(check));
  } finally {
    await browser.close();
  }
  assert.deepEqual(failures, [], "A click moved something that should stay still");
  console.log("Nothing that stays on screen moved or resized across six widths.");
}
