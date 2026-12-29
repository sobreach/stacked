# Push tester

Compare the local Claude Code hook with the simulated GitHub Ruleset.

## Sub-features

- `push-entry` opens the local simulation.
- `push-presets` compares independent verdicts.
- `push-edit` reads the destination and clears ambiguous results.

## How to get to it (user POV)

Choose Workflow → Push tester, Architecture → Review → Push tester, or Setup guide → Repository → Protect the main branch → Push tester.

## Driving it with T3 Preview

Preconditions: Work only inside the browser. Note baseline page resources before interacting.

- **Entry.** Follow each route. Expect the focused Push tester heading and Local simulation.
- **Presets.** Choose Feature for Pass · exit 0 and Outside this ruleset. Choose Main for Block · exit 2 and Direct push blocked. Master and Force feature both block locally and fall outside the ruleset. Force main and Delete main block locally and show Force push blocked and Deletion blocked respectively. Each local block marks the remote verdict Hypothetical.
- **Destination.** Enter `git push upstream HEAD:refs/heads/main` in Push command. Expect Direct push blocked. Replace with `git push origin`. Expect Cannot determine verdicts with both prior results gone.
- **Quoting.** Enter `git push origin "main"` for Block · exit 2 and Direct push blocked. Enter `git commit -m "push main"` for Cannot determine verdicts. The simulator only accepts pushes. Run `pnpm exec vitest run src/Guard.test.ts` separately to verify actual hook exits using inert JSON fixtures.
- **Isolation.** Compare resources with the baseline. Check the launcher's request log and final Git ref comparison.

## Gotchas

Do not pass textbox examples to a terminal or shell. The real hook and GitHub are outside this exercise. Outside this ruleset does not imply permission.
