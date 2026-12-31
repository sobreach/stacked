import {
  Laptop,
  Phone,
  Radio,
  Hub,
  Build,
  Debug,
  Review,
  WorkflowIcon,
  ArchitectureIcon,
  Library,
  SetupIcon,
} from "./Icons";

export const pages = {
  architecture: {
    label: "Architecture",
    icon: ArchitectureIcon,
    title: "System architecture",
    intro: "My Mac mini runs the coding agents. I check in from my laptop or phone.",
  },
  workflow: {
    label: "Workflow",
    icon: WorkflowIcon,
    title: "Daily workflow",
    intro:
      "One provider builds the change and an opposite provider reviews it through T3 Code. I decide what gets merged.",
  },
  skills: {
    label: "Skills",
    icon: Library,
    title: "Skills",
    intro: "Six daily commands, ten supporting skills and one check for the running app.",
  },
  setup: {
    label: "Setup guide",
    icon: SetupIcon,
    title: "Setup guide",
    intro:
      "Start with the Mac mini, then pair your devices and set up the repository. Progress saves in this browser.",
  },
};

export type Page = keyof typeof pages;

export const nodes = {
  laptop: {
    name: "Laptop",
    role: "Control device",
    icon: Laptop,
    phase: 1,
    summary:
      "I guide threads and preview the app in T3 Code. SnapShots (Double-Shift with “Include app text”) capture live UI with zero drag-and-drop, alongside local voice dictation.",
    specs: [
      ["Client", "Desktop app or web"],
      ["Capture", "SnapShots + voice"],
      ["Agents run on", "Mac mini"],
    ],
    action: "Web client",
    snippet: "https://app.t3.codes",
    tour: "I start with /grill-with-docs using local dictation or SnapShots, then /to-spec turns it into a plan I can test.",
  },
  phone: {
    name: "Phone",
    role: "Control device",
    icon: Phone,
    phase: 1,
    summary:
      "On my iPhone I use local on-device voice dictation (shared dictionary + transcript cleanup), track Live Activities and approve steps through T3 Connect.",
    specs: [
      ["Client", "T3 Code iOS"],
      ["Alerts", "Push + Live Activities"],
      ["Approval mode", "Supervised"],
    ],
    action: "Example voice prompt",
    snippet: "/grill-with-docs Add dark mode",
    tour: "I pick up the same thread on my iPhone. In Supervised mode I can approve the next step.",
  },
  connect: {
    name: "T3 Connect",
    role: "Connection layer",
    icon: Radio,
    phase: 1,
    summary:
      "T3 Connect links my approved devices to the Mac mini and sends iPhone alerts. Files can take a faster route over my local network or Tailscale.",
    specs: [
      ["Pairing", "Approval code"],
      ["Code lifetime", "10 minutes"],
      ["Direct route", "LAN or Tailscale"],
    ],
    action: "Check service",
    snippet: "t3 status",
    tour: "T3 Connect sends my instructions to the Mac mini and brings alerts back to my phone.",
  },
  mini: {
    name: "Desktop",
    role: "Compute hub",
    icon: Hub,
    phase: 0,
    summary:
      "When I close my laptop, my Mac mini keeps running Claude Code, Codex and Antigravity / Gemini in T3 Code. Fast copy-on-write worktrees, auto-cleanup, Background compaction and Zen defaults keep it quiet.",
    specs: [
      ["Environment", "Mac-Mini-Hub"],
      ["Worktrees", "Mac CoW"],
      ["Power mode", "Always on"],
    ],
    action: "Start service",
    snippet: "t3 up",
    tour: "On my Mac mini, each task gets a fast copy-on-write Git worktree, background compaction and automatic cleanup.",
  },
  build: {
    name: "Build",
    role: "Worktree 01",
    icon: Build,
    phase: 2,
    summary:
      "I build one vertical slice at a time at agreed test seams. Side chats (/side or /btw) answer quick questions cleanly, and /fork branches from a shared spec.",
    specs: [
      ["Access", "Read & write"],
      ["Threads", "/side, /fork"],
      ["App check", "/verify-app"],
    ],
    action: "Build from spec",
    snippet: "/implement",
    tour: "I run /implement in a worktree. Side chats keep detours clean, and refactoring waits for code review.",
  },
  debug: {
    name: "Debug",
    role: "Worktree 02",
    icon: Debug,
    phase: 2,
    summary:
      "I confirm worktree attachment, reproduce the bug on its own branch before fixing it and use /side or /btw for quick checks. A separate port lets both versions of the app run side by side.",
    specs: [
      ["Access", "Read & write"],
      ["First step", "Reproduce"],
      ["Local port", "Dynamic"],
    ],
    action: "Investigate a bug",
    snippet: "/diagnosing-bugs",
    tour: "If I hit a bug, I reproduce it in another worktree without disturbing the build.",
  },
  review: {
    name: "Review",
    role: "Read-only review",
    icon: Review,
    phase: 2,
    summary:
      "An opposite provider (Claude Code, Codex or Antigravity / Gemini) checks the diff and returns a structured head-commit verdict. I fix issues in Build and decide whether to merge.",
    specs: [
      ["Access", "Read only"],
      ["Review limit", "3–5 rounds"],
      ["Merge decision", "Human"],
    ],
    action: "Request review",
    snippet: "sol loop",
    tour: "An opposite provider reviews the change. Once the checks pass, I decide whether to merge.",
  },
} as const;
export type NodeId = keyof typeof nodes;
export const nodeIds = Object.keys(nodes) as NodeId[];

