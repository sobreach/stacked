import assert from "node:assert/strict";
import { chromium } from "playwright-core";

// Runs in the page before anything else. Gives it the scrollbar that Linux and Windows show, which macOS lays over the page.
function addScrollbar() {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync("html { overflow-y: scroll !important } ::-webkit-scrollbar { width: 15px; height: 15px }");
  document.adoptedStyleSheets = [sheet];
}

/**
 * Opens Chrome for the checks. `open` is the only way to get a page. Its scrollbar really takes 15px on every
 * machine, so a check asks for the window width it means and never does the sum itself.
 */
export async function withChrome(temp, check) {
  const browser = await chromium.launch({
    channel: "chrome",
    env: { ...process.env, HOME: temp, TMPDIR: temp },
    ignoreDefaultArgs: ["--hide-scrollbars"],
  });
  const open = async (options) => {
    const page = await browser.newPage(options);
    page.setDefaultTimeout(3000);
    await page.addInitScript(addScrollbar);
    return page;
  };
  try {
    const page = await open();
    await page.goto("data:text/html,<!doctype html><p style='height:9999px'>");
    const room = await page.evaluate(() => innerWidth - document.documentElement.clientWidth);
    assert.equal(room, 15, "The scrollbar must take 15px of every page");
    await page.close();
    await check(open);
  } finally {
    await browser.close();
  }
}
