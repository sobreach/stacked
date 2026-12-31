# Stacked

Each task gets its own worktree. A human decides whether to merge the changes.

## Language

**SoBreach**:
Josh Auman’s independent work on AI-built software, including **Stacked** and **AI Software Verification Setup**.

**AI Software Verification Setup**:
A workshop that puts checks and an owner approval process in place for one workflow in one internal app.

**Fit call**:
A free conversation about the buyer’s workflow and whether the setup can work in their environment.

**Stacked**:
An interactive **SoBreach** guide to its creator’s own setup and workflow for coding with AI agents.
_Avoid_: Stack Atlas

**Worktree port**:
The local development port assigned to a worktree by its directory path. Different paths can share a port.

**Human merge gate**:
The point at which a pull request has passed its checks and awaits a human decision. The pull request stays open and unmerged.

**Pushback**:
A human objection, question about the diff, or request for changes on an open pull request. Pushback returns the pull request to a **WIP draft**.

**WIP draft**:
An open pull request marked as a draft with a single `WIP:` prefix on its title. It stays in draft while feedback is unresolved.

**Command guard**:
A local check that inspects shell commands before execution and blocks protected pushes, unguarded GitHub writes, and pull request merges to uphold the **Human merge gate**.
_Avoid_: Push hook, git hook

**Repo-scoped GitHub wrapper**:
A repository command that supplies a project-only token and enforces the **Human merge gate** for GitHub writes across every agent.
_Avoid_: Global gh, token script

**Cross-provider review**:
An iterative review loop in which an agent from a different model provider inspects a branch diff and returns a structured pass/fail verdict.
_Avoid_: Self-review

**Side chat**:
An ephemeral question branch inside a task thread (`/side` or `/btw`) that answers a question without adding noise to the main context.
_Avoid_: Subthread, fork

**Thread fork**:
A new independent task thread branched from an existing thread's history (`/fork`) to explore or build a separate path from a shared spec.
_Avoid_: Side chat

**SnapShot**:
A global window capture (`Double-Shift`) that attaches both an image and live application text to a prompt.
_Avoid_: Screenshot
