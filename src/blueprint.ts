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
    intro: "I use one model to build the change and another to review it. I decide what gets merged.",
  },
  skills: {
    label: "Skills",
    icon: Library,
    title: "Skills",
    intro: "Six daily commands, eight supporting skills and one check for the running app.",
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
      "I use T3 Code to guide the agent and preview the app. The diff shows me every line the agent changed.",
    specs: [
      ["Client", "Desktop app or web"],
      ["Connection", "T3 Connect"],
      ["Agents run on", "Mac mini"],
    ],
    action: "Web client",
    snippet: "https://app.t3.codes",
    tour: "I start with /grill-with-docs to pin down the change. Then /to-spec turns it into a plan I can test.",
  },
  phone: {
    name: "Phone",
    role: "Control device",
    icon: Phone,
    phase: 1,
    summary:
      "On my iPhone I can dictate a prompt, check progress in Live Activities and approve the next step. T3 Connect sends the alerts.",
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
      "When I close my laptop, T3 Code keeps running on my Mac mini. Each task gets its own folder, called a Git worktree.",
    specs: [
      ["Environment", "Mac-Mini-Hub"],
      ["Service", "launchd"],
      ["Power mode", "Always on"],
    ],
    action: "Start service",
    snippet: "t3 up",
    tour: "On my Mac mini, each task gets a branch and a separate working folder (a Git worktree).",
  },
  build: {
    name: "Build",
    role: "Worktree 01",
    icon: Build,
    phase: 2,
    summary:
      "I build one part of the feature at a time. I start with a failing test and finish by trying the change in the app.",
    specs: [
      ["Access", "Read & write"],
      ["Test first", "Fail → Pass"],
      ["App check", "/verify-app"],
    ],
    action: "Build from spec",
    snippet: "/implement",
    tour: "I run /implement. The agent writes a failing test, makes it pass, then tries the change in the app.",
  },
  debug: {
    name: "Debug",
    role: "Worktree 02",
    icon: Debug,
    phase: 2,
    summary:
      "I reproduce the bug on its own branch before I fix it. A different port lets me run both versions of the app side by side.",
    specs: [
      ["Access", "Read & write"],
      ["First step", "Reproduce"],
      ["Local port", "Dynamic"],
    ],
    action: "Investigate a bug",
    snippet: "/diagnosing-bugs",
    tour: "If I hit a bug, I can reproduce it in another worktree without disturbing the build.",
  },
  review: {
    name: "Review",
    role: "Read-only review",
    icon: Review,
    phase: 2,
    summary:
      "I like a second opinion. A model from another provider checks the code changes. I make fixes in Build and decide whether to merge.",
    specs: [
      ["Access", "Read only"],
      ["Review limit", "3 rounds"],
      ["Merge decision", "Human"],
    ],
    action: "Request review",
    snippet: "sol loop",
    tour: "A second model reviews the change. Once the checks pass, I decide whether to merge.",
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
        "Sign in to two providers on the Mac mini. For example, use Claude Code to build and Codex to review.",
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
        "In GitHub, add a ruleset for main. Require a pull request and passing continuous integration (CI) checks. Block force pushes and branch deletion. Leave the merge to a person.",
        undefined,
        "review",
      ],
      [
        "Isolate each task",
        "Give each task a separate folder. Set defaultThreadEnvMode to worktree in t3.json. Add setup, dev, verify and cleanup actions. Use a different port for each running app.",
        "pnpm install --frozen-lockfile",
        "worktree",
      ],
      [
        "Write the project brief",
        "Keep AGENTS.md at or below 4,000 bytes. Run this check in CI. Start a glossary when you agree on a term. Record design decisions when the trade-offs matter.",
        'test "$(wc -c < AGENTS.md)" -le 4000',
      ],
      [
        "Verify a real feature",
        "Run strict TypeScript, oxlint, knip and unit tests in your verify script. Use the project’s /verify-app skill to try a feature in the running app and save the result.",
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
    "The agent asks what you want to change and why. Together you define unfamiliar terms and record design decisions worth keeping.",
    "Matt Pocock",
  ],
  [
    "/to-spec",
    0,
    "Write the spec",
    "Describe what someone should be able to do and how to check it. Break big changes into smaller ones you can test. Choose where to save the spec.",
    "Matt Pocock",
  ],
  [
    "/implement",
    0,
    "Build one change at a time",
    "Start with a failing test for one thing a user can do. Make it pass, clean up the code and try the change in the app.",
    "Matt Pocock",
  ],
  [
    "sol loop",
    0,
    "Get a second opinion",
    "A model from another provider reviews the code. Fix issues between rounds. After three rounds, ask a person to resolve any remaining issues.",
    "Theo Browne",
  ],
  [
    "full stop",
    0,
    "Open a pull request",
    "Test the reviewed change, open a pull request and watch the checks. A person decides whether to merge. Feedback returns it to draft for fixes and fresh checks.",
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
    "Write a test that fails, make it pass with the smallest change, then clean up the code. Repeat for the next behavior.",
    "Matt Pocock",
  ],
  [
    "/diagnosing-bugs",
    1,
    "Reproduce a bug",
    "Turn the bug into a failing test. Check one possible cause at a time, then repeat the original steps to confirm the fix.",
    "Matt Pocock",
  ],
  [
    "/code-review",
    1,
    "Check the change",
    "Compare the change with the spec and the project’s standards. For each issue, show where it happens and what goes wrong.",
    "Matt Pocock",
  ],
  [
    "/babysit-pr",
    1,
    "Watch pull requests",
    "Use watch_pull_request to track checks and review comments. Investigate failures, then leave the pull request open for a human decision.",
    "Theo Browne",
  ],
  [
    "/grilling",
    2,
    "Ask what matters",
    "Ask the questions that could change the plan. Settle the goal first, then ask how to get there.",
    "Matt Pocock",
  ],
  [
    "/domain-modeling",
    2,
    "Define shared terms",
    "Use a real example to agree on what a term means. Add it to GLOSSARY.md when you need it. Retire decisions that no longer apply.",
    "Matt Pocock",
  ],
  [
    "/codebase-design",
    2,
    "Design simple interfaces",
    "Group related code behind a small interface. Test it the way other code uses it, even when the details inside change.",
    "Matt Pocock",
  ],
  [
    "/leaving-pr-comments",
    2,
    "Leave useful feedback",
    "Attach each comment to the relevant change. Explain what breaks, where and how to reproduce it.",
    "Theo Browne",
  ],
  [
    "/verify-app",
    3,
    "Test the running app",
    "Start the app and wait until it’s ready. Try a feature and record what happened. Keep its test instructions up to date with the starting point, steps and known pitfalls.",
    "Project · Lauren Tan’s pstack",
  ],
] as const;

