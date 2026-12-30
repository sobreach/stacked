import { useState } from "react";
import { FocusHeading, Steady } from "./Common";
import {
  GitPullRequest,
  GitPullRequestDraft,
  RotateCcw,
  MessageSquare,
  GitCommitHorizontal,
  FlaskConical,
  UserCheck,
  Check,
} from "lucide-react";

const phases = {
  ready: {
    label: "Ready for review",
    help: "A reviewer asks for more contrast. Request changes to put the pull request back in draft and pause the automated checks (CI).",
    ci: "CI pending",
    step: 0,
  },
  draft: {
    label: "WIP draft",
    help: "WIP means work in progress. Even a question about the code can send a pull request back to draft. Old checks no longer count. Submit a fix to clear the prefix.",
    ci: "CI paused",
    step: 1,
  },
  fixed: {
    label: "Fix submitted",
    help: "The original title is back. Run the checks again on the new code.",
    ci: "CI pending",
    step: 2,
  },
  running: {
    label: "CI running",
    help: "Choose how the checks turn out. Requesting changes now cancels this run.",
    ci: "In progress",
    step: 3,
  },
  failed: {
    label: "CI failed",
    help: "The text still fails the contrast test. Submit another fix, then run the checks again.",
    ci: "Failed",
    step: 3,
  },
  gate: {
    label: "Merge decision",
    help: "Checks passed. The pull request stays open until a person decides whether to merge it. New feedback sends it back to draft.",
    ci: "CI passed",
    step: 4,
  },
};
type Phase = keyof typeof phases;
type Action = readonly [label: string, target: Phase];
const outcomes: readonly Action[] = [
  ["Pass checks", "gate"],
  ["Fail checks", "failed"],
];
// Before the review and after the checks the same buttons stay in place, disabled.
const next: Record<Phase, readonly Action[]> = {
  ready: [["Submit fix", "fixed"]],
  draft: [["Submit fix", "fixed"]],
  fixed: [["Start checks", "running"]],
  running: outcomes,
  failed: [["Submit another fix", "fixed"]],
  gate: outcomes,
};
const helps = Object.values(phases).map((phase) => phase.help);
const title = "Add dark mode to the dashboard";
const steps = [
  ["Review", GitPullRequest],
  ["Draft", MessageSquare],
  ["Fix", GitCommitHorizontal],
  ["Checks", FlaskConical],
  ["Decision", UserCheck],
] as const;

export function Pushback() {
  const [phase, setPhase] = useState<Phase>("ready");
  const draft = phase === "draft";
  const idle = phase === "ready" || phase === "gate";
  const current = phases[phase];
  const Icon = draft ? GitPullRequestDraft : GitPullRequest;

  return (
    <>
      <div className="pr-card">
        <div className="pr-title">
          <Icon />
          <h3>
            <Steady text={draft ? `WIP: ${title}` : title} among={[`WIP: ${title}`]} />
          </h3>
          <button onClick={() => setPhase("ready")}>
            <RotateCcw />
            Reset
          </button>
        </div>
        <div className="pr-meta">
          <span>Open · unmerged</span>
          <span>Auto-merge off</span>
          <span>Not queued</span>
          <span>
            <Steady text={draft ? "Draft" : "Non-draft"} among={["Non-draft"]} />
          </span>
        </div>
        <ol className="timeline">
          {steps.map(([label, StepIcon], i) => {
            const Marker = i < current.step ? Check : StepIcon;
            return (
              <li
                key={label}
                aria-current={current.step === i ? "step" : undefined}
                className={i <= current.step ? "reached" : ""}
              >
                <div>
                  <Marker />
                </div>
                {label}
              </li>
            );
          })}
        </ol>
        <div className="pr-state" aria-live="polite">
          <FocusHeading as="h3" active={phase !== "ready"}>
            {current.label}
          </FocusHeading>
          <span className={phase === "failed" ? "blocked" : phase === "gate" ? "passed" : ""}>
            {current.ci}
          </span>
          <p>
            <Steady text={current.help} among={helps} />
          </p>
        </div>
      </div>
      <div className="actions review-actions">
        <div className="actions">
          {next[phase].map(([label, target], i) => (
            <button
              key={label}
              className={idle ? "outline" : i ? "outline blocked" : "primary"}
              disabled={idle}
              onClick={() => setPhase(target)}
            >
              {label}
            </button>
          ))}
        </div>
        <button className={phase === "ready" ? "primary" : "outline"} onClick={() => setPhase("draft")}>
          <Steady
            text={draft ? "Request changes again" : "Request changes"}
            among={["Request changes again"]}
          />
        </button>
      </div>
    </>
  );
}
