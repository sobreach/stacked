import type { Skill } from "./blueprint";

type Stop = {
  title: string;
  human: boolean;
  plain: string;
  tech: string;
  skill: Skill[0];
};

export const sandbox: Stop = {
  title: "Try the wrong thing",
  human: false,
  plain: "At a milestone, the team opens a disposable copy with made-up orders. A clerk saves 500 g twice while a manager edits the order. The receipt shows 500 kg.",
  tech: "At each milestone, seed an ephemeral Docker DB. Probe double submits and stale edits across roles. Trace the 500 g to 500 kg error, redact and tear down the DB.",
  skill: "/diagnosing-bugs",
};

export const journeys: { title: string; steps: Stop[] }[] = [
  {
    title: "Ship a New Feature",
    steps: [
      {
        title: "Agree on the job",
        human: true,
        plain: "I want a quote to expire after 30 days. I settle what counts as day one and save that decision on the task branch before the build starts.",
        tech: "Run /grill-with-docs. Commit glossary terms and decisions on the task branch before creating the build worktree from that commit.",
        skill: "/grill-with-docs",
      },
      {
        title: "Write the acceptance check",
        human: false,
        plain: "The agent writes down what I should see. The customer can accept on day 30. On day 31 the same link asks for a fresh quote.",
        tech: "Use /to-spec to publish the issue with the date boundary, time zone and a browser test through the customer link. Agree on the test before coding.",
        skill: "/to-spec",
      },
      {
        title: "Build one working slice",
        human: false,
        plain: "The agent shows the old link still works a day late, fixes it and opens both quotes in the running app to prove the boundary holds.",
        tech: "Check the worktree and branch. Run /implement with /tdd, one failing check at a time. Use /verify-app to drive days 30 and 31 in the production build.",
        skill: "/implement",
      },
      {
        title: "Get an independent review",
        human: false,
        plain: "If Codex built the change, Opus reads it without editing. The builder fixes real problems and sends the revised work back for another look.",
        tech: "Run sol-loop with a read-only reviewer from the opposite provider. Require approval on the exact head SHA. Cap at 3 rounds, up to 5 for high risk, then escalate.",
        skill: "sol loop",
      },
      {
        title: "Watch the checks",
        human: false,
        plain: "The agent opens the pull request and tracks the checks. If one fails, it shows the failure and fixes the cause. The request stays open.",
        tech: "Use full-stop and /babysit-pr to link a non-draft PR and watch CI. Recheck changed commits, resolve findings and leave auto-merge off.",
        skill: "full stop",
      },
      {
        title: "Sign off on the result",
        human: true,
        plain: "I try both links and read the changes. If the wording confuses me, I send it back. Otherwise I approve this version.",
        tech: "Compare the reviewed SHA with the green PR head. Check the runtime proof. Pushback returns it to a WIP draft. Sign off only on the reviewed revision.",
        skill: "/babysit-pr",
      },
      {
        title: "Merge and learn",
        human: true,
        plain: "I merge the approved change. If we’ve missed a deadline before, I ask what could prevent that mistake in every quote.",
        tech: "Only the human merges. Run /correct on repeat failures. Route every expiry calculation through one clock and retire duplicate instructions.",
        skill: "/correct",
      },
    ],
  },
  {
    title: "Start a New Project",
    steps: [
      {
        title: "Give four answers",
        human: true,
        plain: "I name the project, say what I’m building, choose a new or existing repository and pick a short prefix for issues.",
        tech: "Pass four inputs to /new-project. For example, Dispatch, web app, new repository and DSP. Confirm the target path before proceeding.",
        skill: "/new-project",
      },
      {
        title: "Prepare the outer folder",
        human: false,
        plain: "The agent creates a place for planning notes and safety checks. The project folder stays untouched.",
        tech: "Scaffold the outer workspace with notes and hooks beside repo/. Leave repo/ untouched, including hidden files and Git metadata.",
        skill: "/new-project",
      },
      {
        title: "Prove both locks refuse",
        human: false,
        plain: "Before writing anything in the project, the agent tries a forbidden save and upload in a throwaway copy. Both must fail for the expected reason.",
        tech: "Before any write inside repo/, run pre-commit and pre-push refusal probes with the same external hooks in disposable Git repos. Check exit codes, reasons and unchanged refs.",
        skill: "/approval-gate",
      },
      {
        title: "Describe one real job",
        human: true,
        plain: "With both locks proven, I describe how a dispatcher assigns a driver. If the handoff is unclear, I try a disposable screen first.",
        tech: "Activate the proven hooks, confirm their path and populate repo/spec/ with roles, examples and acceptance checks. Use /prototype for uncertain interactions.",
        skill: "/prototype",
      },
      {
        title: "Stack small changes",
        human: false,
        plain: "The agent makes one job work from start to finish. First assign a driver, then add the ability to reassign one.",
        tech: "Build and verify each vertical slice in its own worktree. Stack small PRs with explicit bases. Review each diff against its parent.",
        skill: "/implement",
      },
      {
        title: "Test like a busy person",
        human: false,
        plain: "Two dispatchers try to assign the same driver. One goes back, refreshes and clicks twice. The team checks what both people actually see.",
        tech: "Run brutal browser tests across personas on seeded fixtures. Exercise slow saves, stale tabs and retries. Check the stored assignment after reload.",
        skill: "/verify-app",
      },
      {
        title: "Make the launch decision",
        human: true,
        plain: "I check the evidence, know who can undo the release and decide whether the first team can start work.",
        tech: "Require green checks, independent review, a tested rollback and an owner for launch. Hold at the release gate until I explicitly approve.",
        skill: "/release-route",
      },
    ],
  },
  {
    title: "Kill a Bug for Good",
    steps: [
      {
        title: "Capture the bad result",
        human: true,
        plain: "I report a parcel showing 500 kg instead of 500 g. I remove personal details before saving the screenshot privately. Only its restricted link goes in the issue.",
        tech: "Use the Feedback Button. Redact PII before upload to a private screenshot store. File a link-only issue with access checks, no embedded image or bearer token.",
        skill: "/diagnosing-bugs",
      },
      {
        title: "Make it fail on demand",
        human: false,
        plain: "The agent trims the report to one order and one save. Enter 500 g, reopen the parcel and see 500 kg every time.",
        tech: "Run /diagnosing-bugs in a clean worktree. Reduce to a tight red repro with synthetic data. Isolate whether the unit changes on save or on read.",
        skill: "/diagnosing-bugs",
      },
      {
        title: "Keep the failing test",
        human: false,
        plain: "The agent saves a parcel and checks its weight after reopening. Once the test catches the mistake, the agent fixes it and repeats the original steps.",
        tech: "Write a failing regression through the public save and reload path. Fix the conversion, rerun the same test and confirm the original browser repro passes.",
        skill: "/tdd",
      },
      {
        title: "Review and ship the fix",
        human: false,
        plain: "Another provider checks the fix. The agent opens the change and waits for green checks. I make the merge decision and the team verifies the release.",
        tech: "Run sol-loop read-only with the opposite provider on the exact commit. Use full-stop and /babysit-pr. Wait for a human merge before checking the shipped fix.",
        skill: "sol loop",
      },
      {
        title: "Prevent the next mix-up",
        human: false,
        plain: "The team traces how the wrong weight slipped through. Follow the pyramid from a person noticing the mistake to code that can’t accept the wrong unit.",
        tech: "Run /correct. Climb the Reverse Pyramid from human review to branded units and one conversion owner. Remove reminders superseded by the stronger check.",
        skill: "/correct",
      },
    ],
  },
];

