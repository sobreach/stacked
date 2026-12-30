#!/usr/bin/env sh
set -eu

# pnpm forwards a leading `--` literally; strip it so both `pnpm gh pr ...` and `pnpm gh -- pr ...` work.
if [ "${1:-}" = "--" ]; then
  shift
fi

# Enforce the merge gate through the same classifier used by the pre-command guard.
script_dir="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
node "$script_dir/../src/ghGuard.mjs" --check-wrapper "$@"

common_dir="$(cd "$(git rev-parse --git-common-dir)" && pwd)"
token_file="$common_dir/sobreach-token"
if [ ! -r "$token_file" ]; then
  echo "Missing repo-local GitHub token at $token_file (keep global gh on sqv-systems)." >&2
  exit 1
fi

token="$(tr -d '\r\n' < "$token_file")"
if [ -z "$token" ]; then
  echo "Empty repo-local GitHub token at $token_file." >&2
  exit 1
fi

GH_TOKEN="$token" exec gh "$@"
