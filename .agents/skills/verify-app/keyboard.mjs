import { chromium } from "playwright-core";

export async function checkKeyboard(url, temp) {
  const browser = await chromium.launch({
    channel: "chrome",
    env: { ...process.env, HOME: temp, TMPDIR: temp },
  });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3000);
    const press = (key) => page.keyboard.press(key);
    const button = (name) => page.getByRole("button", { name, exact: true });
    const focused = (target) => target.and(page.locator(":focus")).waitFor();
    await page.goto(url);
    await button("Search").waitFor();
    for (const [query, command] of [["verify-app", "/verify-app"], ["test", "/tdd"]]) {
      await press("Control+k");
      await focused(page.getByRole("textbox"));
      await page.keyboard.type(query);
      await press("Enter");
      const dialog = page.getByRole("dialog", { name: command, exact: true });
      await focused(dialog.getByRole("button", { name: "Close" }));
      await press("Escape");
      await dialog.waitFor({ state: "hidden" });
      console.log(`Enter on "${query}" opened ${command}, Close stayed focused until Escape.`);
    }

    await button("Watch the film").focus();
    await press("Enter");
    const film = page.getByRole("dialog", { name: "Below the waterline", exact: true });
    await page.waitForFunction(() => document.querySelector("video")?.currentTime > 0.5);
    await focused(film.getByRole("button", { name: "Close" }));
    const video = await page.locator("video").elementHandle();
    await press("Escape");
    await film.waitFor({ state: "hidden" });
    await page.waitForFunction((element) => element.paused, video);
    await focused(button("Watch the film"));
    console.log("Enter on Watch the film played it. Escape stopped it and returned to the button.");

    await button("Workflow").click();
    await button("Review feedback").click();
    await focused(page.getByRole("heading", { name: "Review feedback" }));
    await press("Tab");
    await focused(button("Reset"));
    for (const [action, status] of [
      ["Request changes", "WIP draft"],
      ["Submit fix", "Fix submitted"],
      ["Start checks", "CI running"],
      ["Fail checks", "CI failed"],
      ["Submit another fix", "Fix submitted"],
      ["Start checks", "CI running"],
      ["Pass checks", "Merge decision"],
    ]) {
      await press("Tab");
      if (action === "Fail checks") {
        await focused(button("Pass checks"));
        await press("Tab");
      }
      await focused(button(action));
      await press("Enter");
      await focused(page.getByRole("heading", { name: status, exact: true }));
      console.log(`Tab → ${action} → Enter focused ${status}.`);
    }
  } finally {
    await browser.close();
  }
}
