# Stack Atlas — Worktree ports, push protection, and review pushback

Status: ready-for-agent

## Problem Statement

Stack Atlas tells me to isolate tasks, protect the main branch, and stop for human review. I still have to guess which port a worktree will use, which protection would stop a push, and what happens when a reviewer asks for changes. I want to try those decisions without running commands or connecting a repository.

## Solution

Add three interactive tools to Workflow. I can compare worktree ports side by side, try a push against two independent protections, and move a sample pull request through pushback and back to the human merge gate. Architecture and Setup shortcuts open the relevant tool directly. All three work locally in the browser.

## User Stories

### Finding the tools

1. As a learner, I want to find all three tools in Workflow so that I can explore them without completing the command walkthrough.
2. As a developer inspecting Build or Debug, I want to open the calculator from node details so that I can compare worktree ports.
3. As a reviewer inspecting Review, I want shortcuts to push protection and pushback so that I can explore both safeguards.
4. As a developer following Setup, I want the repository tasks to link to the corresponding tools so that I can try each concept without changing checklist progress.
5. As a returning user, I want to keep using the architecture map, six commands, and five prevention layers so that my existing learning path still works.
6. As a keyboard or mobile user, I want labeled controls, readable results, and visible focus so that I can use each tool without a mouse or wide display.

### Worktree port calculator

7. As a developer, I want editable Build, Debug, and Review examples so that I can see three results immediately.
8. As a developer, I want to add, edit, and remove paths so that I can compare my own worktrees.
9. As a learner, I want to see the unsigned POSIX checksum, remainder, and resulting port so that I can reproduce the calculation.
10. As a developer using spaces or non-ASCII characters, I want the exact path bytes to count so that my result agrees with the native utility.
11. As a developer, I want empty rows excluded from calculation so that an unfinished entry cannot create a misleading result.
12. As a developer running parallel tasks, I want every colliding row identified by port so that I can see which tasks need attention.
13. As a developer, I want a repeated path distinguished from two different paths sharing a port so that I know whether I entered the same worktree twice.
14. As a developer, I want warnings to update when I edit or remove a row so that I can tell when a conflict has cleared.

### Push tester

15. As a learner, I want to select a push preset and edit it so that I can compare results without executing the text.
16. As a Claude Code user, I want a local hook verdict and reason so that I can see what the command guard checks.
17. As a contributor, I want a separate GitHub Ruleset verdict and reason so that I can see what applies to the destination branch across providers.
18. As a learner, I want to see both results even if the hook blocks the command so that I can compare their scope.
19. As a developer, I want examples for an ordinary feature push, protected branches, force pushes, and deletion so that I can see how the two protections differ.
20. As a developer, I want unsupported or ambiguous input called out so that I never mistake an unknown result for permission to push.
21. As a sandbox user, I want the tester clearly labeled as a simulation so that I know my input stays local.

### Pushback and the human merge gate

22. As a reviewer, I want to start with a named, open pull request ready for review so that I can see the change caused by pushback.
23. As a reviewer, I want Request changes to produce a WIP draft immediately so that unresolved work is visibly held back.
24. As an author, I want repeated pushback to preserve the original title with one `WIP:` prefix so that the title stays readable.
25. As an author, I want to submit a simulated fix and see the original title restored so that I can distinguish resolving feedback from passing CI.
26. As a learner, I want to trigger passing and failing checks myself so that I can inspect each outcome at my own pace.
27. As an author, I want to recover from failed checks so that I can try another fix without resetting the entire exercise.
28. As a reviewer, I want renewed pushback to invalidate earlier checks so that an old result cannot qualify a new revision.
29. As a maintainer, I want a passing revision to stop open and unmerged at the human merge gate so that the final decision remains mine.
30. As a learner, I want to reset the scenario from any state so that I can replay it without changing my other work.

## Implementation Decisions

### Navigation and scope

- Keep Workflow as the home of the tools. The existing command walkthrough and prevention pyramid remain available. The full stop step provides a direct entry to the pushback exercise.
- In Architecture, add shortcuts in the Build and Debug details for ports and in Review details for the push tester and pushback exercise. Preserve the map, walkthrough, and existing setup links.
- In Repository setup, link Isolate each task to ports and Protect the main branch to the push tester and human merge gate exercise. Keep shortcut actions separate from checkbox labels. Opening a shortcut selects Workflow and brings its destination into view and keyboard focus.
- Use existing theme and responsive conventions. Identify results in text as well as color. Keep long paths and commands readable on small screens. Simulation inputs need only live in memory and must stay separate from saved setup progress.

### Worktree ports

- Calculate from the UTF-8 bytes of the literal path, without an appended newline, shell expansion, path resolution, trimming, or Unicode normalization. An empty or whitespace-only entry has no result.
- Match the POSIX `cksum` utility, including the byte-length contribution and unsigned 32-bit result. Display the calculation as 3100 plus the checksum modulo 800. The inclusive range is 3100–3899.
- Refresh all affected results on every change. Group collisions by port across distinct paths, flag all participants, and identify duplicate entries separately. Preserve the calculated value even on conflict. Explain that the result predicts the configured port and says nothing about actual socket availability.

### Push protection

- Treat the editable command as inert text. Model one ordinary push with an explicit remote and a single identifiable destination. Support the preset forms below, including a branch refspec with an explicit destination. Explain when syntax or a missing destination prevents a verdict. Do not infer a current branch or remote from the host.
- Evaluate the local Claude Code hook against command text using the checked-in guard's matching semantics. Explain the matched branch or force flag and the corresponding exit result. Identify the hook as specific to the configured Claude Code environment.
- Independently evaluate the destination against the blueprint's simulated GitHub Ruleset for `main`. Direct pushes require a pull request instead. Force pushes and deletion are blocked. A pull request requires passing CI before the human merge gate. Explain that this policy applies across providers.
- For a destination outside the simulated ruleset, say “Outside this ruleset.” This makes no promise about other policies or credentials. Show the ruleset result as hypothetical when the local hook would stop the push. Never report that a push ran or succeeded.
- For unsupported input, clear stale results and identify any outcome that cannot be determined. Do not interpret shell operators, execute pasted text, or consult live Git or GitHub state.

