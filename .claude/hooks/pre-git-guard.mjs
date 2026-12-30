import { readFileSync } from "node:fs";
import { ghGuardDecision } from "../../src/ghGuard.mjs";
import { pushGuardMatch } from "../../src/pushGuard.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input?.tool_input?.command ?? "";

// Keep bootstrap commands usable before the worktree's dependencies are installed.
const maybeGitPush = command.includes("git") && command.includes("push");
const maybeGh = /\bgh\b/.test(command);
if (!maybeGitPush && !maybeGh) process.exit(0);

/** @param {string} message */
function block(message) {
  console.error(message);
  process.exit(2);
}

const blockPush = () =>
  block("BLOCKED: never push directly to main or force-push. Push your feature branch and open a PR.");
const blockMerge = () => block("BLOCKED: never merge PRs. Stop at the human merge gate.");
const blockOpaqueGraphql = () =>
  block(
    "BLOCKED: opaque GraphQL payloads cannot be checked against the merge gate. Pass inline -f query=...",
  );
const blockGh = () =>
  block(
    "BLOCKED: write to GitHub only through ./scripts/gh-sobreach.sh (or pnpm gh). It supplies the repo-local token, so never set GH_TOKEN yourself.",
  );

// Only the wrapper may write. Whether bare gh holds a good token cannot be read from a command, so it never may.
/** @param {string[]} args @param {boolean} throughWrapper */
function checkGh(args, throughWrapper) {
  const decision = ghGuardDecision(args);
  if (decision === "merge") blockMerge();
  if (decision === "opaque-graphql") blockOpaqueGraphql();
  if (decision === "write" && !throughWrapper) blockGh();
}

/** @param {string[]} words */
function checkCommand(words) {
  // Resolve the executable before interpreting any script arguments.
  const shell = /(^|\/)(sh|bash|zsh|dash|ksh)$/;
  const wrapped = /(^|\/)(env|sudo|timeout|command|exec)$/.test(words[0] ?? "");
  /** @param {string} word */
  const isGh = (word) => /(^|\/)gh$/.test(word);
  /** @param {string} word */
  const isGhWrapper = (word) => /(^|\/)gh-sobreach\.sh$/.test(word);
  if (/(^|\/)pnpm$/.test(words[0] ?? "") && (words[1] === "gh" || (words[1] === "run" && words[2] === "gh"))) {
    const rest = words[1] === "gh" ? words.slice(2) : words.slice(3);
    checkGh(rest, true);
    return;
  }
  const start = words.findIndex(
    (word, i) =>
      /(^|\/)git$/.test(word) ||
      ((i === 0 || wrapped) && (isGh(word) || word === "eval" || shell.test(word))) ||
      ((i === 0 || wrapped || shell.test(words[0] ?? "")) && isGhWrapper(word)),
  );
  const executable = words[start];
  if (!executable) return;
  if (executable === "eval") return checkScript(words.slice(start + 1).join(" "));
  if (shell.test(executable)) {
    const flag = words.findIndex((word, i) => i > start && /^-[a-z]*c[a-z]*$/i.test(word));
    const script = words[flag + 1];
    const next = words[start + 1];
    if (flag >= 0 && script) checkScript(script);
    else if (next && isGhWrapper(next)) checkGh(words.slice(start + 2), true);
    return;
  }
  if (isGh(executable) || isGhWrapper(executable)) {
    checkGh(words.slice(start + 1), isGhWrapper(executable));
    return;
  }

  let i = start + 1;
  for (;;) {
    const option = words[i];
    if (!option?.startsWith("-")) break;
    i++;
    if (["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env"].includes(option)) i++;
  }
  if (words[i] === "push" && pushGuardMatch(words.slice(i + 1))) blockPush();
}

// Parse without running input. Each command in a pipeline, list or substitution
// has its own argv, including quoted branch names and literal message arguments.
/** @type {typeof import("unbash")} */
let parser;

/** @param {import("unbash").SyntaxNode} node */
function hasDynamicExpansion(node) {
  let dynamic = false;
  /** @param {import("unbash").SyntaxNode} cur */
  const scan = (cur) => {
    if (cur.type.includes("Expansion") || cur.type.includes("Substitution")) {
      dynamic = true;
      return;
    }
    parser.forEachChild(cur, scan);
  };
  scan(node);
  return dynamic;
}

/** @param {import("unbash").Word} part */
function wordArgValue(part) {
  const value = part.value ?? "";
  if (hasDynamicExpansion(part)) {
    if (value.startsWith("query=")) return "query=@shell-expansion";
    if (/^(-[fF]|--(raw-field|field)=)query=/.test(value)) {
      return value.slice(0, value.indexOf("query=") + "query=".length) + "@shell-expansion";
    }
  }
  return value;
}

/** @param {import("unbash").SyntaxNode} node */
function visit(node) {
  if (node.type === "Command" && node.name) {
    checkCommand([node.name.value, ...node.suffix.filter((part) => part.type === "Word").map(wordArgValue)]);
  }
  parser.forEachChild(node, visit);
}

/** @param {string} text */
function checkScript(text) {
  const script = parser.parse(text);
  if (script.errors?.length) {
    if (/\bgit\b.*\bpush\b.*(\bmain\b|\bmaster\b|--force\b|-f\b)/s.test(text)) blockPush();
    if (/\bgh\b.*\b(pr\b.*\bmerge\b|pulls\/[^/\s]+\/merge|mergePullRequest|enablePullRequestAutoMerge)/s.test(text))
      blockMerge();
    if (/\bgh\b/.test(text)) blockGh();
  }
  visit(script);
}

try {
  parser = await import("unbash");
  checkScript(command);
} catch {
  console.error("BLOCKED: Git guard unavailable. Run pnpm install and check the command syntax.");
  process.exit(2);
}
