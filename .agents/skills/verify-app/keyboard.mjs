import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

export async function checkKeyboard(url, open) {
  const page = await open();
  const press = (key) => page.keyboard.press(key);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const focused = (target) => target.and(page.locator(":focus")).waitFor();
  await page.goto(url);
  await button("Search").waitFor();
  for (const [query, command] of [["verify-app", "/verify-app"], ["test", "/tdd"], ["/pr", "/pr"], ["sol-loop", "sol loop"]]) {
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
  await button("Playbooks").click();
  await button("Kill a Bug for Good").click();
  await button("Sandbox / Brutal Testing").click();
  await button("Tech").click();
  await page.getByText(/ephemeral Docker DB/).waitFor();
  await press("ArrowRight");
  await page.getByText("Step 2 of 5").waitFor();
  await press("ArrowLeft");
  await page.getByText(/ephemeral Docker DB/).waitFor();
  for (let i = 0; i < 4; i++) await press("ArrowRight");
  await button("Climb the Reverse Pyramid").click();
  await page.getByText("Layer 5 of 5").waitFor();
  for (let i = 0; i < 4; i++) await press("ArrowRight");
  await page.getByText(/Brand Grams/).waitFor();
  await button("/codebase-design").click();
  await focused(button("Close"));
  await press("Escape");
  await focused(button("/codebase-design"));
  await button("Back to Playbooks").click();
  await page.getByText("Step 5 of 5").waitFor();
  console.log("Keyboard crossed all five layers, opened a skill and returned to bug step 5.");

  await button("Setup guide").click();
  const link = page.getByRole("link", { name: "Download Starter Pack" });
  const download = page.waitForEvent("download");
  await link.click();
  const file = await download;
  assert.equal(file.suggestedFilename(), "stacked-starter.md");
  assert.deepEqual(readFileSync(await file.path()), readFileSync("public/stacked-starter.md"));
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await button("Copy Agent Kickoff Prompt").click();
  await page.getByText("Prompt copied").waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /approved Tier 1 changes/);
  console.log("Starter pack downloaded byte-for-byte and Tier 1 kickoff copied.");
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
}
