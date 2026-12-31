# Worktree ports

Compare literal worktree paths and spot port conflicts.

## Sub-features

- `ports-entry` opens the calculator and focuses its heading.
- `ports-checksum` shows unsigned POSIX checksums and ports in 3100–3899.
- `ports-conflict` distinguishes collisions, duplicates and blanks.

## How to get to it (user POV)

Choose Workflow → Worktree ports, Build or Debug → Worktree ports in Architecture, or Setup guide → Repository → Isolate each task → Worktree ports.

## Driving it with T3 Preview

Preconditions: Leave Workflow before starting to restore the three examples.

- **Entry.** Use each route above. Expect the focused Worktree ports heading. Use the shortcut below the Setup task without toggling its checkbox.
- **Checksums.** Expect Build 3716 (`/work/stacked/build`), Debug 3368 (`/work/stacked/debug`) and Review 3200 (`/work/stacked/review`). Enter `/work/atlas/équipe A` in Build path for 1466813995 and 3495. Replace with `/work/atlas/demo-126` for 3100, then `/work/atlas/demo-85` for 3899.
- **Native comparison.** On macOS, run `printf '%s' "$PWD" | /usr/bin/cksum` at the worktree root. Enter that same absolute path in Build path. Compare the first output number with Checksum and verify the displayed port equals 3100 plus the checksum modulo 800. The second output number is the byte count.
- **Conflict.** Enter `/work/atlas/test-9` in Build path. Choose Add path and enter `/work/atlas/test-20` in Worktree 4 path. Expect two Collision on 3657 warnings with different checksums. Choose Remove Worktree 4. Both warnings clear.
- **Duplicate.** Enter the same Build value in Debug path. Expect two Duplicate path labels. Replace Debug with spaces. Expect Enter a path and no warnings.

## Gotchas

Whitespace matters for nonblank paths. The range also shows 3100 and 3899. Read the value inside the named row. No port is reserved or probed.
