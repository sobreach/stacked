import { useState } from "react";
import { ShieldCheck, ShieldX, Terminal } from "lucide-react";
import { Steady } from "./Common";
import { pushGuardMatch } from "./pushGuard.mjs";

const presets = {
  Feature: "git push origin feature",
  Main: "git push origin main",
  Master: "git push origin master",
  "Force feature": "git push --force origin feature",
  "Force main": "git push -f origin main",
  "Delete main": "git push origin --delete main",
};

type Push = { destination: string; force: boolean; deletion: boolean; match: string | undefined };

function branchName(ref: string) {
  if (ref.startsWith("refs/") && !ref.startsWith("refs/heads/")) return;
  const name = ref.replace(/^refs\/heads\//, "");
  if (!/^[\w][\w./-]*$/.test(name) || name.includes("..") || name.endsWith(".")) return;
  if (name.split("/").some((part) => !part || part.startsWith(".") || part.endsWith(".lock"))) return;
  return name;
}

function parsePush(command: string): Push | string {
  const usage = "Name a remote and one branch. Try git push origin feature.";
  if (/[\n\r]/.test(command)) return usage;
  // Allow simple quoted tokens only. The simulator accepts one literal push.
  const [git, push, ...parts] = command
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/^(['"])([^'"]*)\1$/, "$2"));
  const flags = parts.filter((part) => part.startsWith("-"));
  const args = parts.filter((part) => !part.startsWith("-"));
  const [remote, ref] = args;
  if (
    git !== "git" ||
    push !== "push" ||
    args.length !== 2 ||
    !remote ||
    !ref ||
    !/^\w[\w.-]*$/.test(remote)
  )
    return usage;
  if (flags.length > 1 || flags.some((flag) => !["--delete", "-d", "--force", "-f"].includes(flag))) {
    return "Only --force, -f, --delete and -d are supported. Use at most one. Try git push origin feature.";
  }
  const deletion = flags.includes("--delete") || flags.includes("-d");
  const [source, target, ...extra] = ref.split(":");
  if (!source || !branchName(source) || extra.length || (deletion && target !== undefined)) return usage;
  const destination = branchName(target ?? source);
  if (!destination || destination === "HEAD")
    return "Name the branch you’re pushing to. Try git push origin HEAD:feature.";
  return {
    destination,
    force: flags.includes("--force") || flags.includes("-f"),
    deletion,
    match: pushGuardMatch(parts),
  };
}

function ruleset({ destination, force, deletion }: Push) {
  if (destination !== "main")
    return {
      title: "Outside this ruleset",
      reason: `This rule only covers main. Other rules or permissions may still block a push to ${destination}.`,
    };
  if (deletion)
    return { title: "Deletion blocked", reason: "This rule blocks deletion of main." };
  if (force)
    return {
      title: "Force push blocked",
      reason: "A force push could rewrite the history of main. This rule blocks it.",
    };
  return {
    title: "Direct push blocked",
    reason: "Open a pull request to change main. Automated checks must pass before a person decides whether to merge.",
  };
}

function hook(match: Push["match"]) {
  return match
    ? `The local hook (pre-git-guard.sh) blocks this push because it found “${match}”.`
    : "The local hook (pre-git-guard.sh) found no blocked branch or force flag.";
}

const samples = Object.values(presets)
  .map(parsePush)
  .filter((push) => typeof push !== "string");
const hookReasons = samples.map((push) => hook(push.match));
const rulesetReasons = samples.map((push) => ruleset(push).reason);

export function PushTester() {
  const [command, setCommand] = useState(presets.Main);
  const result = parsePush(command);
  const push = typeof result === "string" ? null : result;
  const match = push?.match;
  const policy = push && ruleset(push);
  return (
    <>
      <p>Edit a sample to compare the local check with GitHub’s rules. The command stays in this browser and never runs.</p>
      <div className="presets">
        {Object.entries(presets).map(([label, text]) => (
          <button key={label} aria-pressed={command === text} onClick={() => setCommand(text)}>
            {label}
          </button>
        ))}
      </div>
      <label className="push-input">
        <Terminal />
        <textarea
          spellCheck={false}
          aria-label="Push command"
          rows={2}
          value={command}
          onChange={(e) => setCommand(e.target.value)}
        />
      </label>
      <div aria-live="polite" className="verdicts">
        {!push || !policy ? (
          <div className="unknown enter">
            <h3>Can’t check this command</h3>
            <p>{typeof result === "string" && result}</p>
          </div>
        ) : (
          <>
            <section aria-label="Claude Code hook">
              <h4>Claude Code hook</h4>
              <h3 key={match ? "block" : "pass"} className={`verdict ${match ? "blocked" : "passed"}`}>
                {match ? <ShieldX /> : <ShieldCheck />}
                <span>{match ? "Block · exit 2" : "Pass · exit 0"}</span>
              </h3>
              <p>
                <Steady text={hook(match)} among={hookReasons} />
              </p>
              <small>Local · Only where Claude Code has this hook</small>
            </section>
            <section aria-label="GitHub Ruleset">
              <h4>
                GitHub Ruleset{" "}
                <span style={{ visibility: match ? "visible" : "hidden" }}>Hypothetical</span>
              </h4>
              <h3
                key={policy.title}
                className={`verdict ${push.destination === "main" ? "blocked" : ""}`}
              >
                {push.destination === "main" && <ShieldX />}
                <span>{policy.title}</span>
              </h3>
              <p>
                <Steady text={policy.reason} among={rulesetReasons} />
              </p>
              <small>Simulated · All providers · Free on public repos; Pro/Team on private repos</small>
            </section>
          </>
        )}
      </div>
    </>
  );
}
