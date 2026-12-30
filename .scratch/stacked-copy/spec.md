# Stacked copy pass and SoBreach voice

Status: implemented

## Problem Statement

I want to show people how I use AI agents to build software. Some of Stacked sounds like a sales pitch. Other parts read like instructions I wrote for the agents. “Does the heavy lifting” leaves out what my Mac mini does. “Implement the agreed spec in small vertical slices” assumes you already know how I work.

Someone coming from the film should be able to follow a change without knowing Git. A developer should still be able to recreate my setup. I want both readers to hear the same person.

## Solution

Give SoBreach a relaxed, direct voice and use Stacked to show how it sounds. Describe my setup in the first person, explain unfamiliar terms through the work they make possible and give readers precise instructions when it’s their turn. Keep labels short. Put hardware names, commands, decisions and limitations where readers need them.

## User Stories

### First visit and Architecture

1. As a first-time visitor, I want the opening line to tell me where the agents run and how the author checks in, so that the diagram makes sense at a glance.
2. As a reader new to AI coding, I want to know what an agent does and what the author decides, so that I can follow who is responsible for a change.
3. As a returning visitor, I want Architecture and Setup guide to sound distinct, so that I can choose between seeing the system and setting it up.
4. As a map reader, I want short names for all seven stops, so that I can follow the connections without reading a sentence on each device.
5. As a reader selecting Desktop or Phone, I want Details to name the Mac mini or iPhone and explain its role, so that I know which hardware the author actually uses.
6. As a laptop user, I want to know what keeps running when I close the lid, so that I understand why the Mac mini stays awake.
7. As a remote user, I want to understand how T3 Connect handles pairing and alerts and when a direct connection can carry transfers, so that I know why the setup uses both.
8. As someone new to Git, I want a concrete example of a worktree, so that I understand how a bug fix can stay separate from a feature in progress.
9. As a developer, I want to see which worktrees allow edits and where review fixes go, so that I can reproduce the separation between Build, Debug and Review.
10. As a walkthrough viewer, I want one clear point per stop, so that I can read it before the map advances.

### Workflow and simulations

11. As a learner, I want to follow the six daily commands from the first question through review and follow-up, so that I know when to use each one.
12. As a developer, I want to understand the order of a failing test, a small change and a check in the running app, so that I can tell what counts as finished.
13. As a reviewer, I want to know why a different provider reviews the change and what happens after three rounds, so that I know when a person takes over.
14. As a maintainer, I want each of the five prevention layers explained through a decision or example, so that I can choose where to catch a repeated mistake.
15. As someone trying the tools, I want to know what stays in my browser, so that I can experiment without worrying about changing a repository.
16. As a developer comparing worktree ports, I want to distinguish a repeated path from two paths that produce the same port, so that I know what to change.
17. As a developer choosing a port, I want to know that the calculator cannot tell whether it’s free, so that I know to check before starting another app.
18. As a reader trying a push, I want separate reasons for the local hook and GitHub ruleset results, so that I can see why they sometimes disagree.
19. As a reader entering an unsupported command, I want a useful correction and a valid example, so that I can try again without mistaking an old result for a new one.
20. As a contributor trying Review feedback, I want to see how a question or change request returns a pull request to a WIP draft, so that I understand why earlier results no longer count.
21. As a reviewer, I want the Merge decision state to say that checks passed and the pull request remains open, so that I know a person still decides whether to merge.

### Skills, setup and shared controls

22. As a reader browsing Skills, I want the purpose of each of the 15 skills in plain language, so that I can pick one without knowing its command.
23. As a developer, I want exact command names, examples and credits in each skill’s details, so that I can use the right command and trace its source.
24. As a reader following the Setup guide, I want direct instructions for the Mac mini, laptop, iPhone and repository, so that I can reproduce the parts I need.
25. As a returning reader, I want the guide to explain where progress is saved, so that I know which browser to come back to.
26. As a reader who remembers a device by its hardware name, I want to search for iPhone or Mac mini, so that I can still find it under its shorter label.
27. As a keyboard or screen reader user, I want controls, headings and feedback to use consistent names, so that I can follow each change of state.
28. As a reader using filters or copying a command, I want clear empty states and recovery instructions, so that I know what to try when something fails.
29. As a phone user, I want readable labels and stable controls in both themes, so that I can follow the walkthrough and simulations without losing my place.
30. As a SoBreach writer, I want shared voice guidance with examples from Stacked, so that future projects can sound familiar while describing their own subject.

## Implementation Decisions

### Voice and point of view

- Keep reusable SoBreach guidance in the design guide. Keep Stacked examples together there. Reserve the glossary for domain meanings.
- Sound like a person showing how they work. Use contractions, short sentences and concrete verbs. Explain a choice or trade-off when it helps. Use dry humour sparingly. Keep warnings and recovery instructions straightforward.
- Cut generic invitations, empty praise, filler, repeated headings and forced slogans. Avoid dramatic pauses and stock AI phrasing. Read the lines together to catch repetitive rhythms.
- Use “I” for the author’s choices in Architecture and Workflow. Describe what skills do in language that works in both Workflow and Skills. Address the reader directly in Setup guide. In simulations, explain the result and the next available action.
- Keep useful terms such as worktree, branch, diff, pull request and continuous integration. Give the reader a concrete meaning before relying on shorthand like PR or CI. Make each page understandable when opened from search.
- Keep the author’s real preferences separate from tool requirements. Avoid invented anecdotes, recommendations and claims about other hardware.

