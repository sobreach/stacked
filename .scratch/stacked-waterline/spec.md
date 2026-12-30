# Stacked — Apply the approved Round 5 SoBreach design

Status: implemented

## Problem Statement

I like the detail in Stacked. I want to follow a change from a device through isolated work to human review and still feel like I am in the world of the film. The current bright hardware, flat panels and orange controls feel disconnected from it. Putting water inside a box made the contrast with the rest of the page more obvious. Blurring that texture also made the interface look low resolution.

## Solution

Use the approved Round 5 study across Stacked. Let cool light fall through dark water across the page. Give hardware a dark metal finish and let amber reflections follow the selected device or worktree. Keep the water sharp and faint, with more opaque panels wherever people read. Preserve the existing information, tools, navigation and interaction model. Record the shared rules in the SoBreach design guide so future work carries the same identity.

## User Stories

### First visit and orientation

1. As a first-time visitor, I want Stacked to open in dark mode even on a light device, so that I see the intended first impression.
2. As a returning visitor, I want my saved light or dark choice respected from the first paint, so that I avoid a flash of the wrong theme.
3. As a reader who prefers light mode, I want a pale, legible interface around a dark diagram and command panels, so that the tools remain familiar.
4. As a visitor arriving from the film, I want the same cool depth and warm light throughout the app, so that the experience feels continuous.
5. As a developer, I want the existing page names, explanations, commands and examples preserved, so that I can still use Stacked as a technical reference.
6. As a visitor, I want the SoBreach wordmark and Stacked name to stay recognizable, so that I can identify the project and return home.
7. As a reader, I want sharp water detail at low contrast and a quiet background under text, so that my attention stays on the content.
8. As a visitor, I want the current page, selected item and primary action to have distinct, labeled cues, so that I can tell where I am and what I can do next.

### Architecture

9. As a learner, I want the dark-mode map to open directly into the surrounding page, so that the architecture feels part of one continuous scene.
10. As a developer, I want angled, unbranded hardware with accurate device names, so that I recognize the laptop, iPhone and Mac mini without vendor logos.
11. As a learner, I want T3 Connect and the three labeled layers to remain legible, so that I can trace control, compute and worktrees.
12. As a developer, I want Build, Debug and Review to have distinct symbols inside circular metal housings, so that I can distinguish the three isolated worktrees.
13. As a visitor, I want the initial Mac mini reflection and Node details to agree, so that I know what I am inspecting.
14. As a visitor selecting another node, I want the previous node to cool and the new one to light up, so that I can follow the change without losing my place.
15. As a learner, I want solid and dashed routes and their legend to remain clear, so that I can distinguish connection from isolation.
16. As a walkthrough viewer, I want one amber signal on the current route, so that I can follow work from the first prompt to human review.
17. As a walkthrough viewer, I want pause, resume, previous, next and finish to keep working, so that I can learn at my own pace.
18. As a map user, I want zoom, pan, fit, full screen and exit to preserve alignment, so that the devices, reflections and routes stay together.

### Reading and working

19. As a developer following Workflow, I want the selected command and prevention layer to stay obvious, so that I can follow the six commands and five layers in order.
20. As a developer comparing worktree ports, I want paths, results, duplicates and collisions to remain readable, so that I can tell which worktrees may share a port.
21. As a learner using Push tester, I want the two simulated verdicts and their reasons visible in words, so that I can understand each outcome independently of colour.
22. As a reviewer, I want to follow pushback through a WIP draft and fresh checks to the human merge gate, so that I can see why the pull request stays open and unmerged.
23. As a developer using Skill library, I want all 15 skills, filters, empty results and detail dialogs to stay accessible, so that I can find a command quickly.
24. As a visitor using global search, I want to open a page, node or skill from the keyboard, so that I reach the same state as direct navigation.
25. As a developer using Setup guide, I want checked tasks and progress to survive theme changes, shortcuts and reloads, so that I can resume work.
26. As a reader copying a command, I want readable monospace text and clear copy feedback, so that I can tell what I copied.
27. As a phone user, I want the map and inspector to stack and long text to wrap, so that I can reach every control without horizontal page scrolling.
28. As a keyboard user, I want visible focus against the brightest and darkest backgrounds, so that I can follow navigation and dismiss dialogs.
29. As a visitor using reduced motion, I want immediate transitions and a static selection cue, so that I receive the same information without movement.
30. As a SoBreach maintainer, I want shared brand rules separated from Stacked-specific map examples, so that I can reuse the identity in other projects.

## Implementation Decisions

### Identity and materials

