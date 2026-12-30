---
name: verify-app
description: Drive the Stacked production web UI in a local browser, check real user journeys and collect runtime proof after changes or before handoff.
---

# Verify Stacked

## Launch

Run from this worktree root. Use the project Node and pnpm versions. With no dependencies, run `pnpm install --offline --frozen-lockfile` first. No account, database, API key, remote, or seed command is needed.

Run `.agents/skills/verify-app/serve.mjs` in its own interactive terminal. Keep the process handle. It builds the checkout with Vite into a new temporary directory and starts a production preview on an OS-assigned loopback port. Record the printed run ID, evidence directory and URL. Stop this process with Ctrl-C in Cleanup.

In T3, call `preview_status` first. Use `preview_open` with the printed port as an environment-port target, `reuseExistingTab=false` and the Incognito profile from status. Keep the returned tab ID on every action. Parallel runs need separate ports and tabs. Never borrow another tab or clear shared storage.

## Doctor

Wait for `Doctor passed`. The launcher checks the run header and byte-compares the served HTML and JavaScript with this build. To recheck identity, run `curl -fsSI "$URL"` with URL set to the printed loopback URL. Require HTTP 200 and a matching X-Stacked-Run value.

Take a fresh `preview_snapshot`. Require the `Stacked · SoBreach` title, System architecture heading, Mac mini details with `t3 up`, and working Workflow navigation. Check for load and runtime errors. A listener alone is insufficient. If identity or readiness fails, capture the failure and clean up before retrying.

## Drive

Read [the feature map](references/features/README.md) and the relevant cards. For a full sweep drive all mapped entry points. For a focused run report exactly which ones ran. Start from the clean launch unless a card specifies another state.

Use the snapshot accessibility tree to resolve each control. In the cards, **choose** means `preview_act` with action `click` and locator `aria-ref=` followed by that control's current ref. **Enter** means action `type` with `clear=true` and the literal text. **Press** uses action `press` with the stated key and modifiers. Refresh refs after every snapshot. Observe state through snapshots and read-only browser checks. Never set application state directly. Keep push strings inside the simulated textbox.

## Evidence

Use the printed evidence directory under `artifacts/verify-app/`. Its server.log records the revision, build, checks, requests and cleanup. For each journey save the entry point, actions, actual results and pass/fail in a transcript. Save before and after accessibility trees and at least one screenshot with the app identity. Request `includeImage=true` on snapshots and write the returned PNG bytes inside this directory. Keep evidence local and out of commits.

Check persistence through a reload. For simulations compare the page's resource list before and after, inspect the server log for unexpected requests and confirm unchanged Git refs on exit. Report limits of those observations. Log blocked or skipped entries separately. A different entry cannot prove the skipped one.

## Cleanup

On success or failure close only the tab you opened with `t3_preview_close`. Stop the launcher with Ctrl-C in its terminal. It closes its listener and removes only its temporary build. Require `Removed temporary build.` and `Git refs unchanged.` in server.log. Confirm the port no longer serves this run, the printed build directory is gone and the evidence files are nonempty. Never remove the evidence as part of teardown.

## Automated checks

Local and CI `pnpm verify` run these checks. To repeat the Chrome checks alone, use `pnpm test:keyboard`. It runs the production doctor, drives installed Chrome through Playwright Core and closes automatically.

| Rule | Enforcement |
| --- | --- |
| Enter opens one search result and Escape closes it | Native form submission, Oxlint and Chrome |
| Tab reaches the next review action after each change | `FocusHeading` and Chrome through failure, retry and the human gate |
| Wrapped pushes and quoted messages receive distinct verdicts | Type-checked hook and paired JSON inputs in `Guard.test.ts` |
| Text meets 4.5:1 and every focus ring 3:1 in light and dark | `brand.mjs` checks computed colours and samples rendered backgrounds in Chrome |
| The first paint uses dark or the saved choice, and the selected node reflects amber | `brand.mjs` checks the initial shell and samples reflections after clicks and search |
| Pages fit 320, 390, 768 and 1440px without sideways scroll | `brand.mjs` in Chrome |
| Favicon, PNG fallback and home screen icon load | `brand.mjs` in Chrome |
| Motion uses only transform, opacity or colour, and none runs with reduced motion | `motion.mjs` drives every animated control in Chrome |
| A click never moves or resizes anything that stays on screen | `steady.mjs` compares boxes at six widths in Chrome |
| The page marker slides to its tab and map signals stay on their lines | `motion.mjs` in Chrome |
| The launcher removes its own build and checks Git refs | Synchronous exit cleanup in `serve.mjs` |
