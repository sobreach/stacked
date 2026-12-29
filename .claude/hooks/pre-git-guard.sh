#!/usr/bin/env bash
# .claude/hooks/pre-git-guard.sh (chmod +x) — blocks direct push to main & force-push (<20 ms)
set -euo pipefail
cmd=$(node -e 'const i = JSON.parse(require("fs").readFileSync(0,"utf8")); process.stdout.write(i?.tool_input?.command || "");')
if printf '%s\n' "$cmd" | grep -Eq '\bgit\b.*\bpush\b.*(\bmain\b|\bmaster\b|--force(\s|$)|-f(\s|$))'; then
  echo "BLOCKED: never push directly to main or force-push. Push your feature branch and open a PR." >&2
  exit 2
fi
exit 0
