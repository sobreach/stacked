import { readFileSync } from "node:fs";
import { pushGuardMatch } from "../../src/pushGuard.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input?.tool_input?.command ?? "";

// Keep bootstrap commands usable before the worktree's dependencies are installed.
const maybeGitPush = command.includes("git") && command.includes("push");
const maybeGh = /\bgh\b/.test(command);
if (!maybeGitPush && !maybeGh) process.exit(0);

/** @type {Record<string, Set<string>>} */
const GH_READS = {
  pr: new Set(["view", "list", "status", "checks", "diff", "checkout"]),
  issue: new Set(["view", "list", "status"]),
  release: new Set(["view", "list", "download", "verify", "verify-asset"]),
};
const TOKEN_ASSIGN = /^(GH_TOKEN|GITHUB_TOKEN)=/;

/** @param {string} message */
function block(message) {
  console.error(message);
  process.exit(2);
}

const blockPush = () =>
  block("BLOCKED: never push directly to main or force-push. Push your feature branch and open a PR.");
const blockMerge = () => block("BLOCKED: never merge PRs. Stop at the human merge gate.");
const blockGh = () =>
  block(
    "BLOCKED: global gh is not a collaborator on sobreach/stacked. Use ./scripts/gh-sobreach.sh (repo-local .git/sobreach-token) instead of bare gh.",
  );

/** @param {string[]} args @param {boolean} hasToken */
function checkGhApi(args, hasToken) {
  let method = "";
  let hasWritePayload = false;
  let endpoint = "";
  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? "";
    if (arg === "-X" || arg === "--method") {
      method = (args[++i] ?? "").toUpperCase();
    } else if (/^(-X|--method=)/.test(arg)) {
      method = arg.replace(/^(-X|--method=)/, "").toUpperCase();
    } else if (["-f", "-F", "--raw-field", "--field", "--input"].includes(arg)) {
      hasWritePayload = true;
      i++;
    } else if (/^(-[fF]|--(raw-field|field|input)=)/.test(arg)) {
      hasWritePayload = true;
    } else if (["-H", "--header", "-q", "--jq", "-t", "--template", "--hostname", "--cache"].includes(arg)) {
      i++;
    } else if (!arg.startsWith("-") && !endpoint) {
      endpoint = arg;
    }
  }
  const joined = args.join(" ");
  if (
    /(^|\/)pulls\/[^/\s]+\/merge(\?|$)/.test(endpoint) ||
    /\b(mergePullRequest|enablePullRequestAutoMerge)\b/.test(joined)
  ) {
    blockMerge();
  }
  const isGraphql = endpoint === "graphql" || endpoint.endsWith("/graphql");
  const isMutation =
    (method && method !== "GET" && method !== "HEAD") ||
    (!method && hasWritePayload && (!isGraphql || /\bmutation\b/.test(joined)));
  if (!hasToken && isMutation) blockGh();
}

/** @param {string[]} args @param {boolean} hasToken */
function checkGh(args, hasToken) {
  if (args.includes("-h") || args.includes("--help")) return;
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--") continue;
    if (arg === "-R" || arg === "--repo") {
      i++;
      continue;
    }
    if (arg?.startsWith("-")) continue;
    positional.push(arg);
  }
  const [group, action] = positional;
  if (group === "api") {
    const apiIndex = args.indexOf("api");
    checkGhApi(args.slice(apiIndex + 1), hasToken);
    return;
  }
  if (group === "pr" && action === "merge") blockMerge();
  if (!hasToken && group && action && GH_READS[group] && !GH_READS[group].has(action)) blockGh();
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
  const envHasToken =
    hasToken || words.slice(0, start).some((word) => TOKEN_ASSIGN.test(word));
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

/** @param {import("unbash").SyntaxNode} node @param {boolean} hasToken */
function visit(node, hasToken) {
  if (node.type === "Command" && node.name) {
    const prefixHasToken =
      node.prefix?.some((part) => part.type === "Assignment" && TOKEN_ASSIGN.test(part.text ?? "")) ??
      false;
    const args = node.suffix.filter((part) => part.type === "Word").map((part) => part.value);
    checkCommand([node.name.value, ...args], hasToken || prefixHasToken);
  }
  parser.forEachChild(node, (child) => visit(child, hasToken));
}

/** @param {string} text @param {boolean} [hasToken] */
function checkScript(text, hasToken = false) {
  const script = parser.parse(text);
  if (script.errors?.length) {
    if (/\bgit\b.*\bpush\b.*(\bmain\b|\bmaster\b|--force\b|-f\b)/s.test(text)) blockPush();
    if (/\bgh\b.*\b(pr\b.*\bmerge\b|pulls\/[^/\s]+\/merge|mergePullRequest|enablePullRequestAutoMerge)/s.test(text))
      blockMerge();
    if (!hasToken && /\bgh\s+(pr|issue|release|api)\b/.test(text)) blockGh();
  }
  visit(script, hasToken);
}

try {
  parser = await import("unbash");
  checkScript(command);
} catch {
  console.error("BLOCKED: Git guard unavailable. Run pnpm install and check the command syntax.");
  process.exit(2);
}