export const phases = [
  {
    title: "Mac mini hub",
    steps: [
      [
        "Keep the hub awake",
        "Prevent sleep when the display is off. Enable restart after a power failure. Lock the screen between sessions. If FileVault is on, sign in locally after a restart so T3 Code can run.",
      ],
      [
        "Install T3 Code and its command-line tool",
        "Download the desktop app from t3.codes/download. Run these commands on the Mac mini to start the background service, name the hub and check its status.",
        't3 up\nt3 environment name "Mac-Mini-Hub"\nt3 status',
      ],
      [
        "Approve new devices",
        "Sign in to T3 Connect under Sharing & access. Turn on “Publish agent activity” and “Require approval for new devices”. Choose Supervised to approve actions on your phone.",
      ],
      [
        "Connect model providers",
        "Sign in to at least two providers in T3 Code so one provider builds and an opposite provider reviews — for example, Claude Code, Codex and Antigravity / Gemini.",
      ],
      [
        "Configure input & capture",
        "Turn on Local Voice Dictation (on-device speech model, zero API cost), add project terms to the Shared Dictionary and enable lightweight transcript cleanup. Enable SnapShots (Double-Shift) with “Include app text” so window captures bring live UI structure into prompts with zero drag-and-drop.",
      ],
      [
        "Tune T3 interface & worktree hygiene",
        "Set tool-call mode to Zen so only final answers, approvals, questions and errors appear. Turn on “Open threads at your last message”, “Show finished paragraphs”, compact 2-line title-first sidebar rows and “Keep threads with a PR”. Assign a lightweight Low model for thread titles and source control, turn off “Suggest next prompt”, use Broadcast mode when screen-sharing, and enable auto-cleanup (preserving uncommitted work), Fast worktree checkout (Mac CoW) and Background compaction.",
      ],
    ],
  },
  {
    title: "Remote devices",
    steps: [
      [
        "Set up direct transfers",
        "Install standalone Tailscale on the Mac mini, laptop and iPhone. Files can move directly when the devices can reach each other. Keep T3 Connect on for iOS alerts.",
      ],
      [
        "Pair your laptop",
        "Open the T3 Code desktop app or app.t3.codes. Use the same T3 Connect account. Approve the code on the Mac mini within 10 minutes.",
      ],
      [
        "Pair your iPhone",
        "Install T3 Code on iOS and sign in. Approve the iPhone on the Mac mini. Turn on Device Notifications and Live Activity Updates, then add the Agent Activity widget.",
      ],
      [
        "Check both devices",
        "In Labs on each device, turn on “Fold background updates”. Send a test prompt from your iPhone. Open the same thread on your laptop.",
      ],
    ],
  },
  {
    title: "Repository",
    steps: [
      [
        "Protect the main branch",
        "Add a GitHub ruleset for main requiring a pull request and passing CI, and pair it with a local shell AST command guard plus a repo-scoped GitHub wrapper (for example, pnpm gh) that injects a project-only token and blocks PR merges across every agent.",
        undefined,
        "review",
      ],
      [
        "Isolate each task",
        "Set defaultThreadEnvMode to worktree in t3.json with setup, fixed preview, dynamic-port dev, verify and cleanup scripts (runOnWorktreeCreate, stopOnSettle, runOnSettle). Check worktree attachment before editing code.",
        "pnpm install --frozen-lockfile",
        "worktree",
      ],
      [
        "Write the project brief",
        "Keep AGENTS.md at or below 4,000 bytes in CI. Maintain GLOSSARY.md and docs/adr/ as terms and trade-offs crystallise, and add a communication-style rule so agents reply in plain, scannable prose.",
        'test "$(wc -c < AGENTS.md)" -le 4000',
      ],
      [
        "Verify a real feature",
        "Run the brief size check, strict TypeScript, oxlint, knip, unit tests and automated Chrome checks in pnpm verify. Use /verify-app in T3 Preview to drive real journeys and save runtime proof.",
        "pnpm verify",
      ],
    ],
  },
] as const;

