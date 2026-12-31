---
name: sol-loop
description: Use when the user says "sol loop".
---

# sol-loop

Have a second model review your code in a loop before (or after) opening a PR.

Make the smallest possible changes to satisfy the reviewer. Push back on scope
creep. If the PR size starts to grow meaningfully from review changes, stop
immediately.

## Reviewer

Use OpenAI's latest GPT Sol model (via `delegate_task` with `role: "review"` in
T3 Code, or a native Sol subagent outside T3), unless the user names another
model. One reviewer at a time; it must not start subagents.

## Budget

- Up to 3 rounds (up to 5 for security, auth, permissions, data loss, or
  concurrency, or if the user asks).
- Stop early if a round only has nits, or if your edits are only docs,
  comments, formatting, or deleting redundant tests.

## 1. Scope

Check `git status --short` and keep unrelated changes out of scope (stop and
ask if they overlap). Find the base commit (`git merge-base HEAD
origin/<base-branch>` after `git fetch origin`, or `HEAD` for uncommitted work
only). Run the relevant checks before sending for review.

## 2. Review brief

Send this brief in round 1:

```
Review only. Do not edit, commit, push, comment on PRs, or start subagents.
Repo: <abs path>
Base: <base-sha> (diff with `git diff <base> [-- <paths>]`, plus untracked files in `git status --short`)
Head: <40-char HEAD sha>
Intent: <1-2 sentences>
Out of scope: <scope>
Checks: <results; note missing or pre-failing>

Read surrounding code. Find real bugs, broken callers, or mismatches with intent.
Skip style unless it hides a bug. Favor the smallest change.
Flag unneeded code, guards, or low-value tests (say whether to delete, trim, or fold).
Do not ask for tests on rare edge cases, UI polish, or nits. Only ask for a test if you name the realistic regression and why existing checks miss it.

Severity: blocker (intent is broken), should (real bug callers will hit), nit (everything else).
Reply format (or submit via `t3_submit_output` when `outputSchema` is set):
VERDICT: APPROVE or CHANGES
HEAD: <40-char HEAD sha reviewed>
S1 [blocker|should|nit] <file>:<line> <issue>. Fix: <suggestion>
```

### Structured verdict handoff (`outputSchema`)

When the dispatch tool supports `outputSchema` (for example `t3_thread_send` in
T3 Code follow-ups, read back as `output` via `t3_thread_wait` with
`untilOutput: true`, or any review dispatch that accepts `outputSchema`), pass
this schema so every round returns an explicit verdict, reviewed head SHA, and
severity-tagged findings:

```json
{
  "type": "object",
  "required": ["verdict", "headSha", "findings"],
  "additionalProperties": false,
  "properties": {
    "verdict": { "type": "string", "enum": ["APPROVE", "CHANGES"] },
    "headSha": { "type": "string", "minLength": 7 },
    "findings": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "severity", "location", "issue", "fix"],
        "additionalProperties": false,
        "properties": {
          "id": { "type": "string" },
          "severity": { "type": "string", "enum": ["blocker", "should", "nit"] },
          "location": { "type": "string" },
          "issue": { "type": "string" },
          "fix": { "type": "string" },
          "status": { "type": "string", "enum": ["open", "resolved", "still_open"] }
        }
      }
    }
  }
}
```

When using `delegate_task` without an `outputSchema` parameter, enforce the
same fields via the brief reply format (`VERDICT`, `HEAD`, and severity-tagged
findings). Treat any verdict as stale if `headSha` / `HEAD` no longer matches
current `HEAD` or if the scoped working-tree diff / untracked files changed
after dispatch.

## 3. Handle findings

Verify each finding and its severity yourself. Rare edge cases, other paths,
or bare "add a test" asks are nits no matter how they are labeled.

- **Agree:** Make the smallest fix (prefer deleting or narrowing code over
  adding helpers, caches, or options) and prove it works. Keep a permanent test
  only if it clears the repo's testing bar.
- **Disagree:** Reply with concrete evidence (`file:line`, test, or output).
- **Nit or out of scope:** Decline in one line and note it as a follow-up.

Re-run checks and `git diff --shortstat <base>`. If the PR grew meaningfully
from review changes, stop immediately and check with the user before doing more.

## 4. Follow-up rounds

Run another round only if a blocker or `should` is still open, or if behavior
code changed after the last review.

Send a fresh review task (or follow up the saved thread via `t3_thread_send`
with the `outputSchema` above) with the original brief, updated `Head`, what
you fixed or disputed (with evidence), and the diff since the last round. Ask
the reviewer to check only open findings and changed code, and mark each old ID
as `resolved` or `still_open` (with reason).

## 5. Finish

- **Approved:** `verdict` is `APPROVE`, `headSha` matches the current `HEAD`
  with an unchanged scoped diff/untracked tree since dispatch, and no blockers
  or `should` items are open on the current diff.
- **Stuck or out of rounds:** Summarize both sides in 2-3 lines each and let
  the user decide. Hitting the round limit is not approval.

Do not push during the loop. Push after approval only if asked. When pushing to
a PR, add above the model blurb:

`Reviewed with sol-loop: <N> rounds with <model display name>. Verdict: approved.`

Summarize: rounds, model used, diff size before/after, what changed, declined
findings, and whether you pushed.
