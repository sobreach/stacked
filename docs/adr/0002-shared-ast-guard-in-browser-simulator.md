# Share the real AST command guard with the browser simulator

The Workflow page includes an interactive Guard tester so visitors can test real shell commands against the local command guard. Rather than maintaining a separate regex mock in the UI, we extract a pure-JS command-guard engine shared by both the Claude `PreToolUse` hook and the browser app, and bundle `unbash` as a runtime dependency so the simulator runs the exact same shell AST parser and rules as production enforcement.

## Considered Options

- **Lightweight browser-only regex parser**: Rejected because it drifts from `.claude/hooks/pre-git-guard.mjs` and `src/ghGuard.mjs` whenever guard rules change, and cannot faithfully demonstrate wrapped-shell (`sh -c`, `eval`, `$(...)`) or quoted-argument handling.
- **Server-side evaluation endpoint**: Rejected because Stacked deploys as a static GitHub Pages site with no backend.

## Consequences

- `unbash` moves from `devDependencies` to `dependencies` and increases the client JS bundle slightly (zero transitive dependencies).
- Node-only CLI entrypoints (`scripts/gh-sobreach.sh` wrapper check and Claude hook stdin/exit handling) stay thin wrappers around pure-JS modules in `src/` so browser builds never pull in Node built-ins.
