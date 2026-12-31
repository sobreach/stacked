import { ghGuardDecision } from "./ghGuard.mjs";
import { pushGuardMatch } from "./pushGuard.mjs";

/**
 * @typedef {{ destination: string; force: boolean; deletion: boolean }} PushTarget
 * @typedef {{ wrapperPattern?: RegExp }} GuardOptions
 * @typedef {| {
 *   status: "allow";
 *   kind: "git-push" | "gh-read" | "gh-wrapper-write" | "other";
 *   recognized: boolean;
 *   pushSeen?: boolean;
 *   throughWrapper?: boolean;
 *   pushTarget?: PushTarget;
 * } | {
 *   status: "block";
 *   reason: "push" | "merge" | "opaque-graphql" | "bare-gh-write";
 *   enforcedBy: "hook" | "hook-and-wrapper";
 *   recognized: true;
 *   pushSeen?: boolean;
 *   match?: string;
 *   pushTarget?: PushTarget;
 * }} GuardDecision
 */

/** @param {string} ref */
function branchName(ref) {
  if (ref.startsWith("refs/") && !ref.startsWith("refs/heads/")) return undefined;
  const name = ref.replace(/^refs\/heads\//, "");
  if (!/^[\w][\w./-]*$/.test(name) || name.includes("..") || name.endsWith(".")) return undefined;
  if (name.split("/").some((part) => !part || part.startsWith(".") || part.endsWith(".lock"))) return undefined;
  return name;
}

/** @param {readonly string[]} args @returns {PushTarget[]} */
function extractPushTargets(args) {
  let flagForce = false;
  let flagDeletion = false;
  /** @type {string[]} */
  const positional = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? "";
    if (arg === "--") {
      positional.push(...args.slice(i + 1));
      break;
    }
    if (arg === "--force" || arg === "-f" || arg.startsWith("--force-with-lease")) {
      flagForce = true;
      continue;
    }
    if (arg === "--delete" || arg === "-d") {
      flagDeletion = true;
      continue;
    }
    if (["-o", "--push-option", "--receive-pack", "--exec", "--repo"].includes(arg)) {
      i++;
      continue;
    }
    if (arg.startsWith("-")) continue;
    positional.push(arg);
  }

  /** @type {PushTarget[]} */
  const targets = [];
  for (let idx = 1; idx < positional.length; idx++) {
    let ref = positional[idx];
    if (!ref) continue;
    let force = flagForce;
    let deletion = flagDeletion;
    if (ref.startsWith("+")) {
      force = true;
      ref = ref.slice(1);
    }
    const parts = ref.split(":");
    if (parts.length > 2) continue;
    const [source, target] = parts;
    if (parts.length === 2 && source === "" && target) {
      deletion = true;
      const destination = branchName(target);
      if (destination && destination !== "HEAD") targets.push({ destination, force, deletion });
      continue;
    }
    const raw = deletion ? source : (target ?? source);
    if (!raw) continue;
    const destination = branchName(raw);
    if (destination && destination !== "HEAD") targets.push({ destination, force, deletion });
  }
  return targets;
}

/**
 * Resolve `pnpm [flags] [run] gh <args...>` starting at `pnpmIndex`.
 * @param {readonly string[]} words
 * @param {number} pnpmIndex
 * @returns {string[] | undefined}
 */
function pnpmGhArgs(words, pnpmIndex) {
  const valueFlags = new Set(["-C", "--dir", "--filter", "-F", "--config", "--loglevel", "--reporter"]);
  let i = pnpmIndex + 1;
  while (i < words.length) {
    const word = words[i] ?? "";
    if (word === "--") {
      i++;
      break;
    }
    if (!word.startsWith("-")) break;
    i++;
    if (valueFlags.has(word)) i++;
  }
  if (words[i] === "run") i++;
  if (words[i] !== "gh") return undefined;
  return words.slice(i + 1);
}

/**
 * Peel wrapper executables (`env`, `sudo`, `timeout`, `command`, `exec`) and their
 * own options left-to-right so option values (e.g. `sudo -u git`) never spoof the real executable.
 * @param {readonly string[]} words
 * @returns {readonly string[]}
 */
