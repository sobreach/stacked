# Stack Atlas

Stack Atlas explains how isolated work moves from a development environment to human review.

## Language

**Worktree port**:
The local development port assigned to a worktree by its directory path. Different paths can share a port.

**Human merge gate**:
The point at which a pull request has passed its checks and awaits a human decision. The pull request stays open and unmerged.

**Pushback**:
A human objection, question about the diff, or request for changes on an open pull request. Pushback returns the pull request to a **WIP draft**.

**WIP draft**:
An open pull request marked as a draft with a single `WIP:` prefix on its title. It stays in draft while feedback is unresolved.
