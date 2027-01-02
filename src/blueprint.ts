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
      "I use Pure Stacked in T3 Code. One provider builds, another reviews, and I decide what gets merged.",
  },
  skills: {
    label: "Skills",
    icon: Library,
    title: "Skills",
    intro: "32 Pure Stacked skills, from the first question to the human merge gate. Project tools are listed separately.",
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
        "Keep your workspace outside iCloud Drive, including synced Desktop and Documents. On the Mac mini, record the current power settings, prevent system sleep on AC and enable restart after power loss where supported. Let the display sleep and lock the screen.",
        "pmset -g custom\nsudo pmset -c sleep 0 autorestart 1\npmset -g custom",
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
        "Connect Opus through Claude Code and connect Codex in T3. Give one the build worktree and the other a read-only review. Swap roles on the next task.",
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
        "Install standalone Tailscale on the Mac mini and MacBook, and the iOS app on your iPhone. Files can move directly when the devices can reach each other. Keep T3 Connect on for iOS alerts.",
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
        "Before writing inside repo/, prove pre-commit and pre-push both refuse in a disposable sibling using the starter pack. Require a PR and green CI. Solo GitHub account? Use 0 required review approvals because you can’t approve your own PR. Require a typed phrase tied to the PR and commit before you merge by hand. Keep auto-merge off. A command guard and repo-scoped wrapper block agent merges.",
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
  {
    title: "Reboot recovery",
    steps: [
      [
        "Limit remote access",
        "Keep FileVault and the firewall on. If you need Remote Login, limit it to named users on a trusted network. Test key-only SSH in a second session before disabling password access for normal logins. Keep a local fallback and never forward SSH from the internet.",
      ],
      [
        "Test one real reboot",
        "Plan for local unlock. Apple silicon with macOS 26+ supports FileVault unlock over SSH after restart with Remote Login and a reachable pre-boot network. Try wired LAN with someone on site. The Tailscale app needs a user session. After signing in, check Login Items for Tailscale, Docker Desktop and T3 (or its background service). Reconnect from both devices.",
        "t3 status",
      ],
    ],
  },
  {
    title: "Docker & load",
    steps: [
      [
        "Leave the host idle",
        "In Docker Desktop, confirm Resource Saver is on and start at login is enabled (AutoStart: true). Try a MemoryMiB cap of 8192 on a 32 GB Mac or 4096–6144 on 16 GB. Check memory pressure under load. Keep zero idle containers or always-on runners.",
        "docker ps\ndocker system df",
      ],
      [
        "Give each test its own database",
        "Use an ephemeral Docker database with temporary storage. Publish 127.0.0.1:0:5432, set a unique COMPOSE_PROJECT_NAME per run and install a cleanup trap before startup. Read the assigned port, wait for health and seed fake data. The pack includes a parallel run example.",
      ],
      [
        "Gate heavy jobs",
        "Run mac-gate.sh before another build. Defer on memory pressure, rising swap or high sustained load. Inspect disk use first. If build cache is disposable, review the docker builder prune prompt. Never prune blindly with --volumes.",
      ],
    ],
  },
  {
    title: "Agent tiers",
    steps: [
      [
        "Tier 1 · Day-1 Lean",
        "Start with one builder and one read-only reviewer from the other provider. Share reviewed user skills through ~/.claude/skills/ and ~/.agents/skills/ so fresh T3 worktrees inherit them. Check discovery in both agents. Prove pre-commit and pre-push refuse in a throwaway repo before writing inside repo/. Follow the starter pack first.",
      ],
      [
        "Tier 2 · 3-Seat Command Desk Scale-Up",
        "Scale only when you have a queue and spare capacity. Give Build, Debug and Review separate worktrees. Route Opus builds to Codex review and Codex builds to Opus review. Keep Review read-only. Stop after 3 rounds (5 for high risk) and bring unresolved decisions to a person.",
      ],
    ],
  },
] as const;

