# Repo-scoped GitHub wrapper and fail-closed AST command guard

This repository runs inside a sandbox where the machine's global `gh` CLI authenticates to a different GitHub account and agents from multiple providers run side by side. We route all GitHub writes through a repo-scoped wrapper (`scripts/gh-sobreach.sh` / `pnpm gh`) that reads a repo-local token from `git-common-dir` and blocks PR merges and opaque GraphQL calls for every agent, while the Claude `PreToolUse` hook parses shell commands into an AST via `unbash` (failing closed if `unbash` is unavailable) to block protected pushes, wrapped-shell bypasses, merges, and bare `gh` writes. We also forbid T3's built-in `pull_request_create`, `pull_request_review`, and `pull_request_merge` tools so every write passes through the same wrapper and human merge gate.

## Considered Options

- **Global `gh` auth + regex push hook**: Rejected because global `gh` targets the wrong account, regex hooks are trivially bypassed by `sh -c` / `eval` / `$(...)` or false-positive on commit messages, and hooks only run inside Claude Code rather than across all providers.
- **GitHub rulesets alone**: Rejected as the sole control because rulesets protect `main` from direct pushes but do not prevent agents from merging approved PRs or writing under the wrong GitHub account.

## Consequences

- Every skill and agent that creates, comments on, or updates PRs must invoke `./scripts/gh-sobreach.sh` (or `pnpm gh`) and then call `link_pull_request` separately.
- Non-`git`/`gh` bootstrap commands (such as `pnpm install` in a fresh worktree) remain allowed before `unbash` is installed, while any `git push` or `gh` command fails closed until dependencies are present.