function unwrapCommand(words) {
  const envValueFlags = new Set(["-u", "--unset", "-C", "--chdir", "-P", "-a"]);
  const sudoValueFlags = new Set([
    "-u",
    "--user",
    "-g",
    "--group",
    "-h",
    "--host",
    "-p",
    "--prompt",
    "-r",
    "--role",
    "-t",
    "--type",
    "-C",
    "-D",
    "--chdir",
    "-R",
    "--chroot",
    "-T",
    "--command-timeout",
    "-U",
    "--other-user",
  ]);
  const timeoutValueFlags = new Set(["-k", "--kill-after", "-s", "--signal"]);
  const isEnvAssignment = (/** @type {string} */ arg) => /^[A-Za-z_][A-Za-z0-9_]*=/.test(arg);

  let i = 0;
  while (i < words.length) {
    const base = (words[i] ?? "").replace(/^.*\//, "");
    if (base === "env") {
      i++;
      while (i < words.length) {
        const arg = words[i] ?? "";
        if (arg === "--") {
          i++;
          break;
        }
        if (arg === "-") {
          i++;
          continue;
        }
        if (arg.startsWith("-")) {
          i++;
          if (envValueFlags.has(arg) || /^-[0iv]*[uCPa]$/.test(arg)) i++;
          continue;
        }
        if (isEnvAssignment(arg)) {
          i++;
          continue;
        }
        break;
      }
      while (i < words.length && isEnvAssignment(words[i] ?? "")) i++;
      continue;
    }
    if (base === "sudo") {
      i++;
      while (i < words.length) {
        const arg = words[i] ?? "";
        if (arg === "--") {
          i++;
          break;
        }
        if (arg.startsWith("-")) {
          i++;
          if (sudoValueFlags.has(arg) || /^-[ABEHKNPSVbeiklnsv]*[ughprtCDRTU]$/.test(arg)) i++;
          continue;
        }
        if (isEnvAssignment(arg)) {
          i++;
          continue;
        }
        break;
      }
      while (i < words.length && isEnvAssignment(words[i] ?? "")) i++;
      continue;
    }
    if (base === "timeout") {
      i++;
      while (i < words.length) {
        const arg = words[i] ?? "";
        if (arg === "--") {
          i++;
          break;
        }
        if (!arg.startsWith("-")) break;
        i++;
        if (timeoutValueFlags.has(arg) || /^-[fpv]*[ks]$/.test(arg)) i++;
      }
      if (i < words.length) i++;
      continue;
    }
    if (base === "command" || base === "exec") {
      i++;
      while (i < words.length) {
        const arg = words[i] ?? "";
        if (arg === "--") {
          i++;
          break;
        }
        if (!arg.startsWith("-")) break;
        i++;
        if (base === "exec" && /^-[cl]*a$/.test(arg)) i++;
      }
      continue;
    }
    break;
  }
  return words.slice(i);
}

/**
 * Evaluate a shell command string against the git push and GitHub guards without running it.
 * @param {string} command
 * @param {typeof import("unbash")} parser
 * @param {GuardOptions} [options]
 * @returns {GuardDecision}
 */
export function evaluateCommand(command, parser, options = {}) {
  /** @type {Extract<GuardDecision, { status: "block" }> | undefined} */
  let blocked;
  /** @type {"git-push" | "gh-read" | "gh-wrapper-write" | "other"} */
  let kind = "other";
  let recognized = false;
  let pushSeen = false;
  let usedWrapper = false;
  /** @type {PushTarget | undefined} */
  let pushTarget;

  const wrapperPattern = options.wrapperPattern;

  /** @param {PushTarget} candidate */
  function recordPushTarget(candidate) {
    if (!pushTarget || (candidate.destination === "main" && pushTarget.destination !== "main")) {
      pushTarget = candidate;
    }
  }

  /**
   * @param {"push" | "merge" | "opaque-graphql" | "bare-gh-write"} reason
   * @param {"hook" | "hook-and-wrapper"} enforcedBy
   * @param {string | undefined} [match]
   */
  function recordBlock(reason, enforcedBy, match) {
    recognized = true;
    if (blocked) return;
    blocked =
      match === undefined
        ? { status: "block", reason, enforcedBy, recognized: true }
        : { status: "block", reason, enforcedBy, recognized: true, match };
  }

  /** @param {string[]} args @param {boolean} throughWrapper */
  function checkGh(args, throughWrapper) {
    recognized = true;
    if (throughWrapper) usedWrapper = true;
    const decision = ghGuardDecision(args);
    const scope = throughWrapper ? "hook-and-wrapper" : "hook";
    if (decision === "merge") {
      recordBlock("merge", scope);
      return;
    }
    if (decision === "opaque-graphql") {
      recordBlock("opaque-graphql", scope);
      return;
    }
    if (decision === "write") {
      if (!throughWrapper) recordBlock("bare-gh-write", "hook");
      else if (kind === "other") kind = "gh-wrapper-write";
      return;
    }
    if (kind === "other") kind = "gh-read";
  }

  /** @param {string[]} rawWords */
  function checkCommand(rawWords) {
    const words = unwrapCommand(rawWords);
    const executable = words[0];
    if (!executable) return;
    const shell = /(^|\/)(sh|bash|zsh|dash|ksh)$/;
    /** @param {string} word */
    const isGh = (word) => /(^|\/)gh$/.test(word);
    /** @param {string} word */
    const isPnpm = (word) => /(^|\/)pnpm$/.test(word);
    /** @param {string} word */
    const isGhWrapper = (word) => Boolean(wrapperPattern?.test(word));

    if (isPnpm(executable)) {
      const ghArgs = pnpmGhArgs(words, 0);
      if (ghArgs) {
        checkGh(ghArgs, true);
        return;
      }
    }
    if (executable === "eval") {
      checkScript(words.slice(1).join(" "));
      return;
    }
    if (shell.test(executable)) {
      const flag = words.findIndex((word, i) => i > 0 && /^-[a-z]*c[a-z]*$/i.test(word));
      const script = words[flag + 1];
      if (flag >= 0 && script) {
        checkScript(script);
        return;
      }
      let nextIndex = 1;
      while (nextIndex < words.length) {
        const arg = words[nextIndex] ?? "";
        if (arg === "--") {
          nextIndex++;
          break;
        }
        if (!arg.startsWith("-")) break;
        nextIndex++;
      }
      const next = words[nextIndex];
      if (next && isGhWrapper(next)) checkGh(words.slice(nextIndex + 1), true);
      return;
    }
    if (isGh(executable) || isGhWrapper(executable)) {
      checkGh(words.slice(1), isGhWrapper(executable));
      return;
    }
    const gitStart = words.findIndex((word) => /(^|\/)git$/.test(word));
    if (gitStart < 0) return;

    recognized = true;
    let i = gitStart + 1;
    for (;;) {
      const option = words[i];
      if (!option?.startsWith("-")) break;
      i++;
      if (["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env"].includes(option)) i++;
    }
    if (words[i] === "push") {
      pushSeen = true;
      const pushArgs = words.slice(i + 1);
      for (const target of extractPushTargets(pushArgs)) recordPushTarget(target);
      const match = pushGuardMatch(pushArgs);
      if (match) recordBlock("push", "hook", match);
      else if (kind === "other") kind = "git-push";
    }
  }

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
      const pushFallback = /\bgit\b.*\bpush\b.*(\bmain\b|\bmaster\b|--force\b|-f\b)/s.exec(text);
      if (pushFallback) recordBlock("push", "hook", pushFallback[1]);
      if (/\bgh\b.*\b(pr\b.*\bmerge\b|pulls\/[^/\s]+\/merge|mergePullRequest|enablePullRequestAutoMerge)/s.test(text))
        recordBlock("merge", "hook");
      if (/\bgh\b/.test(text)) recordBlock("bare-gh-write", "hook");
    }
    visit(script);
  }

  checkScript(command);

  if (blocked) {
    /** @type {Extract<GuardDecision, { status: "block" }>} */
    const denied = { ...blocked };
    if (pushSeen) denied.pushSeen = true;
    if (pushTarget) denied.pushTarget = pushTarget;
    return denied;
  }
  /** @type {Extract<GuardDecision, { status: "allow" }>} */
  const allowed = { status: "allow", kind, recognized };
  if (pushSeen) allowed.pushSeen = true;
  if (usedWrapper) allowed.throughWrapper = true;
  if (pushTarget) allowed.pushTarget = pushTarget;
  return allowed;
}
