#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { build, preview } from "vite";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
// Ignore T3 orchestration checkpoint refs written by concurrent harness turns.
const refs = () =>
  git("show-ref", "--head")
    .split("\n")
    .filter((line) => !line.includes(" refs/t3/orchestration-v2/checkpoints/"))
    .join("\n");
const baseline = refs();
const run = new Date().toISOString().replaceAll(":", "-") + "-" + process.pid;
const keyboard = process.argv.includes("--keyboard");
// Verify the GitHub Pages subpath build locally and in CI.
if (keyboard) process.env.GITHUB_PAGES = "true";
const evidence = keyboard ? null : join("artifacts", "verify-app", run);
if (evidence) mkdirSync(evidence, { recursive: true });
function record(message) {
  console.log(message);
  if (evidence) appendFileSync(join(evidence, "server.log"), message + "\n");
}

const temp = mkdtempSync("node_modules/.stacked-");
const outDir = join(temp, "site");
// Vite can call process.exit() on SIGTERM before an async finally runs.
process.once("exit", () => {
  rmSync(temp, { recursive: true, force: true });
  record("Removed temporary build.");
  assert.ok(refs() === baseline, "Git refs changed during verification. Investigate before reporting.");
  record("Git refs unchanged (excluding T3 checkpoints).");
});
record(`Run ${run} at ${git("rev-parse", "HEAD")} · PID ${process.pid}\nBuild ${outDir}`);
if (evidence) record(`Evidence ${evidence}`);
let server;
try {
  await build({ build: { outDir }, logLevel: "warn" });
  server = await preview({
    build: { outDir },
    preview: { host: "127.0.0.1", port: 0, strictPort: true, headers: { "X-Stacked-Run": run } },
  });
  const { port } = server.httpServer.address();
  const base = server.config.base;
  if (keyboard || process.env.GITHUB_PAGES === "true") {
    assert.equal(base, "/stacked/", "GITHUB_PAGES=true must build with base /stacked/");
  }
  const url = `http://127.0.0.1:${port}${base}`;
  server.httpServer.prependListener("request", (req) => record(`${req.method} ${req.url}`));

  // Check the run marker and actual build bytes before giving the browser a URL.
  const index = readFileSync(join(outDir, "index.html"), "utf8");
  const script = index.match(/<script[^>]*src="([^"]+)"/)?.[1];
  assert.ok(index.includes("<title>Stacked · SoBreach</title>") && script?.startsWith(base));
  for (const file of [`${base}index.html`, script, `${base}stacked-starter.md`]) {
    const response = await fetch(new URL(file, url), { redirect: "error" });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-stacked-run"), run);
    assert.ok(
      Buffer.from(await response.arrayBuffer()).equals(
        readFileSync(join(outDir, file.slice(base.length))),
      ),
    );
  }
  const scriptBytes = readFileSync(join(outDir, script.slice(base.length)), "utf8");
  const pack = readFileSync(join(outDir, "stacked-starter.md"), "utf8");
  const leaked = /(gh-sobreach|sobreach-token|sqv-systems|squareV|\/work\/atlas\/|Stack Atlas)/i.exec(scriptBytes + pack);
  assert.equal(
    leaked,
    null,
    `Public build leaked private or legacy string "${leaked?.[0]}". Keep repo-private scripts and Stack Atlas paths out of src/.`,
  );
  const ready = `Doctor passed · ${url} · ${script}`;
  if (keyboard) {
    record(ready);
    process.env.TMPDIR = resolve(temp);
    const { withChrome } = await import("./browser.mjs");
    const { checkKeyboard } = await import("./keyboard.mjs");
    const { checkBrand } = await import("./brand.mjs");
    const { checkMotion } = await import("./motion.mjs");
    const { checkSteady } = await import("./steady.mjs");
    await withChrome(process.env.TMPDIR, async (open) => {
      for (const check of [checkKeyboard, checkBrand, checkMotion, checkSteady]) await check(url, open);
    });
  } else {
    const stopped = new Promise((stop) => process.once("SIGINT", stop));
    record(`${ready}\nStop with Ctrl-C after closing your preview tab.`);
    await stopped;
  }
} finally {
  await server?.close();
}
