# Workflow and Review feedback

Explore the daily commands and return a WIP draft to the human merge gate.

## Sub-features

- `commands` walks the six commands and five prevention layers.
- `draft` applies one WIP prefix even after repeated pushback.
- `checks` retries failures, discards stale results and stops unmerged.

## How to get to it (user POV)

Choose Workflow → Commands. Open Review feedback from Workflow directly, from full stop → Try review feedback, from Architecture → Review, or from Setup guide → Repository → Protect the main branch.

## Driving it with T3 Preview

Preconditions: Begin with the default Commands view. Choose Reset if a previous PR exercise is visible.

- **Commands.** Confirm the T3 thread note mentions `/side`, `/btw` and `/fork`. Choose Next step for Write the spec. Choose Static analysis for the 4,000-byte example and Verification for automated Chrome checks. Choose full stop then Try review feedback. Check the focused Review feedback heading on this route and the other three routes above.
- **Playbooks.** Open Playbooks and try Play, Pause, Prev, Next and arrow keys. Switch Plain and Tech. Check seven steps each for the feature and project. In Kill a Bug for Good, switch Feedback Button to Sandbox / Brutal Testing. At step five choose Climb the Reverse Pyramid. Play a repeat bug from layer five to one. Open the linked skill, press Escape and choose Back to Playbooks. Expect step five with the selected source retained.
- **Draft.** Choose Request changes then Request changes again. Expect WIP draft and exactly one prefix on WIP: Add dark mode to the dashboard.
- **Checks.** Choose Submit fix. The original title returns. Press Tab from Fix submitted and Enter on Start checks. Choose Fail checks for CI failed. Choose Submit another fix then Start checks. Choose Request changes while CI runs. Expect WIP draft and no Pass checks action.
- **Gate.** Choose Submit fix → Start checks → Pass checks. Expect Merge decision, CI passed and Open · unmerged. Choose Request changes at the gate. The passed result clears. Choose Reset for Ready for review.

## Gotchas

Checks advance only on user action. Passing CI never merges. Changing Workflow views preserves the exercise, leaving Workflow discards it.
