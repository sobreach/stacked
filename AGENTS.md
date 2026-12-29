# Project Brief (Sandbox)

## Commands
- Fast verify: `pnpm verify` (typecheck + oxlint + knip + unit tests)
- Live runtime proof: run `/verify-app` (`.agents/skills/verify-app/SKILL.md`)

## Hard Rules (Everything Else Lives in Code, Lint, or Skills)
1. **Sandbox isolation:** Stay strictly inside this repository. Never touch `~/squareV` or global user configs (`~/.claude`, `~/.codex`, `~/.agents`, `~/.t3`).
2. **Worktree only:** Never push directly to `main` or merge PRs. Stop at the human merge gate (`full-stop`).
3. **Domain vocabulary:** Create `GLOSSARY.md` and `docs/adr/` only on first real use via `/grill-with-docs` (delete superseded ADRs).
4. **5-Layer Inverted Pyramid:** Fix repeat mistakes in (1) Codebase & Types → (2) Static Analysis (`oxlint`, `knip`, CI) → (3) Verification (`/verify-app`) → (4) Prose & Skills → (5) Human Review. Run `/correct` and delete replaced prose.
5. **Prove it works:** "Compiles" is not done. Exercise the real feature path and show observed output before opening a PR.
6. **Cross-provider review:** Run `sol loop` (opposite model maker, 3-round cap) before `full stop` (`full-stop` has no built-in review step).
