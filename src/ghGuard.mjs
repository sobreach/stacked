import { fileURLToPath } from "node:url";

/** @type {Record<string, Set<string>>} */
const READ_ACTIONS = {
  auth: new Set(["status"]),
  cache: new Set(["list"]),
  gist: new Set(["list", "view"]),
  issue: new Set(["view", "list", "status"]),
  label: new Set(["list"]),
  pr: new Set(["view", "list", "status", "checks", "diff", "checkout"]),
  release: new Set(["view", "list", "download", "verify", "verify-asset"]),
  repo: new Set(["view", "list", "clone"]),
  ruleset: new Set(["list", "view", "check"]),
  run: new Set(["view", "list", "watch", "download"]),
  secret: new Set(["list"]),
  variable: new Set(["list", "get"]),
  workflow: new Set(["view", "list"]),
};

const READ_GROUPS = new Set(["browse", "help", "search", "status", "version"]);

/** @param {string} doc */
function stripGraphqlLiterals(doc) {
  return doc.replace(/#[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"/g, (match) =>
    match.startsWith("#") ? "" : '""',
  );
}

/** @param {readonly string[]} args @returns {"merge" | "opaque-graphql" | "write" | null} */
function checkApi(args) {
  let method = "";
  let endpoint = "";
  let hasWritePayload = false;
  let hasOpaqueGraphql = false;
  /** @type {string[]} */
  const queries = [];

  /** @param {string} field */
  const recordField = (field) => {
    hasWritePayload = true;
    const eq = field.indexOf("=");
    if (eq < 0) return;
    const key = field.slice(0, eq);
    const value = field.slice(eq + 1);
    if (key === "query") {
      if (value.startsWith("@")) hasOpaqueGraphql = true;
      else queries.push(value);
    }
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? "";
    if (arg === "-X" || arg === "--method") {
      method = (args[++i] ?? "").toUpperCase();
    } else if (/^(-X|--method=)/.test(arg)) {
      method = arg.replace(/^(-X|--method=)/, "").toUpperCase();
    } else if (arg === "--input") {
      hasWritePayload = true;
      hasOpaqueGraphql = true;
      i++;
    } else if (arg.startsWith("--input=")) {
      hasWritePayload = true;
      hasOpaqueGraphql = true;
    } else if (["-f", "-F", "--raw-field", "--field"].includes(arg)) {
      recordField(args[++i] ?? "");
    } else if (/^(--raw-field=|--field=)/.test(arg)) {
      recordField(arg.replace(/^--(raw-field|field)=/, ""));
    } else if (/^-[fF].+/.test(arg)) {
      recordField(arg.slice(2));
    } else if (
      ["-H", "--header", "-q", "--jq", "-t", "--template", "--hostname", "--cache", "-p", "--preview"].includes(arg)
    ) {
      i++;
    } else if (!arg.startsWith("-") && !endpoint) {
      endpoint = arg;
    }
  }

  const effectiveMethod = method || (hasWritePayload ? "POST" : "GET");
  const isMutating = effectiveMethod !== "GET" && effectiveMethod !== "HEAD";
  const isGraphql = endpoint === "graphql" || endpoint.endsWith("/graphql");

  if (isMutating && /(^|\/)pulls\/[^/\s]+\/merge(\?|$)/.test(endpoint)) return "merge";

  if (isGraphql) {
    if (hasOpaqueGraphql || ((hasWritePayload || isMutating) && !queries.length)) return "opaque-graphql";
    const stripped = queries.map(stripGraphqlLiterals).join("\n");
    if (/\b(mergePullRequest|enablePullRequestAutoMerge)\b/.test(stripped)) return "merge";
    if (/(^|[\s{])mutation\b/.test(stripped) || (method && method !== "GET" && method !== "HEAD" && method !== "POST"))
      return "write";
    return null;
  }

  return isMutating ? "write" : null;
}

/**
 * Classify one `gh` invocation after shell quoting has been resolved.
 * @param {readonly string[]} rawArgs
 * @returns {"merge" | "opaque-graphql" | "write" | null}
 */
export function ghGuardDecision(rawArgs) {
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  if (!args.length || args.includes("-h") || args.includes("--help")) return null;

  /** @type {string[]} */
  const positional = [];
  let apiIndex = -1;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? "";
    if (arg === "--") continue;
    if (arg === "-R" || arg === "--repo") {
      i++;
      continue;
    }
    if (arg.startsWith("-")) continue;
    if (!positional.length && arg === "api") apiIndex = i;
    positional.push(arg);
  }

  const [group, action] = positional;
  if (!group) return null;
  if (group === "api") return checkApi(args.slice(apiIndex + 1));
  if (group === "pr" && action === "merge") return "merge";
  if (READ_GROUPS.has(group)) return null;
  if (action && READ_ACTIONS[group]?.has(action)) return null;
  return "write";
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === "--check-wrapper") {
  const decision = ghGuardDecision(process.argv.slice(3));
  if (decision === "merge") {
    console.error("BLOCKED: never merge PRs. Stop at the human merge gate.");
    process.exit(2);
  }
  if (decision === "opaque-graphql") {
    console.error(
      "BLOCKED: opaque GraphQL payloads cannot be checked against the merge gate. Pass inline -f query=...",
    );
    process.exit(2);
  }
}
