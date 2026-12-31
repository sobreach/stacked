import { readFileSync } from "node:fs";
import { evaluateCommand } from "../../src/commandGuard.mjs";
import { GH_WRAPPER_MESSAGES } from "../../src/ghGuard.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input?.tool_input?.command ?? "";

// Keep bootstrap commands usable before the worktree's dependencies are installed.
const maybeGitPush = command.includes("git") && command.includes("push");
const maybeGh = /\bgh\b/.test(command);
if (!maybeGitPush && !maybeGh) process.exit(0);

const messages = {
  ...GH_WRAPPER_MESSAGES,
  push: "BLOCKED: never push directly to main or force-push. Push your feature branch and open a PR.",
  "bare-gh-write":
    "BLOCKED: write to GitHub only through ./scripts/gh-sobreach.sh (or pnpm gh). It supplies the repo-local token, so never set GH_TOKEN yourself.",
};

try {
  const parser = await import("unbash");
  const decision = evaluateCommand(command, parser, { wrapperPattern: /(^|\/)gh-sobreach\.sh$/ });
  if (decision.status === "block") {
    console.error(messages[decision.reason]);
    process.exit(2);
  }
} catch {
  console.error("BLOCKED: Command guard unavailable. Run pnpm install and check the command syntax.");
  process.exit(2);
}