type SearchId = Page | NodeId | (typeof skills)[number][0];

const searchAliases: Partial<Record<SearchId, string>> = {
  phone: "iPhone",
  mini: "Mac mini",
  skills: "Skill library",
  "/grill-with-docs": "Clarify the idea, assumptions, architectural decisions",
  "/to-spec": "Acceptance criteria, testable slices",
  "/implement": "Build and prove, vertical slice, public interface, refactor",
  "sol loop": "Cross-provider review, model provider",
  "full stop": "Ship to the human gate, PR, CI, WIP draft",
  "/correct": "Verification, recurring error",
  "/tdd": "Refactor, behavior test",
  "/diagnosing-bugs": "Reproduce a failure, red test, hypothesis",
  "/code-review": "Acceptance criteria",
  "/babysit-pr": "CI, human gate",
  "/grilling": "Interview for clarity",
  "/domain-modeling": "Agree on vocabulary",
  "/leaving-pr-comments": "Write useful feedback",
  "/verify-app": "Prove runtime behavior, readiness, feature cards, entry points, gotchas",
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
    "Can a tool catch it before the app runs? My automated checks enforce the 4,000-byte limit on AGENTS.md.",
  ],
  [
    "Verification",
    "Does the bug only show up in the running app? Write a test that repeats the steps that exposed it.",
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
