import { readFileSync } from "node:fs";
import { ghGuardDecision } from "../../src/ghGuard.mjs";
import { pushGuardMatch } from "../../src/pushGuard.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input?.tool_input?.command ?? "";

// Keep bootstrap commands usable before the worktree's dependencies are installed.
const maybeGitPush = command.includes("git") && command.includes("push");
const maybeGh = /\bgh\b/.test(command);
if (!maybeGitPush && !maybeGh) process.exit(0);

const TOKEN_NAME = /^(GH_TOKEN|GITHUB_TOKEN)=/;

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
    "BLOCKED: global gh is not a collaborator on sobreach/stacked. Use ./scripts/gh-sobreach.sh (repo-local .git/sobreach-token) instead of bare gh.",
  );

/** @param {string[]} args @param {boolean} hasToken */
function checkGh(args, hasToken) {
  const decision = ghGuardDecision(args);
  if (decision === "merge") blockMerge();
  if (decision === "opaque-graphql") blockOpaqueGraphql();
  if (decision === "write" && !hasToken) blockGh();
}

/** @param {string[]} prefixWords @param {boolean} inherited */
function resolveEnvToken(prefixWords, inherited) {
  let hasToken = inherited;
  for (let i = 0; i < prefixWords.length; i++) {
    const word = prefixWords[i] ?? "";
    if (word === "-i" || word === "--ignore-environment") {
      hasToken = false;
    } else if (word === "-u" || word === "--unset") {
      const name = prefixWords[++i] ?? "";
      if (name === "GH_TOKEN" || name === "GITHUB_TOKEN") hasToken = false;
    } else if (word === "--unset=GH_TOKEN" || word === "--unset=GITHUB_TOKEN") {
      hasToken = false;
    } else if (TOKEN_NAME.test(word)) {
      hasToken = word.slice(word.indexOf("=") + 1).length > 0;
    }
  }
  return hasToken;
}

/** @param {string[]} words @param {boolean} hasToken */
function checkCommand(words, hasToken) {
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
  const envHasToken = resolveEnvToken(words.slice(0, start), hasToken);
  if (executable === "eval") return checkScript(words.slice(start + 1).join(" "), envHasToken);
  if (shell.test(executable)) {
    const flag = words.findIndex((word, i) => i > start && /^-[a-z]*c[a-z]*$/i.test(word));
    const script = words[flag + 1];
    const next = words[start + 1];
    if (flag >= 0 && script) checkScript(script, envHasToken);
    else if (next && isGhWrapper(next)) checkGh(words.slice(start + 2), true);
    return;
  }
  if (isGh(executable) || isGhWrapper(executable)) {
    checkGh(words.slice(start + 1), envHasToken || isGhWrapper(executable));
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

/** @param {import("unbash").Assignment} part */
function assignmentTokenValue(part) {
  const text = part.text ?? "";
  if (!TOKEN_NAME.test(text)) return null;
  if (hasDynamicExpansion(part)) return "dynamic";
  return part.value?.type === "Word" ? part.value.value : "";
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

/** @param {import("unbash").SyntaxNode} node @param {{ hasToken: boolean }} state */
function visit(node, state) {
  if (node.type === "Command") {
    if (!node.name) {
      for (const part of node.prefix ?? []) {
        if (part.type !== "Assignment") continue;
        const val = assignmentTokenValue(part);
        if (val === "") state.hasToken = false;
      }
    } else {
      const args = node.suffix.filter((part) => part.type === "Word").map(wordArgValue);
      if (
        node.name.value === "unset" &&
        args.some((arg) => arg === "GH_TOKEN" || arg === "GITHUB_TOKEN")
      ) {
        state.hasToken = false;
      } else {
        let cmdHasToken = state.hasToken;
        for (const part of node.prefix ?? []) {
          if (part.type !== "Assignment") continue;
          const val = assignmentTokenValue(part);
          if (val !== null) cmdHasToken = val.length > 0;
        }
        checkCommand([node.name.value, ...args], cmdHasToken);
      }
    }
  }
  parser.forEachChild(node, (child) => visit(child, state));
}

/** @param {string} text @param {boolean} [hasToken] */
function checkScript(text, hasToken = false) {
  const script = parser.parse(text);
  if (script.errors?.length) {
    if (/\bgit\b.*\bpush\b.*(\bmain\b|\bmaster\b|--force\b|-f\b)/s.test(text)) blockPush();
    if (/\bgh\b.*\b(pr\b.*\bmerge\b|pulls\/[^/\s]+\/merge|mergePullRequest|enablePullRequestAutoMerge)/s.test(text))
      blockMerge();
    if (!hasToken && /\bgh\b/.test(text)) blockGh();
  }
  visit(script, { hasToken });
}

try {
  parser = await import("unbash");
  checkScript(command);
} catch {
  console.error("BLOCKED: Git guard unavailable. Run pnpm install and check the command syntax.");
  process.exit(2);
}