export const skillGroups = ["Core Loop", "Engineering Craft & Design", "Safety, Release & Ops", "Research & Meta", "Project tools"] as const;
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
    "/diagnosing-bugs",
    0,
    "Reproduce a bug",
    "Confirm worktree attachment, turn the bug into a failing test and test one cause at a time while keeping secrets redacted. Repeat the original steps to prove the fix.",
    "Matt Pocock",
  ],
  [
    "/babysit-pr",
    0,
    "Watch pull requests",
    "Track PRs and CI with T3 watch, log and rerun tools, send GitHub writes only through the repo-scoped wrapper and stop at the human merge gate.",
    "Theo Browne",
  ],
  [
    "/create-verification-skill",
    0,
    "Scaffold app verification",
    "Interview a repository and generate a project-local verification skill with launch, doctor, drive, feature cards, evidence and cleanup steps.",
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
    "/code-review",
    1,
    "Check the change",
    "Run two parallel reviews in fresh sub-agents: Standards (repo rules plus code-smell baseline) and Spec (fidelity to the originating issue), reported side by side.",
    "Matt Pocock",
  ],
  [
    "/codebase-design",
    1,
    "Design simple interfaces",
    "Group related code behind a deep, narrow interface. Test it at the seam other code calls, even when the details inside change.",
    "Matt Pocock",
  ],
  [
    "/domain-modeling",
    1,
    "Define shared terms",
    "Use a real example to agree on what a term means. Add it to GLOSSARY.md inline when it settles and offer an ADR only for hard-to-reverse, surprising trade-offs.",
    "Matt Pocock",
  ],
  [
    "/grilling",
    1,
    "Ask what matters",
    "Ask the questions that could change the plan in frontier rounds with recommended answers. Look up facts in the repo instead of asking the user.",
    "Matt Pocock",
  ],
  [
    "/deslop",
    1,
    "Clean up a change",
    "Read the diff against nearby code. Remove redundant checks, speculative helpers and repeated explanations. Run the same checks before and after.",
    "SoBreach · Stacked",
  ],
  [
    "/no-comments",
    1,
    "Make the code explain itself",
    "Replace comments that narrate code with clear names. Preserve licence notices and the reasons behind surprising constraints.",
    "SoBreach · Stacked",
  ],
  [
    "/impeccable",
    1,
    "Refine the interface",
    "Review spacing, hierarchy, focus and contrast together. Check the busiest screen at phone width and with a keyboard.",
    "SoBreach · Stacked",
  ],
  [
    "/prototype",
    1,
    "Try a design before building",
    "Build a disposable interaction with sample data. Walk through the hardest decision and record what to keep before starting production work.",
    "SoBreach · Stacked",
  ],
  [
    "/new-project",
    1,
    "Start a new project",
    "Collect the name, kind, repository mode and issue prefix. Create the outer folder and prove both safety hooks refuse before writing inside repo/.",
    "SoBreach · Stacked",
  ],
  [
    "/approval-gate",
    2,
    "Stop for permission",
    "Name the action, scope and consequence. Wait for explicit approval before a protected action and stop if the target changes.",
    "SoBreach · Stacked",
  ],
  [
    "/ask-readiness",
    2,
    "Check what’s missing",
    "Separate facts the agent can look up from choices only a person can make. Ask the remaining questions together with recommended answers.",
    "SoBreach · Stacked",
  ],
  [
    "/release-route",
    2,
    "Choose a release path",
    "Trace which branch, checks and environment deliver the change. Record the rollback path and who can authorise release.",
    "SoBreach · Stacked",
  ],
  [
    "/mac-load-and-stall",
    2,
    "Check Mac capacity",
    "Inspect memory pressure, swap growth and busy processes before adding workers. Identify which job stalled and pause new work until the host recovers.",
    "SoBreach · Stacked",
  ],
  [
    "/pr",
    2,
    "Prepare a pull request",
    "Compare the task branch with its base. Explain the change, user impact and proof, then flag any risks for the person reviewing it.",
    "SoBreach · Stacked",
  ],
  [
    "/leaving-pr-comments",
    2,
    "Leave useful feedback",
    "Start every AI-authored pull request comment with a clear attribution callout, verify no secrets leak, keep feedback direct and confirm the comment URL before resolving a thread.",
    "Theo Browne",
  ],
  [
    "/session-handoff",
    2,
    "Pass work to another session",
    "Record the goal, branch, decisions, checks and next safe action. Leave credentials and private logs out of the handoff.",
    "SoBreach · Stacked",
  ],
  [
    "/wizard",
    2,
    "Guide a setup decision",
    "Walk through one choice at a time. Explain the default, record the answer and show the final plan before applying it.",
    "SoBreach · Stacked",
  ],
  [
    "/research",
    3,
    "Check a claim",
    "Find primary sources, compare dates and versions, then cite the evidence and call out what remains uncertain.",
    "SoBreach · Stacked",
  ],
  [
    "/unslop",
    3,
    "Edit for clarity",
    "Cut filler and inflated claims. Keep the concrete example, the evidence and the author’s voice.",
    "SoBreach · Stacked",
  ],
  [
    "/retro",
    3,
    "Review a finished task",
    "Compare the intended result with what shipped. Identify where work repeated and send one concrete prevention idea to /correct.",
    "SoBreach · Stacked",
  ],
  [
    "/writing-for-agents",
    3,
    "Write usable instructions",
    "Give an agent the goal, boundaries, starting point and observable finish. Replace repeated advice with an automated check where possible.",
    "SoBreach · Stacked",
  ],
  [
    "/council-protocol",
    3,
    "Compare independent opinions",
    "Give reviewers the same brief independently. Compare evidence, preserve disagreements and bring unresolved trade-offs to a person.",
    "SoBreach · Stacked",
  ],
  [
    "/verify-app",
    4,
    "Test the running app",
    "Drive the production build in T3 Preview (Incognito) using the feature map and run automated Chrome checks for keyboard, contrast, motion and layout stability with clean teardown.",
    "Project · Lauren Tan’s pstack",
  ],
  [
    "/setup-matt-pocock-skills",
    4,
    "Configure engineering skills",
    "One-time repository setup that wires issue-tracker instructions, triage labels and domain documentation layout for the engineering skill set.",
    "Matt Pocock",
  ],
] as const;
export type Skill = (typeof skills)[number];

