# Stacked

Each task gets its own worktree. A human decides whether to merge the changes.

## Language

**SoBreach**:
The umbrella brand for a family of experimental AI and developer engineering projects.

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