### Names and placement

| Surface | Agreed wording |
| --- | --- |
| Navigation, in order | Architecture, Workflow, Skills, Setup guide |
| Architecture map and walkthrough, in order | Laptop, Phone, T3 Connect, Desktop, Build, Debug, Review |
| Selected item panel outside the walkthrough | Details |
| Feedback simulation and its shortcuts | Review feedback |
| Final review state | Merge decision |

- Keep Desktop selected on first load. Use Phone and Desktop consistently in headings, accessible names and search results. Keep iPhone and Mac mini in the descriptions and Setup guide. Both the hardware name and the short label must find the same item. Distinguish the T3 Code desktop app from the Desktop machine.
- Use compact role labels such as “Compute hub”. Put “My Mac mini runs the agents” in the description. Keep the walkthrough step count and 7.5-second timing. Leave supporting detail in the regular panel.
- Cover page titles, introductions, metadata, map legend, roles, specifications, walkthrough, six commands, five prevention layers, three simulations, all skill groups and dialogs, and all 12 setup tasks. Review search, filters, placeholders, tooltips, accessible names, progress, copy feedback, errors and empty states. Keep existing wording where it already works.
- Keep shared descriptions consistent wherever they appear. Preserve exact command text, flags, paths, settings, product names, source credits, numeric limits and meaningful search terms. Keep configuration values such as Mac-Mini-Hub intact.

### Technical meaning

- A worktree gives a task its own working folder. Separate folders can still produce the same worktree port. Keep the full-path calculation, spaces, checksum, remainder and 3100–3899 range visible. Calculating a port neither checks availability nor reserves it.
- The push tester never executes the entered command. A configured local Claude Code hook and a simulated GitHub ruleset for main have different scopes. Keep exit codes, hypothetical remote results and the difference between being outside a rule and having permission.
- Keep cross-provider review distinct from the human merge gate. Review is read-only. Fixes go back to the build branch. Review stops after at most three rounds and unresolved issues go to a person.
- “Review feedback” covers pushback on an open pull request, including questions about the diff. Repeated pushback keeps a single `WIP:` title prefix. A fix needs fresh checks. “Merge decision” names the human merge gate. Passing checks leaves the pull request open and unmerged.
- Keep the boundary between explanation and action clear. Copying a command puts text on the clipboard. Setup tracks checkboxes in this browser. Simulations do not contact GitHub or change a live project.

## Testing Decisions

Use the rendered Stacked app as the test surface. Extend the existing app and Workflow tests and Chrome journeys. Check what a reader can find, operate and understand. Assert exact wording for agreed labels, commands and meaningful states. Review prose in context instead of freezing paragraphs in tests.

1. **Architecture and search.** Start on Desktop with Mac mini details and the service command. Select all seven items. Search separately for Phone, iPhone, Desktop and Mac mini from another page. Each query must open the correct item once with Enter. Verify Escape, focus return, walkthrough order, pause, resume and the return to Details.
2. **Workflow.** Follow all six commands, inspect the five layers and open each simulation from its existing shortcuts. Compare duplicate and colliding paths. Try all push presets and invalid input in the simulator. Confirm distinct verdicts and no stale result.
3. **Review feedback.** Request changes twice, submit a fix, fail checks, retry and interrupt a run with feedback. Pass fresh checks and confirm Merge decision, open and unmerged. Request changes again. Check the focused heading and next action at each step.
4. **Skills and Setup guide.** Open a skill by search and by filtering, check the empty state and compare its command with Workflow. Check copy feedback. Complete tasks across phases, follow a tool shortcut, reload and undo a check. Preserve existing progress and theme choices.
5. **Presentation.** Update affected selectors and live walkthrough instructions together. Run the full repository verification suite (pnpm verify) and the verify-app live Chrome walkthroughs on the production build. Check both themes, phone and desktop layouts, contrast, keyboard access, reduced motion and the existing six-width stability checks. Look for clipped labels and awkward wrapping.
6. **Editorial review.** Read all four pages, including alternate states, in the running app. Read the walkthrough at normal speed. Check that a newcomer can explain where the agents run, why tasks stay separate and who merges. Compare commands, settings, limits, credit lines and simulation explanations against the original behavior. Record observed results and any gaps.

## Out of Scope

Visual redesign, new pages or tools, changes to hardware support, new integrations, changes to Git or review policy, simulation logic, storage migrations and walkthrough timing. No changes to the film or other SoBreach apps.

## Further Notes

The labels above are settled. These lines illustrate the voice and can be tightened in context.

| Context | Example |
| --- | --- |
| Architecture | My Mac mini runs the agents. I check in from my laptop or phone. |
| Build | Each task gets its own folder, called a Git worktree. I can fix a bug without touching the feature I’m building. |
| Review | I use a model from another provider to review the code. I decide what gets merged. |
| Setup guide | Pair your iPhone with the Mac mini. |
| Merge decision | Checks passed. The pull request stays open until someone decides whether to merge it. |
