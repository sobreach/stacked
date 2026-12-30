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
    intro: "Explore the devices, connections, and worktrees behind your AI engineering stack.",
  },
  workflow: {
    label: "Workflow",
    icon: WorkflowIcon,
    title: "Daily workflow",
    intro: "Follow a change from the first question to a human merge decision.",
  },
  skills: {
    label: "Skill library",
    icon: Library,
    title: "Skill library",
    intro: "Six commands you run, eight supporting skills, and one project-specific check.",
  },
  setup: {
    label: "Setup guide",
    icon: SetupIcon,
    title: "Setup guide",
    intro:
      "Prepare your hub, pair your devices, and set up a repository. Progress saves in this browser.",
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
      "Use T3 Code on desktop or the web to steer threads, inspect full diffs, and preview the running app. The Mac mini does the heavy lifting.",
    specs: [
      ["Client", "Desktop or web"],
      ["Connection", "T3 Connect"],
      ["Runs on", "Mac mini"],
    ],
    action: "Web client",
    snippet: "https://app.t3.codes",
    tour: "Start a task on your laptop. Describe the change with /grill-with-docs and agree on a testable spec with /to-spec.",
  },
  phone: {
    name: "iPhone",
    role: "Control device",
    icon: Phone,
    phase: 1,
    summary:
      "Send voice prompts, monitor Live Activities, and review changes away from your desk. Use T3 Connect for background notifications.",
    specs: [
      ["Client", "T3 Code iOS"],
      ["Alerts", "Push + Live Activities"],
      ["Approval mode", "Supervised"],
    ],
    action: "Example voice prompt",
    snippet: "/grill-with-docs Add dark mode",
    tour: "Pick up the same thread on your phone. With a supervised session, you can approve the next action while away from your desk.",
  },
  connect: {
    name: "T3 Connect",
    role: "Connection layer",
    icon: Radio,
    phase: 1,
    summary:
      "Links approved clients to the hub and delivers iOS alerts. When reachable, a direct LAN or Tailscale route speeds up transfers.",
    specs: [
      ["Pairing", "Approval code"],
      ["Code lifetime", "10 minutes"],
      ["Direct route", "LAN or Tailscale"],
    ],
    action: "Check service",
    snippet: "t3 status",
    tour: "T3 Connect routes your instructions to the hub. A direct connection can carry transfers while Connect handles phone alerts.",
  },
  mini: {
    name: "Mac mini",
    role: "Compute hub",
    icon: Hub,
    phase: 0,
    summary:
      "The always-on host for T3 Code. Runs agents, manages worktrees, and keeps tasks moving even when your devices disconnect.",
    specs: [
      ["Environment", "Mac-Mini-Hub"],
      ["Service", "launchd"],
      ["Power mode", "Always on"],
    ],
    action: "Start service",
    snippet: "t3 up",
    tour: "The background service keeps the thread running. The hub creates an isolated working directory and branch for the task.",
  },
  build: {
    name: "Build",
    role: "Worktree 01",
    icon: Build,
    phase: 2,
    summary:
      "Implement the agreed spec in small vertical slices. Start with a failing test, then prove the behavior through the actual app.",
    specs: [
      ["Access", "Read & write"],
      ["Method", "Red → Green"],
      ["Runtime proof", "/verify-app"],
    ],
    action: "Build from spec",
    snippet: "/implement",
    tour: "Run /implement in the build worktree. Each slice gets a failing test, a small change, and a check against the running app.",
  },
  debug: {
    name: "Debug",
    role: "Worktree 02",
    icon: Debug,
    phase: 2,
    summary:
      "Reproduce a failure in a separate branch before fixing it. Give the running app a distinct port so it can coexist with other worktrees.",
    specs: [
      ["Access", "Read & write"],
      ["First step", "Reproduce"],
      ["Local port", "Dynamic"],
    ],
    action: "Investigate a bug",
    snippet: "/diagnosing-bugs",
    tour: "If a failure needs separate investigation, reproduce it in a debug worktree. Separate files and a distinct port keep the build undisturbed.",
  },
  review: {
    name: "Review",
    role: "Read-only review",
    icon: Review,
    phase: 2,
    summary:
      "Ask a reviewer from a different model provider to check the diff. Resolve findings in the build branch and leave the merge to a human.",
    specs: [
      ["Access", "Read only"],
      ["Round limit", "3 rounds"],
      ["Merge gate", "Human review"],
    ],
    action: "Request review",
    snippet: "sol loop",
    tour: "Run sol loop for up to three rounds with a different provider. Once clean, full stop opens the PR and watches CI. A human makes the merge decision.",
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
        "Prevent automatic sleep while the display is off. Enable restart after power failure. Lock the screen between sessions. After a FileVault restart, sign in locally to start the service.",
      ],
      [
        "Install T3 Code and its CLI",
        "Get the desktop app at t3.codes/download. Start the background service, name the hub, and check its status.",
        't3 up\nt3 environment name "Mac-Mini-Hub"\nt3 status',
      ],
      [
        "Approve new devices",
        "Under Sharing & access, sign in to T3 Connect. Enable Publish agent activity and Require approval for new devices. Choose Supervised for action prompts on your phone.",
      ],
      [
        "Connect model providers",
        "Sign in to two different providers on the hub, such as Claude Code and Codex. Use one to build and the other to review.",
      ],
    ],
  },
  {
    title: "Remote devices",
    steps: [
      [
        "Configure direct transfers",
        "Install standalone Tailscale on the hub, laptop, and iPhone for direct transfers when reachable. Keep T3 Connect enabled for iOS alerts.",
      ],
      [
        "Pair your laptop",
        "Open the desktop app or app.t3.codes. Sign in with the same T3 Connect account and approve the ten-minute code on the Mac mini.",
      ],
      [
        "Pair your iPhone",
        "Install T3 Code on iOS, sign in, and approve the device on the hub. Turn on Device Notifications and Live Activity Updates, then add the Agent Activity widget.",
      ],
      [
        "Tune the clients",
        "Enable Fold background updates in Labs on each client. Send a test prompt from your phone and open the same thread on your laptop.",
      ],
    ],
  },
  {
    title: "Repository",
    steps: [
      [
        "Protect the main branch",
        "Create a GitHub ruleset for main. Require pull requests and passing CI, then block force pushes and branch deletion. Keep the merge decision with a human.",
        undefined,
        "review",
      ],
      [
        "Isolate each task",
        "Set defaultThreadEnvMode to worktree in t3.json. Configure setup, dev, verify, and cleanup actions. Give each running app its own port.",
        "pnpm install --frozen-lockfile",
        "worktree",
      ],
      [
        "Define the brief",
        "Keep AGENTS.md within 4,000 bytes and enforce the limit in CI. Add a glossary and decision records only when a real definition or decision arises.",
        'test "$(wc -c < AGENTS.md)" -le 4000',
      ],
      [
        "Verify a real feature",
        "Combine strict TypeScript, oxlint, knip, and unit tests in the verify script. Use a project-local /verify-app skill to drive a feature and capture evidence in the running app.",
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
    "Clarify the idea",
    "Question assumptions and agree on the user’s goal. Capture shared terms and architectural decisions only as they become useful.",
    "Matt Pocock",
  ],
  [
    "/to-spec",
    0,
    "Write the spec",
    "Turn the agreed scope into observable acceptance criteria. Choose where the spec lives and split larger changes into small testable slices.",
    "Matt Pocock",
  ],
  [
    "/implement",
    0,
    "Build and prove",
    "Deliver one vertical slice at a time. Start with a failing test through a public interface, then implement, refactor, and verify the live feature.",
    "Matt Pocock",
  ],
  [
    "sol loop",
    0,
    "Cross-provider review",
    "Have one reviewer from a different model provider inspect the change. Address findings, recheck, and stop after three rounds. Escalate unresolved issues to a human.",
    "Theo Browne",
  ],
  [
    "full stop",
    0,
    "Ship to the human gate",
    "After review, prove the change, open a PR, and watch CI. Stop unmerged. If the human requests changes, return to a WIP draft and repeat the checks.",
    "Theo Browne",
  ],
  [
    "/correct",
    0,
    "Prevent repeat mistakes",
    "Choose the strongest layer that can catch a recurring error. Encode it in types, lint, or verification where possible and remove any redundant instructions.",
    "Lauren Tan",
  ],
  [
    "/tdd",
    1,
    "Test-driven development",
    "Write a failing behavior test, make it pass with the smallest change, then refactor. Repeat for the next behavior.",
    "Matt Pocock",
  ],
  [
    "/diagnosing-bugs",
    1,
    "Reproduce a failure",
    "Find a repeatable failure and record a red test. Check one hypothesis at a time, then confirm the fix against the original reproduction.",
    "Matt Pocock",
  ],
  [
    "/code-review",
    1,
    "Check the change",
    "Compare the implementation against both the project standards and the acceptance criteria. Tie feedback to observable problems.",
    "Matt Pocock",
  ],
  [
    "/babysit-pr",
    1,
    "Watch pull requests",
    "Use watch_pull_request for event-driven CI and review updates. Investigate failures and return to the human gate when the PR is ready.",
    "Theo Browne",
  ],
  [
    "/grilling",
    2,
    "Interview for clarity",
    "Explore the decisions that would change the solution. Ask focused questions and resolve dependencies before moving on.",
    "Matt Pocock",
  ],
  [
    "/domain-modeling",
    2,
    "Agree on vocabulary",
    "Define terms around concrete examples. Record a shared definition in GLOSSARY.md when first needed and retire superseded decisions.",
    "Matt Pocock",
  ],
  [
    "/codebase-design",
    2,
    "Design simple interfaces",
    "Keep related decisions together behind a small interface. Exercise the behavior through that boundary as the implementation changes.",
    "Matt Pocock",
  ],
  [
    "/leaving-pr-comments",
    2,
    "Write useful feedback",
    "Explain what breaks, where it happens, and how to reproduce it. Anchor each comment to the relevant change.",
    "Theo Browne",
  ],
  [
    "/verify-app",
    3,
    "Prove runtime behavior",
    "Launch the app, check readiness, drive a real feature, and capture the result. Maintain scoped feature cards with entry points, steps, and gotchas.",
    "Project · Lauren Tan’s pstack",
  ],
] as const;

export const layers = [
  [
    "Codebase & types",
    "Can the interface make the mistake impossible? Represent valid states with a union type.",
  ],
  [
    "Static analysis",
    "Can a mechanical check catch it? Enforce a lint rule or a CI budget such as the 4,000-byte AGENTS.md cap.",
  ],
  [
    "Verification",
    "Does the failure appear only at runtime? Add a regression journey that reproduces it through the app.",
  ],
  [
    "Prose & skills",
    "Does the fix require context or judgment? Keep a short instruction in the relevant skill and delete superseded advice.",
  ],
  [
    "Human review",
    "Reserve the final gate for decisions that need human judgment, including whether to merge.",
  ],
] as const;
