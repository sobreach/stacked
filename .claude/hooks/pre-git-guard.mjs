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

function checkCommand(words) {
  // Only interpret script arguments for commands that execute them.
  if (words[0] === "eval") return checkScript(words.slice(1).join(" "));
  const shell = /(^|\/)(sh|bash|zsh|dash|ksh)$/;
  const wrapped = /(^|\/)(env|sudo|timeout|command|exec)$/.test(words[0]);
  const start = wrapped ? words.findIndex((word) => shell.test(word) || /(^|\/)git$/.test(word)) : 0;
  if (shell.test(words[start])) {
    const flag = words.findIndex((word, i) => i > start && /^-[a-z]*c[a-z]*$/i.test(word));
    if (flag >= 0 && words[flag + 1]) checkScript(words[flag + 1]);
    return;
  }

  const git = words.findIndex((word) => /(^|\/)git$/.test(word));
  if (git < 0) return;
  let i = git + 1;
  while (words[i]?.startsWith("-")) {
    const option = words[i++];
    if (["-C", "-c", "--git-dir", "--work-tree", "--namespace", "--config-env"].includes(option)) i++;
  }
  if (words[i] === "push" && pushGuardMatch(words.slice(i + 1))) block();
}

// Parse without running input. Each command in a pipeline, list or substitution
// has its own argv, including quoted branch names and literal message arguments.
let parser;

function visit(node) {
  if (node.type === "Command" && node.name) {
    const args = node.suffix.filter((part) => part.type === "Word").map((part) => part.value);
    checkCommand([node.name.value, ...args]);
  }
  parser.forEachChild(node, visit);
}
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
