# Guard tester

Compare the local AST command guard and repo-scoped GitHub wrapper with the simulated GitHub Ruleset.

## Sub-features

- `guard-entry` opens the local simulation.
- `guard-presets` compares local guard and ruleset verdicts across git push and gh commands.
- `guard-edit` parses custom shell commands and clears verdicts on blank input.

## How to get to it (user POV)

Choose Workflow → Guard tester, Architecture → Review → Guard tester, or Setup guide → Repository → Protect the main branch → Guard tester. Global search also finds Guard tester via `push tester`.

## Driving it with T3 Preview

Preconditions: Work only inside the browser. Note baseline page resources before interacting.

- **Entry.** Follow each route. Expect the focused Guard tester heading and Local simulation.
- **Presets.** Check all 8 presets: `Feature push`, `Read-only gh`, and `Wrapper write` pass locally (`Pass · exit 0`). `Push main` blocks locally (`Block · exit 2`) and in the ruleset (`Direct push blocked`). `Force push`, `Wrapped shell`, `Bare gh write`, and `Merge PR` block locally and fall outside the main push ruleset. Each local block marks the remote verdict `Hypothetical`.
- **Custom commands.** Enter `git push upstream HEAD:refs/heads/main` in Command for `Direct push blocked`. Enter `git commit -m "Document git push origin main"` for `Pass · exit 0`. Enter `hello world` for `Can’t check this command` and clear Command to blank for `Enter a command to test`, with both prior verdicts gone in each case.
- **Real parity.** Run `pnpm exec vitest run src/Guard.test.ts src/Workflow.test.tsx` to verify actual hook and wrapper subprocess exits match the browser evaluator.
- **Isolation.** Compare resources with the baseline. Check the launcher's request log and final Git ref comparison.

## Gotchas

Do not pass textbox examples to a terminal or shell. The real hook and GitHub are outside this browser exercise. Outside this ruleset does not imply permission.