### Pushback lifecycle

Keep the sample title, draft status, CI result, and available actions visible together. The initial state and the human merge gate are distinct. Only a pass for the current revision reaches the gate.

| Current state | User action | Observable result |
| --- | --- | --- |
| Ready for review | Request changes | WIP draft, one `WIP:` prefix, prior checks invalidated |
| WIP draft | Request changes again | Same draft and title, still unresolved |
| WIP draft | Submit fix | Fix submitted, original title restored, ready for fresh checks |
| Fix submitted | Start checks | CI running, no result yet |
| CI running | Fail checks | CI failed, gate unavailable |
| CI failed | Submit another fix | Fix submitted, failed result cleared |
| CI running | Pass checks | Human merge gate, open and unmerged |
| Any open state | New pushback | WIP draft immediately, any pending or previous CI result discarded |
| Any state | Reset | Original ready-for-review example, no draft prefix or check result |

Only offer actions valid for the current state. The sample remains open throughout. Auto-merge stays off and the pull request stays out of any merge queue. Reset affects only this exercise.

## Testing Decisions

Use the existing rendered Stack Atlas app as the single automated test surface. Follow the Vitest, Testing Library, and happy-dom examples for node navigation, walkthrough controls, and saved setup progress. Interact through named controls and assert visible results, accessible states, focus, and preserved progress. Avoid assertions about component structure, private state, or helper invocations.

### Calculator acceptance examples

Use these fixed outputs from native POSIX `cksum`. The sample directory names are inputs to the exercise. Tests must not compute expected results using the implementation under test.

| Path entered | Unsigned checksum | Worktree port |
| --- | ---: | ---: |
| `/work/atlas/build` | 3288331020 | 3720 |
| `/work/atlas/debug` | 3812403048 | 3748 |
| `/work/atlas/review` | 398891529 | 3429 |
| `/work/atlas/équipe A` | 1466813995 | 3495 |
| `/work/atlas/demo-126` | 3249453600 | 3100 |
| `/work/atlas/demo-85` | 2790520799 | 3899 |
| `/work/atlas/test-9` | 559785357 | 3657 |
| `/work/atlas/test-20` | 3172966957 | 3657 |

Enter the last two paths together. Verify both rows report the collision, then remove one and verify the warning clears. Repeat with duplicates, an empty entry, and an edited path containing spaces.

### Push tester acceptance examples

The local column records observed hook exits when the examples were supplied as text. The ruleset column describes the agreed simulation. Exercise the same presets and edits through the UI.

| Input text | Local hook | Simulated GitHub Ruleset |
| --- | --- | --- |
| `git push origin feature` | Pass, exit 0 | Outside this ruleset |
| `git push origin main` | Block, exit 2 | Block direct push, PR required |
| `git push origin master` | Block, exit 2 | Outside this ruleset |
| `git push --force origin feature` | Block, exit 2 | Outside this ruleset |
| `git push -f origin main` | Block, exit 2 | Block force push |
| `git push origin --delete main` | Block, exit 2 | Block deletion |

Also verify that an explicit destination drives the ruleset result, incomplete input clears the prior decision, and shell-like text remains inert. Neither result requires a live repository.

### Journey checks

- Enter each tool directly and through its shortcuts. Verify the correct destination receives focus, the selected setup tasks stay unchanged, and the existing walkthrough and prevention layers still work.
- Exercise every lifecycle transition above. Include repeated pushback, pushback during CI, a failed check followed by a new fix and pass, renewed pushback at the gate, and reset from a draft. Verify that no action can merge.
- Run the project verification suite and production build. Repeat the three journeys in a local browser at desktop and phone widths, including keyboard navigation and both themes. Confirm no external requests or command execution occur. Record the actions and observed results.

## Out of Scope

- Adding a remote, contacting a provider, executing Git or shell commands from the app, or creating or changing real pull requests, checks, rulesets, or branches.
- Changing the guard, hook configuration, worktree scripts, repository configuration, or architecture diagram.
- Parsing arbitrary shell syntax, reproducing every Git option, reserving ports, probing local services, or automatically resolving port collisions.
- Merging, auto-merging, queuing a merge, or retaining a history of entered paths and commands.

## Further Notes

Use the glossary meanings of worktree port, pushback, WIP draft, and human merge gate. The local hook and the simulated ruleset have different scopes by design. The calculator's collision example shows why isolated files and branches still need coordination over shared ports.

## Comments

### Local implementation verification

- The verification suite passed all 16 app tests, including the eight native checksum examples. The production build succeeded.
- In local Chrome at 1440 and 390 pixels in light mode and 1280 and 320 pixels in dark mode, the two collision fixtures flagged port 3657. Removing one cleared the warning. The UTF-8 example returned 3495.
- All six push presets showed the expected pair of verdicts. A destination of main blocked the direct push in the simulation. Shell-like input cleared the results. The browser made no requests after loading the app, and the tester treated each command as text.
- Repeated pushback kept one title prefix. A failed check allowed a retry. Pushback during the retry returned the exercise to draft. A fresh pass stopped at the human merge gate, open and unmerged. Further feedback and reset both worked.
- Keyboard navigation focused each tool. Submitting a fix focused Fix submitted, then Tab reached Start checks. Opening the tester from Setup preserved one completed task out of twelve.
