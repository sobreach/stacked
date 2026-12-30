#!/usr/bin/env sh
set -eu

# pnpm forwards a leading `--` literally; strip it so both `pnpm gh pr ...` and `pnpm gh -- pr ...` work.
if [ "${1:-}" = "--" ]; then
  shift
fi

# Reject PR merges at the wrapper boundary regardless of leading flags or api endpoints.
group=""
action=""
skip_next=0
for arg in "$@"; do
  if [ "$skip_next" = "1" ]; then
    skip_next=0
    continue
  fi
  case "$arg" in
    -R|--repo)
      skip_next=1
      continue
      ;;
    -R=*|--repo=*|-*)
      continue
      ;;
  esac
  if [ -z "$group" ]; then
    group="$arg"
  elif [ -z "$action" ]; then
    action="$arg"
  fi
done

if [ "$group" = "pr" ] && [ "$action" = "merge" ]; then
  echo "BLOCKED: never merge PRs. Stop at the human merge gate." >&2
  exit 2
fi
if [ "$group" = "api" ]; then
  for arg in "$@"; do
    case "$arg" in
      */pulls/*/merge|*/pulls/*/merge\?*|*mergePullRequest*|*enablePullRequestAutoMerge*)
        echo "BLOCKED: never merge PRs. Stop at the human merge gate." >&2
        exit 2
        ;;
    esac
  done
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
