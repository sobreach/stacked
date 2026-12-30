#!/usr/bin/env sh
set -eu

# Reject PR merges at the wrapper boundary too (Hard Rule 2: human merge gate).
if [ "${1:-}" = "pr" ] && [ "${2:-}" = "merge" ]; then
  echo "BLOCKED: never merge PRs. Stop at the human merge gate." >&2
  exit 2
fi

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
