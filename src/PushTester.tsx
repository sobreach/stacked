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

function ruleset(pushTarget: PushTarget | undefined) {
  if (!pushTarget) {
    return {
      title: "Outside this ruleset",
      reason:
        "Branch rulesets guard pushes to main. GitHub CLI writes and merge discipline rely on the local command guard and repo wrapper.",
      blocked: false,
    };
  }
  if (pushTarget.destination !== "main") {
    return {
      title: "Outside this ruleset",
      reason: `This rule only covers main. Other rules or permissions may still block a push to ${pushTarget.destination}.`,
      blocked: false,
    };
  }
  if (pushTarget.deletion) {
    return {
      title: "Deletion blocked",
      reason: "This rule blocks deletion of main.",
      blocked: true,
    };
  }
  if (pushTarget.force) {
    return {
      title: "Force push blocked",
      reason: "A force push could rewrite the history of main. This rule blocks it.",
      blocked: true,
    };
  }
  return {
    title: "Direct push blocked",
    reason:
      "Open a pull request to change main. Automated checks must pass before a person decides whether to merge.",
    blocked: true,
  };
}

function localReason(decision: GuardDecision) {
  if (decision.status === "block") {
    if (decision.reason === "push") {
      return `The command guard parsed this command and blocked the push because it matched “${decision.match ?? "protected target"}”.`;
    }
    if (decision.reason === "bare-gh-write") {
      return "Direct GitHub CLI writes are blocked so every write goes through your repo-scoped GitHub wrapper (for example, pnpm gh).";
    }
    if (decision.reason === "merge") {
      return "Blocked by the human merge gate. Both the shell hook and the repo-scoped GitHub wrapper forbid merging pull requests.";
    }
    return "Opaque GraphQL payloads cannot be checked against the human merge gate. Pass an inline query instead.";
  }
  if (decision.kind === "git-push") {
    return "The command guard found no protected branch or force flag in this push.";
  }
  if (decision.kind === "gh-read") {
    return "Read-only GitHub CLI lookups pass without needing the write wrapper.";
  }
  if (decision.kind === "gh-wrapper-write") {
    return "Allowed through the repo-scoped GitHub wrapper, which supplies the project token and still blocks pull request merges.";
  }
  return "No protected push, unguarded GitHub write, or pull request merge was found in the parsed command.";
}

function localScope(decision: GuardDecision) {
  if (
    (decision.status === "block" && decision.enforcedBy === "hook-and-wrapper") ||
    (decision.status === "allow" && decision.kind === "gh-wrapper-write")
  ) {
    return "Local · Shell hook + repo wrapper (all agents)";
  }
  return "Local · Shell AST hook (Claude Code)";
}

const sampleDecisions = Object.values(presets).map((sample) => evaluateCommand(sample, unbash));
const localReasons = sampleDecisions.map(localReason);
const localScopes = [
  "Local · Shell AST hook (Claude Code)",
  "Local · Shell hook + repo wrapper (all agents)",
];
const rulesetTitles = [
  "Outside this ruleset",
  "Direct push blocked",
  "Force push blocked",
  "Deletion blocked",
];
const rulesetReasons = [
  ...sampleDecisions.map((decision) => ruleset(decision.pushTarget).reason),
  "This rule blocks deletion of main.",
  "A force push could rewrite the history of main. This rule blocks it.",
];

export function PushTester() {
  const [command, setCommand] = useState<string>(presets["Push main"]);
  const trimmed = command.trim();
  const decision = trimmed ? evaluateCommand(command, unbash) : null;
  const blocked = decision?.status === "block";
  const policy = decision ? ruleset(decision.pushTarget) : null;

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
        {!decision || !policy ? (
          <div className="unknown enter">
            <h3>Enter a command to test</h3>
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
                <Steady text={localReason(decision)} among={localReasons} />
              </p>
              <small>
                <Steady text={localScope(decision)} among={localScopes} />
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
