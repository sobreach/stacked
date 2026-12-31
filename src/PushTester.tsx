import { useState } from "react";
import { ShieldCheck, ShieldX, Terminal } from "lucide-react";
import * as unbash from "unbash";
import { Steady } from "./Common";
import { evaluateCommand, type GuardDecision, type PushTarget } from "./commandGuard.mjs";

const presets = {
  "Feature push": "git push origin feature",
  "Push main": "git push origin main",
  "Force push": "git push --force origin feature",
  "Wrapped shell": 'sh -c "git push --force origin feature"',
  "Read-only gh": "gh pr view 12",
  "Bare gh write": "gh pr comment 12 --body ok",
  "Wrapper write": "pnpm gh pr comment 12 --body ok",
  "Merge PR": "pnpm gh pr merge 12",
} as const;

const scopes = {
  hook: "Local · Command guard (Claude Code)",
  both: "Local · Command guard + repo-scoped GitHub wrapper (all agents)",
} as const;

const rulesetCopy = {
  nonPush: {
    title: "Outside this ruleset",
    reason:
      "Branch rulesets guard pushes to main. GitHub CLI writes and merge discipline rely on the command guard and repo-scoped GitHub wrapper.",
    blocked: false,
  },
  unresolvedPush: {
    title: "Destination unknown",
    reason:
      "Name a branch to check this rule. A push without an explicit destination can still update main.",
    blocked: false,
  },
  deletion: {
    title: "Deletion blocked",
    reason: "This rule blocks deletion of main.",
    blocked: true,
  },
  force: {
    title: "Force push blocked",
    reason: "A force push could rewrite the history of main. This rule blocks it.",
    blocked: true,
  },
  direct: {
    title: "Direct push blocked",
    reason:
      "Open a pull request to change main. Automated checks must pass before a person decides whether to merge.",
    blocked: true,
  },
} as const;

function ruleset(pushTarget: PushTarget | undefined, pushSeen = false) {
  if (!pushTarget) return pushSeen ? rulesetCopy.unresolvedPush : rulesetCopy.nonPush;
  if (pushTarget.destination !== "main") {
    return {
      title: "Outside this ruleset",
      reason: `This rule only covers main. Other rules or permissions may still block a push to ${pushTarget.destination}.`,
      blocked: false,
    };
  }
  if (pushTarget.deletion) return rulesetCopy.deletion;
  if (pushTarget.force) return rulesetCopy.force;
  return rulesetCopy.direct;
}

const staticLocalReasons = {
  bareGh:
    "Direct GitHub CLI writes are blocked so every write goes through your repo-scoped GitHub wrapper (for example, pnpm gh).",
  mergeBoth:
    "Blocked by the human merge gate. Both the command guard and the repo-scoped GitHub wrapper forbid merging pull requests.",
  mergeHook:
    "Blocked by the human merge gate in the command guard. Route GitHub commands through the repo-scoped GitHub wrapper so merges stay blocked across every agent.",
  opaqueBoth:
    "Opaque GraphQL payloads cannot be checked against the human merge gate in either the command guard or the repo-scoped GitHub wrapper. Pass an inline query instead.",
  opaqueHook:
    "Opaque GraphQL payloads cannot be checked against the human merge gate in the command guard. Pass an inline query instead.",
  gitPush: "The command guard found no protected branch, --force, or -f flag in this push.",
  ghRead: "Read-only GitHub CLI lookups pass without needing the write wrapper.",
  ghWrapperWrite:
    "Allowed through the repo-scoped GitHub wrapper, which supplies the project token and still blocks pull request merges.",
  other: "No protected push, unguarded GitHub write, or pull request merge was found in the parsed command.",
} as const;

function localReason(decision: GuardDecision) {
  if (decision.status === "block") {
    if (decision.reason === "push") {
      return `The command guard parsed this command and blocked the push because it matched “${decision.match ?? "protected target"}”.`;
    }
    if (decision.reason === "bare-gh-write") return staticLocalReasons.bareGh;
    if (decision.reason === "merge") {
      return decision.enforcedBy === "hook-and-wrapper"
        ? staticLocalReasons.mergeBoth
        : staticLocalReasons.mergeHook;
    }
    return decision.enforcedBy === "hook-and-wrapper"
      ? staticLocalReasons.opaqueBoth
      : staticLocalReasons.opaqueHook;
  }
  if (decision.kind === "git-push") return staticLocalReasons.gitPush;
  if (decision.kind === "gh-read") return staticLocalReasons.ghRead;
  if (decision.kind === "gh-wrapper-write") return staticLocalReasons.ghWrapperWrite;
  return staticLocalReasons.other;
}

function localScope(decision: GuardDecision) {
  if (
    (decision.status === "block" && decision.enforcedBy === "hook-and-wrapper") ||
    (decision.status === "allow" && decision.throughWrapper)
  ) {
    return scopes.both;
  }
  return scopes.hook;
}

const sampleDecisions = Object.values(presets).map((sample) => evaluateCommand(sample, unbash));
const localReasons = [...Object.values(staticLocalReasons), ...sampleDecisions.map(localReason)];
const localScopes = Object.values(scopes);
const rulesetTitles = Object.values(rulesetCopy).map((entry) => entry.title);
const rulesetReasons = [
  ...Object.values(rulesetCopy).map((entry) => entry.reason),
  ...sampleDecisions.map((decision) => ruleset(decision.pushTarget, decision.pushSeen).reason),
];

export function PushTester() {
  const [command, setCommand] = useState<string>(presets["Push main"]);
  const trimmed = command.trim();
  const decision = trimmed ? evaluateCommand(command, unbash) : null;
  const recognized = decision?.recognized ? decision : null;
  const blocked = recognized?.status === "block";
  const policy = recognized ? ruleset(recognized.pushTarget, recognized.pushSeen) : null;

  return (
    <>
      <p>
        Edit a sample to test the real shell command guard against GitHub’s rules. The command is
        parsed in this browser and never runs.
      </p>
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
          aria-label="Command"
          rows={2}
          value={command}
          onChange={(e) => setCommand(e.target.value)}
        />
      </label>
      <div aria-live="polite" className="verdicts">
        {!recognized || !policy ? (
          <div className="unknown enter">
            <h3>{trimmed ? "Can’t check this command" : "Enter a command to test"}</h3>
            <p>Try git push origin feature, gh pr view 12, or pnpm gh pr comment 12 --body ok.</p>
          </div>
        ) : (
          <>
            <section aria-label="Local command guard">
              <h4>Local command guard</h4>
              <h3 key={blocked ? "block" : "pass"} className={`verdict ${blocked ? "blocked" : "passed"}`}>
                {blocked ? <ShieldX /> : <ShieldCheck />}
                <span>{blocked ? "Block · exit 2" : "Pass · exit 0"}</span>
              </h3>
              <p>
                <Steady text={localReason(recognized)} among={localReasons} />
              </p>
              <small>
                <Steady text={localScope(recognized)} among={localScopes} />
              </small>
            </section>
            <section aria-label="GitHub Ruleset">
              <h4>
                GitHub Ruleset{" "}
                <span style={{ visibility: blocked ? "visible" : "hidden" }}>Hypothetical</span>
              </h4>
              <h3 key={policy.title} className={`verdict ${policy.blocked ? "blocked" : ""}`}>
                {policy.blocked && <ShieldX />}
                <span>
                  <Steady text={policy.title} among={rulesetTitles} />
                </span>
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