- Round 5 is the visual baseline. Use the open composition and amber-edged controls from Round 4 B with the more opaque reading surfaces from A. The accompanying Round 5 reference gallery supersedes all earlier studies.
- Keep the SoBreach wordmark, cut, lockup, minimum size, clear space and motion. Keep the project name Stacked. Use original art throughout. Exclude film stills, photographic backdrops, Apple logos and other hardware branding. Keep device names and the SoBreach home-screen icon.
- Use deep blue-black water, cool silver highlights, slate metal and restrained amber. Round 5 anchors include near-black #080C10, heading #F4F4F1, body #C6D2DC, muted #A0B4C1 and amber #FFAC5D. Use semantic roles for surfaces, text, controls, states and focus. Preserve distinct, labeled success and error states.
- Continue one field of soft overhead light and fine water detail behind the header, heading, map and reading surfaces. Keep the thin amber line beside the heading. Use lower contrast and opacity to recede into the background. Preserve crisp ripple edges and avoid visible blocks, coarse grain, diffuse smears and bright streaks through text.
- Keep Inter for headings and prose. Use IBM Plex Mono for commands, small technical labels and tracked desktop navigation. Use compact sentence-case navigation on phones. Retain text labels and line icons. Use subtle metal edges, inset command surfaces and quiet, more opaque reading panels. Light primary controls at the perimeter with a subdued warm interior.
- Apply the system to the entire shell, dialogs, forms, tool results, progress, empty states and hover, active, focus and disabled states. Keep existing page order, hierarchy, technical copy and routes into tools.
- Maintain the SoBreach design guide as the shared brand authority. Document the approved colour roles, typography, surfaces, iconography, imagery exclusions, themes, motion, accessibility and Stacked examples. Reconcile the implemented palette and the guide during delivery.

### Theme, rendering and state

- Resolve the initial appearance before first paint and use the same decision at runtime. An existing valid saved choice wins. With no valid choice, use dark regardless of device appearance. Device changes alone never switch the app. Preserve existing saved preferences and checklist progress.
- In dark mode remove the map frame. In light mode retain a bounded dark diagram inside the pale shell. Keep command surfaces dark in both. Support loading, resizing and theme changes without a stale background, clipped controls or lost clicks.
- Anchor the reflection to the selected node, including selection from search, inspector navigation and walkthrough controls. Keep the initial Mac mini selected. Only the current node receives the bright pool. Keep selection visually separate from service health and simulation results.
- Use angled dark metal devices, legible screen details, circular worktree housings and simple, consistent line icons. Keep the existing seven-node topology, view controls, shortcuts and labeled connection styles. Make the inspector match the current selection even in rapid navigation.
- Keep background texture static. Preserve the existing signal and ripple motion rules, steady layout, waterline marker and theme transition. Restrict the amber walkthrough signal to the active route. Stop map loops off screen. Reduced motion removes animation while retaining labels, state and static lighting.
- Render for the displayed size and pixel density. Preserve detail at normal and high density without rebuilding a full-page texture on each animation frame. Keep effects decorative, outside the focus order and transparent to input. The reference captures describe the result, not a required graphics implementation.

## Testing Decisions

Use the rendered Stacked app as the single test surface. Exercise named controls and observe text, selection, focus, persistence, layout and rendered appearance. Avoid assertions about component internals, drawing calls, exact particle positions or generated markup.

1. **Theme and persistence.** Extend the existing Vitest and Testing Library app journeys. Test fresh light and dark devices, an invalid preference, saved light and dark, live device changes, toggling and reload. Update the device-following assumptions in browser brand and motion checks and the live theme journey. Run both actual themes explicitly. Verify the first visible frame and preserve checked tasks.
2. **Architecture.** Start on Mac mini, select Build, then Review, then find iPhone through search. Check the single selected label, aligned light and matching inspector after each action. Exercise all seven nodes, view controls, resized layouts, walkthrough pause and finish. Check the marker and signal paths with the existing browser motion checks.
3. **Workflow and reference pages.** Reuse the rendered workflow, keyboard and live verification journeys. Cover commands, prevention layers, the three simulations, failure and recovery through the human merge gate, search by Enter, Escape and focus return, library filters, copy feedback and saved setup progress. Confirm shortcuts leave the checklist intact.
4. **Visual acceptance.** Compare the running production build to the approved captures at 1440 × 960 and 390 × 844 CSS pixels. Inspect at 1× and 2× pixel density at native scale. Include Mac mini, Build, the light shell, phone layout, Workflow at the human gate, Skill library and Setup guide. Check ripple edges beneath the hub, surface detail near the heading, legibility of Node details and amber button edges. The foreground must remain the first thing a reader notices.
5. **Contrast and input.** Extend the existing browser brand checks for composited surfaces. A solid ancestor colour alone cannot prove contrast over textured or translucent layers. Check representative bright and dark regions beneath text and focus indicators in both themes. Require at least 4.5:1 for text and 3:1 for focus rings. Verify that background layers never intercept clicks or keyboard focus.
6. **Responsive behaviour and motion.** Retain the six steady-layout widths of 320, 390, 440, 768, 1280 and 1440 pixels. Check horizontal overflow, small controls, wrapping and stable positions through content changes. Exercise reduced motion, rapid theme switches and clicks during fades. Confirm signals remain on their routes and motion ceases off screen.
7. **Delivery proof.** Run the project verification suite and the live app verification skill against the production build. Keep the observed journeys, screenshots and any differences from the approved study with the implementation handoff.

## Out of Scope

- Rewriting technical explanations, simplifying the app for the film audience or changing tools, simulations, review policy or the human merge gate.
- Embedding the film, publishing private film assets, adding audio or animating the water continuously.
- Redrawing the wordmark, inventing a Stacked logo or redesigning other SoBreach apps.
- New services, accounts, network dependencies, storage migrations or changes to deployment.

## Further Notes

The owner approved Round 5 after reviewing desktop, mobile, light mode and full-resolution water detail. The companion gallery contains only original app studies. Use them for visual comparison and keep interactive text, artwork and controls live in the product.
