import { readFileSync } from "node:fs";
import { evaluateCommand } from "../../src/commandGuard.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input?.tool_input?.command ?? "";

// Keep bootstrap commands usable before the worktree's dependencies are installed.
const maybeGitPush = command.includes("git") && command.includes("push");
const maybeGh = /\bgh\b/.test(command);
if (!maybeGitPush && !maybeGh) process.exit(0);

const messages = {
  push: "BLOCKED: never push directly to main or force-push. Push your feature branch and open a PR.",
  merge: "BLOCKED: never merge PRs. Stop at the human merge gate.",
  "opaque-graphql":
    "BLOCKED: opaque GraphQL payloads cannot be checked against the merge gate. Pass inline -f query=...",
  "bare-gh-write":
    "BLOCKED: write to GitHub only through ./scripts/gh-sobreach.sh (or pnpm gh). It supplies the repo-local token, so never set GH_TOKEN yourself.",
};

try {
  const parser = await import("unbash");
  const decision = evaluateCommand(command, parser);
  if (decision.status === "block") {
    console.error(messages[decision.reason]);
    process.exit(2);
  }
} catch {
  console.error("BLOCKED: Git guard unavailable. Run pnpm install and check the command syntax.");
  process.exit(2);
}
