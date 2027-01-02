# Project Brief (Sandbox)

## Commands
- Local & CI: `pnpm verify` (types, lint, knip, tests, Chrome on both sites)
- Live runtime proof: run `/verify-app` (`.agents/skills/verify-app/SKILL.md`)
- GitHub writes (`sobreach/stacked`): only `./scripts/gh-sobreach.sh` or `pnpm gh`, which supply the token. After opening a PR call `link_pull_request`; never T3 `pull_request_create`

## Hard Rules
1. **Sandbox isolation:** Stay strictly inside this repository. Never touch `~/squareV` or global user configs (`~/.claude`, `~/.codex`, `~/.agents`, `~/.t3`).
2. **Worktree only:** Never push directly to `main` or merge PRs. Stop at the human merge gate (`full-stop`).
3. **Domain vocabulary:** Maintain `GLOSSARY.md` and `docs/adr/` via `/grill-with-docs` (delete superseded ADRs).
4. **5-Layer Inverted Pyramid:** Fix repeat mistakes in (1) Codebase & Types → (2) Static Analysis (`oxlint`, `knip`, CI) → (3) Verification (`/verify-app`) → (4) Prose & Skills → (5) Human Review. Run `/correct` and delete replaced prose.
5. **Prove it works:** "Compiles" is not done. Exercise the real feature path and show observed output before opening a PR.
6. **Cross-provider review:** Run `sol loop` (opposite provider, 3–5 round cap) before `full stop` (`full-stop` has no built-in review step).
7. **Plain English to the user:** Talk to Josh in blunt, plain business English—main points and recommendation first, scannable bullets, clickable links. Keep raw filenames, line numbers, script flags, and code jargon out of chat (keep full technical detail in code, docs, PRs, and agent briefs).

## Enforced Rules
| Rule | Enforced by |
| --- | --- |
| `AGENTS.md` stays <= 4,000 bytes | `pnpm agents-size` |
| Block protected and force pushes, merges and bare `gh` writes, including wrapped shells | `src/commandGuard.mjs`, `.claude/hooks/pre-git-guard.mjs`, `scripts/gh-sobreach.sh`, `src/Guard.test.ts`, `src/Workflow.test.tsx` |
| Strict types, zero warnings, no unused exports/types | `tsc --noEmit`, `oxlint --deny-warnings`, `knip` |
| Search Enter opens one result; Escape closes it; visible matches outrank hidden aliases in Search & Skills | Native form `onSubmit`, `rankSearch` (`src/blueprint.ts`), `.oxlintrc.json`, `App.test.tsx`, `keyboard.mjs` |
| Only one window is open at a time | `Shown` (`src/App.tsx`), `react/forbid-elements`, `App.test.tsx` |
| Tab reaches next review action across states | `FocusHeading`, `keyboard.mjs` |
| GitHub Pages `/stacked/` base & assets load with zero 4xx/5xx | `vite.config.ts`, `serve.mjs --keyboard`, `brand.mjs` |
| First paint honors dark default or saved theme; amber tracks active node | `index.html`, `src/theme.ts`, `App.test.tsx`, `brand.mjs` |
| Text >= 4.5:1 and focus rings >= 3:1 over painted pixels in both themes (incl. 820px & 1024px intros on all 4 pages) | `brand.mjs` |
| Every Chrome check runs beside a real 15px scrollbar, as on Linux and Windows | `withChrome` (`browser.mjs`), `no-restricted-imports` |
| SoBreach offer agrees across glossary, search and page. No retired phrases in text or labels. Only hero uses italic serif headings | `check-commercial.mjs` (`checkOffer`, `checkLanguage`, `checkHeadings`) |
| No sideways overflow at 320, 390, 768, 1440px | `brand.mjs` |
| Clicks never shift/resize steady UI across 6 widths | `Steady` (`src/Common.tsx`), `steady.mjs` |
| Motion animates only `transform`/`opacity`/colour, pauses off-screen, obeys reduced motion, slides marker to tab | `src/motion.tsx`, `motion.mjs` |
| Signals use map-relative percentages and paint on their paths from first load | `SignalFrame` (`src/motion.tsx`), `checkSignalPaint` and `strays` (`motion.mjs`) |
| Verification launcher removes its temp build and preserves Git refs (excluding T3 checkpoints) | Synchronous exit cleanup in `serve.mjs` |
| Skills match local + portable inventory. Reviewed credits and skill actions. No private or legacy strings in JS or pack | `skillSources.ts`, `App.test.tsx`, `serve.mjs` |
