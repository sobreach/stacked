import { useEffect, useRef, useState } from "react";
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
    help: "A reviewer wants a higher contrast theme. Request changes to put the pull request on hold.",
    ci: "CI pending",
    step: 0,
  },
  draft: {
    label: "WIP draft",
    help: "The draft keeps its WIP prefix until you submit the fix. Any earlier check results are cleared.",
    ci: "CI paused",
    step: 1,
  },
  fixed: {
    label: "Fix submitted",
    help: "The title is restored. Start a fresh check run for the updated revision.",
    ci: "CI pending",
    step: 2,
  },
  running: {
    label: "CI running",
    help: "Choose the outcome of the simulated checks. New feedback will cancel this run.",
    ci: "In progress",
    step: 3,
  },
  failed: {
    label: "CI failed",
    help: "The contrast test failed. Submit another fix before you can run checks again.",
    ci: "Failed",
    step: 3,
  },
  gate: {
    label: "Human merge gate",
    help: "The current revision passed. The pull request stays open for a human decision. New feedback returns it to draft.",
    ci: "CI passed",
    step: 4,
  },
};
type Phase = keyof typeof phases;
const steps = [
  ["Review", GitPullRequest],
  ["Draft", MessageSquare],
  ["Fix", GitCommitHorizontal],
  ["Checks", FlaskConical],
  ["Human gate", UserCheck],
] as const;

export function Pushback() {
  const [phase, setPhase] = useState<Phase>("ready");
  const status = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (phase !== "ready") status.current?.focus();
  }, [phase]);
  const draft = phase === "draft";
  const current = phases[phase];
  const Icon = draft ? GitPullRequestDraft : GitPullRequest;

  return (
    <>
      <div className="pr-card">
        <div className="pr-title">
          <Icon />
          <h3>{draft ? "WIP: " : ""}Add dark mode to the dashboard</h3>
          <button onClick={() => setPhase("ready")}>
            <RotateCcw />
            Reset
          </button>
        </div>
        <div className="pr-meta">
          <span>Open · unmerged</span>
          <span>{draft ? "Draft" : "Non-draft"}</span>
          <span>Auto-merge off</span>
          <span>Not queued</span>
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
          <h3 ref={status} tabIndex={-1}>
            {current.label}
          </h3>
          <span className={phase === "failed" ? "blocked" : phase === "gate" ? "passed" : ""}>
            {current.ci}
          </span>
          <p>{current.help}</p>
        </div>
      </div>
      <div className="actions">
        {(draft || phase === "failed") && (
          <button className="primary" onClick={() => setPhase("fixed")}>
            {draft ? "Submit fix" : "Submit another fix"}
          </button>
        )}
        {phase === "fixed" && (
          <button className="primary" onClick={() => setPhase("running")}>
            Start checks
          </button>
        )}
        {phase === "running" && (
          <>
            <button className="primary" onClick={() => setPhase("gate")}>
              Pass checks
            </button>
            <button className="outline blocked" onClick={() => setPhase("failed")}>
              Fail checks
            </button>
          </>
        )}
        <button className={phase === "ready" ? "primary" : "outline"} onClick={() => setPhase("draft")}>
          {draft ? "Request changes again" : "Request changes"}
        </button>
      </div>
    </>
  );
}
