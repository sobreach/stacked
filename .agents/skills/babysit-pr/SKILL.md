---
name: babysit-pr
description: Monitor a pull request through review and CI. Use when the user asks to monitor, watch, or babysit a PR.
---

# Babysit PR

## Waiting

Never write your own polling or `sleep` loop. Use one watcher per PR:

- **In T3 Code:** Call `link_issue` whenever the PR addresses a GitHub issue
  (so it appears in T3's sidebar) and `link_pull_request` on PRs opened via
  `./scripts/gh-sobreach.sh`. Handle current checks and comments first, then
  call `watch_pull_request` and end your turn. Call `unwatch_pull_request`
  before handing off, blocking, or asking the user a question.
- **Outside T3 Code:** Run `scripts/pr-wait <pr> [--repo owner/name] [--until ready|green|any-change]`
  from this skill's directory (exit 0 = ready/merged, 1 = needs action, 2 = bad
  input).

If a wake needs no action, end your turn silently (never post "still waiting").
If watching fails on GitHub rate limits, check
`gh api rate_limit --jq .resources.graphql` and use REST endpoints
(`gh api repos/<owner>/<repo>/pulls/<n>` and `.../commits/<sha>/check-runs`)
when GraphQL is low.

## Reviews and CI

- In T3 Code, prefer `pull_request_read` and `ci_logs` for read-only PR/CI
  inspection, and `ci_rerun` for re-running failing checks (if `ci_rerun` hits
  a separate-account auth error on `sobreach/stacked`, pass the failing PR head
  run ID to `./scripts/gh-sobreach.sh run rerun <run-id> --failed`).
- Keep all GitHub PR writes (comments, edits, draft/ready toggles, resolving
  threads) strictly on `./scripts/gh-sobreach.sh` (or `pnpm gh`) +
  `link_pull_request` — never T3 `pull_request_create`, `pull_request_review`,
  or `pull_request_merge`.
- Act only on checks and comments newer than the latest push. Verify every bot
  finding against the code before changing anything, and separate real breaks
  from CI flakes.
- Read `.macroscope/check-run-agents/*.md` if present before replying to
  Macroscope findings.
- CodeRabbit is advisory: fix real bugs it catches, but never wait for it or
  hold a merge on it.
- Dismiss false positives or low-value asks with a written reason and resolve
  the thread (`leaving-pr-comments`).
- Keep the PR small: prove each fix, keep a permanent test only if it clears
  the repo's testing bar, and prefer deleting or narrowing code. If review
  fixes start growing the PR meaningfully, stop immediately and check with the
  user.

## Base branch and merge

- Run `git fetch` and check `main` before calling the PR ready
  (`watch_pull_request` alerts on conflicts, not `BEHIND`). Rebase if `BEHIND`,
  `DIRTY`, or if new base commits touch this PR's files.
- If another PR makes this one obsolete, unwatch, report it, and ask before
  closing unless closure was authorized.
- Never merge (not via CLI or T3 `pull_request_merge`); stop at the human merge
  gate, unwatch, and report that the PR is ready.
