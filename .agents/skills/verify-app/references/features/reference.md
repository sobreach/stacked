# Library, search and setup

Find guidance, change the theme and check saved progress through a reload.

## Sub-features

- `search` navigates to pages, nodes and skill details.
- `library` combines category and text filters.
- `setup` saves and reverses checklist progress.
- `theme` opens dark and remembers the visitor’s choice.

## How to get to it (user POV)

Use the top navigation, Search button or Command/Control + K. The node inspector also offers View setup guide. A skill opens from its library card or a global search result.

## Driving it with T3 Preview

Preconditions: Fresh origin with no checked tasks, no saved theme and a light device setting. Return to this baseline after testing.

- **Search.** Choose Search. Enter `iphone` in Search pages, map and skills and press Enter. Expect Phone with the iPhone description. Repeat from Workflow for `Phone`, `Desktop`, `Mac mini`, and `push tester` (which opens Guard tester). Press Control + K, enter `volcano` for No results, then `verify-app` and Enter. Require the Test the running app dialog to remain open after the keypress. Press Escape. Reopen Search and choose Skills Page.
- **Library.** Choose Skills → Engineering Craft & Design. Enter `verify-app` in Filter skills. Expect No matching skills. Choose All skills then the /verify-app card. Verify the same dialog and choose Close.
- **Setup.** Choose Architecture → Review → View setup guide. Expect Repository. Check Isolate each task. Expect 1 / 21 complete. Open Worktree ports from that task, then Setup guide. Expect unchanged progress. Reload the same URL and choose Setup guide → Repository. Confirm the checkbox is still checked. Uncheck it for 0 / 21 complete.
- **Pack.** Check Download Starter Pack serves the Markdown under the site base and Copy Agent Kickoff Prompt provides a read-only opening assessment. Check Reboot recovery, Docker & load and Agent tiers.
- **Theme.** Switch the device appearance to dark and back without a saved choice. Expect Stacked to stay dark. Choose Light mode. Reload and expect Dark mode as the available action. Choose it and reload to confirm dark mode persists.

## Gotchas

A click cannot substitute for Enter here. The key must not activate the newly focused Close button. Reload resets navigation to Architecture. Reopen the intended phase before checking its saved state. Close the verification tab only after checking persistence.