export const workflowToolNames = ["Playbooks", "Reverse Pyramid", "Worktree ports", "Guard tester", "Review feedback"] as const;
export type WorkflowToolName = (typeof workflowToolNames)[number];
type SearchId = Page | NodeId | (typeof skills)[number][0] | WorkflowToolName;

const searchAliases: Partial<Record<SearchId, string>> = {
  phone: "iPhone, voice dictation",
  mini: "Mac mini, Zen mode, Broadcast mode, Background compaction, CoW",
  laptop: "SnapShots, Double-Shift, dictation",
  skills: "Skill library, Pure Stacked",
  setup: "Docker, Tailscale, FileVault, Tier 1, Tier 2, starter pack, MacBook",
  Playbooks: "Walk It Through, Ship a New Feature, Start a New Project, Kill a Bug for Good",
  "Reverse Pyramid": "repeat bug, inverted pyramid, five layers",
  "Guard tester": "Push tester, command guard, gh wrapper",
  "Worktree ports": "cksum, dynamic port",
  "Review feedback": "Pushback, WIP draft, human merge gate",
  "/grill-with-docs": "Clarify the idea, assumptions, architectural decisions",
  "/to-spec": "Acceptance criteria, testable slices, seams",
  "/implement": "Build and prove, vertical slice, public interface, refactor",
  "sol loop": "sol-loop, Cross-provider review, model provider",
  "full stop": "full-stop, Ship to the human gate, PR, CI, WIP draft",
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
  if (id.toLowerCase() === term && visible.toLowerCase().includes(term)) return 3;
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