export const prevention = [
  {
    title: "Architecture & Types",
    plain: "I give one part of the app responsibility for converting weights. A price calculation that takes grams can no longer accept kilograms by accident.",
    tech: "Brand Grams and Kilograms as distinct types. Make one canonical config owner supply the unit and one adapter convert inputs. Passing kilograms to price(grams) fails compilation.",
    skill: "/codebase-design",
  },
  {
    title: "Static Analysis & CI",
    plain: "A check blocks new weight conversions outside the shared converter. It catches mistakes even on screens nobody opened during review.",
    tech: "Ban raw conversions outside the adapter in CI. The same ESLint pattern can ban local clock getters like getHours() outside a shared clock. Point the error to the approved helper.",
    skill: "/correct",
  },
  {
    title: "App Verification & Tests",
    plain: "The browser saves 500 g and reopens the order. If the receipt shows 500 kg again, the change fails its checks.",
    tech: "Test at the highest useful seam. Seed one parcel, submit through the UI, reload and assert the receipt and charge. Prove the regression fails on the old build.",
    skill: "/verify-app",
  },
  {
    title: "Prose & Skills",
    plain: "I put a 500 g example in the review instructions. That helps the next person, provided they remember to read it.",
    tech: "Record the unit convention and a boundary example in the relevant skill. Remove the reminder once the converter enforces it.",
    skill: "/writing-for-agents",
  },
  {
    title: "Human Review",
    plain: "I spot a half-kilo parcel billed as 500 kg. I can catch this order by eye, but the next reviewer might miss it.",
    tech: "Compare a seeded 500 g order to its 500 kg receipt. Flag the mismatch on the PR and keep the request open while the builder reproduces it.",
    skill: "/code-review",
  },
] satisfies Pick<Stop, "title" | "plain" | "tech" | "skill">[];