export const skillGroups = ["Daily commands", "Agent skills", "Support", "Project"] as const;
export const skills = [
  [
    "/grill-with-docs",
    0,
    "Agree on the goal",
    "The agent asks what you want to change and why. Together you define unfamiliar terms in GLOSSARY.md and record hard-to-reverse design decisions in docs/adr/.",
    "Matt Pocock",
  ],
  [
    "/to-spec",
    0,
    "Write the spec",
    "Turn the conversation into a spec, agree on the highest test seams up front and publish it to the issue tracker with the ready-for-agent label.",
    "Matt Pocock",
  ],
  [
    "/implement",
    0,
    "Build one change at a time",
    "Confirm worktree attachment, build vertical slices test-first at agreed seams, commit on the task branch and finish with a two-axis code review.",
    "Matt Pocock",
  ],
  [
    "sol loop",
    0,
    "Get a second opinion",
    "Delegate review to an opposite provider’s review model with a structured verdict tied to the head commit. Cap at three rounds (up to five for security, auth, permissions, data loss or concurrency) before a person decides.",
    "Theo Browne",
  ],
  [
    "full stop",
    0,
    "Open a pull request",
    "Route GitHub writes through the repo-scoped wrapper, link the PR in T3 and watch CI until checks pass. Leave the pull request open for a human merge decision; pushback returns it to a WIP draft.",
    "Theo Browne",
  ],
  [
    "/correct",
    0,
    "Prevent repeat mistakes",
    "Catch a recurring mistake with types, a lint rule or a test. Keep written instructions for decisions that need judgment. Remove advice the checks now cover.",
    "Lauren Tan",
  ],
  [
    "/tdd",
    1,
    "Test-driven development",
    "Work in red-to-green vertical slices at pre-agreed seams: write one failing test, make it pass with the smallest change and repeat. Refactoring happens in code review, not inside the red-to-green loop.",
    "Matt Pocock",
  ],
  [
    "/diagnosing-bugs",
    1,
    "Reproduce a bug",
    "Confirm worktree attachment, turn the bug into a failing test and test one cause at a time while keeping secrets redacted. Repeat the original steps to prove the fix.",
    "Matt Pocock",
  ],
  [
    "/code-review",
    1,
    "Check the change",
    "Run two parallel reviews in fresh sub-agents: Standards (repo rules plus code-smell baseline) and Spec (fidelity to the originating issue), reported side by side.",
    "Matt Pocock",
  ],
  [
    "/babysit-pr",
    1,
    "Watch pull requests",
    "Track PRs and CI with T3 watch, log and rerun tools, send GitHub writes only through the repo-scoped wrapper and stop at the human merge gate.",
    "Theo Browne",
  ],
  [
    "/grilling",
    2,
    "Ask what matters",
    "Ask the questions that could change the plan in frontier rounds with recommended answers. Look up facts in the repo instead of asking the user.",
    "Matt Pocock",
  ],
  [
    "/domain-modeling",
    2,
    "Define shared terms",
    "Use a real example to agree on what a term means. Add it to GLOSSARY.md inline when it settles and offer an ADR only for hard-to-reverse, surprising trade-offs.",
    "Matt Pocock",
  ],
  [
    "/codebase-design",
    2,
    "Design simple interfaces",
    "Group related code behind a deep, narrow interface. Test it at the seam other code calls, even when the details inside change.",
    "Matt Pocock",
  ],
  [
    "/leaving-pr-comments",
    2,
    "Leave useful feedback",
    "Start every AI-authored pull request comment with a clear attribution callout, verify no secrets leak, keep feedback direct and confirm the comment URL before resolving a thread.",
    "Theo Browne",
  ],
  [
    "/setup-matt-pocock-skills",
    2,
    "Configure engineering skills",
    "One-time repository setup that wires issue-tracker instructions, triage labels and domain documentation layout for the engineering skill set.",
    "Matt Pocock",
  ],
  [
    "/create-verification-skill",
    2,
    "Scaffold app verification",
    "Interview a repository and generate a project-local verification skill with launch, doctor, drive, feature cards, evidence and cleanup steps.",
    "Lauren Tan",
  ],
  [
    "/verify-app",
    3,
    "Test the running app",
    "Drive the production build in T3 Preview (Incognito) using the feature map and run automated Chrome checks for keyboard, contrast, motion and layout stability with clean teardown.",
    "Project · Lauren Tan’s pstack",
  ],
] as const;

