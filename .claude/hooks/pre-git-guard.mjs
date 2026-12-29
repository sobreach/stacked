import { readFileSync } from "node:fs";
import { pushGuardMatch } from "../../src/pushGuard.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input?.tool_input?.command ?? "";

// Keep bootstrap commands usable before the worktree's dependencies are installed.
if (!command.includes("push") || !command.includes("git")) process.exit(0);

function block() {
  console.error(
    "BLOCKED: never push directly to main or force-push. Push your feature branch and open a PR.",
  );
  process.exit(2);
}

/** @param {string[]} words */
function checkCommand(words) {
  // Resolve the executable before interpreting any script arguments.
  const shell = /(^|\/)(sh|bash|zsh|dash|ksh)$/;
  const wrapped = /(^|\/)(env|sudo|timeout|command|exec)$/.test(words[0] ?? "");
  const start = words.findIndex(
    (word, i) => /(^|\/)git$/.test(word) || ((i === 0 || wrapped) && (word === "eval" || shell.test(word))),
  );
  const executable = words[start];
  if (!executable) return;
  if (executable === "eval") return checkScript(words.slice(start + 1).join(" "));
  if (shell.test(executable)) {
    const flag = words.findIndex((word, i) => i > start && /^-[a-z]*c[a-z]*$/i.test(word));
    const script = words[flag + 1];
    if (flag >= 0 && script) checkScript(script);
    return;
  }

  let i = start + 1;
  for (;;) {
    const option = words[i];
    if (!option?.startsWith("-")) break;
    i++;
    if (["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env"].includes(option)) i++;
  }
  if (words[i] === "push" && pushGuardMatch(words.slice(i + 1))) block();
}

// Parse without running input. Each command in a pipeline, list or substitution
// has its own argv, including quoted branch names and literal message arguments.
/** @type {typeof import("unbash")} */
let parser;

/** @param {import("unbash").SyntaxNode} node */
function visit(node) {
  if (node.type === "Command" && node.name) {
    const args = node.suffix.filter((part) => part.type === "Word").map((part) => part.value);
    checkCommand([node.name.value, ...args]);
  }
  parser.forEachChild(node, visit);
}

/** @param {string} text */
function checkScript(text) {
  const script = parser.parse(text);
  if (script.errors?.length && /\bgit\b.*\bpush\b.*(\bmain\b|\bmaster\b|--force\b|-f\b)/s.test(text))
    block();
  visit(script);
}

try {
  parser = await import("unbash");
  checkScript(command);
} catch {
  console.error("BLOCKED: Git guard unavailable. Run pnpm install and check the command syntax.");
  process.exit(2);
}