export const workflowToolNames = ["Worktree ports", "Guard tester", "Review feedback"] as const;
export type WorkflowToolName = (typeof workflowToolNames)[number];
type SearchId = Page | NodeId | (typeof skills)[number][0] | WorkflowToolName;

const searchAliases: Partial<Record<SearchId, string>> = {
  phone: "iPhone, voice dictation",
  mini: "Mac mini, Zen mode, Broadcast mode, Background compaction, CoW",
  laptop: "SnapShots, Double-Shift, dictation",
  skills: "Skill library",
  "Guard tester": "Push tester, command guard, gh wrapper",
  "Worktree ports": "cksum, dynamic port",
  "Review feedback": "Pushback, WIP draft, human merge gate",
  "/grill-with-docs": "Clarify the idea, assumptions, architectural decisions",
  "/to-spec": "Acceptance criteria, testable slices, seams",
  "/implement": "Build and prove, vertical slice, public interface, refactor",
  "sol loop": "Cross-provider review, model provider, GPT Sol",
  "full stop": "Ship to the human gate, PR, CI, WIP draft",
  "/correct": "Verification, recurring error",
  "/tdd": "Refactor, behavior test, seams",
  "/diagnosing-bugs": "Reproduce a failure, red test, hypothesis",
  "/code-review": "Acceptance criteria, standards, parallel review",
  "/babysit-pr": "CI, human gate, watch_pull_request",
  "/grilling": "Interview for clarity",
  "/domain-modeling": "Agree on vocabulary, ADR",
  "/leaving-pr-comments": "Write useful feedback, attribution callout",
  "/setup-matt-pocock-skills": "Issue tracker setup, triage labels",
  "/create-verification-skill": "Generate verify skill, feature map",
  "/verify-app": "Prove runtime behavior, readiness, feature cards, entry points, gotchas, Chrome checks",
};

function searchRank(query: string, id: SearchId, visible: string, extra = "") {
  const term = query.trim().toLowerCase();
  if (visible.toLowerCase().includes(term)) return 2;
  return [extra, searchAliases[id]].join(" ").toLowerCase().includes(term) ? 1 : 0;
}

export function rankSearch<T>(
  items: readonly T[],
  query: string,
  describe: (item: T) => [id: SearchId, visible: string, extra?: string],
) {
  return items
    .map((item) => ({ item, rank: searchRank(query, ...describe(item)) }))
    .filter(({ rank }) => rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ item }) => item);
}

export const layers = [
  [
    "Codebase & types",
    "Can the code rule out a mistake? A union type gives a check one status at a time, like pending, passed or failed.",
  ],
  [
    "Static analysis",
    "Can a tool catch it before the app runs? Strict TypeScript, oxlint AST bans, knip dead-code checks and the 4,000-byte AGENTS.md limit run on every change.",
  ],
  [
    "Verification",
    "Does the bug only show up in the running app? Automated Chrome checks guard keyboard, contrast, motion and layout stability, and /verify-app proves live user journeys.",
  ],
  [
    "Prose & skills",
    "Does the agent need context? Add a short instruction to the skill that needs it. Remove the advice it replaces.",
  ],
  [
    "Human review",
    "Do the checks tell the whole story? I still read the changes and decide whether to merge.",
  ],
] as const;
