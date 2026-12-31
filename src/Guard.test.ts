import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

function guard(command: string, env = process.env) {
  const result = spawnSync(".claude/hooks/pre-git-guard.sh", {
    env,
    input: JSON.stringify({ tool_input: { command } }),
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  return result;
}

it("blocks push inspection failures but leaves dependency installation available", () => {
  // Simulate a fresh worktree without disturbing the installed parser.
  const loader = `
    import { registerHooks } from "node:module";
    registerHooks({ resolve(id, context, next) {
      if (id === "unbash") throw new Error("Missing parser");
      return next(id, context);
    } });
  `;
  const env = { ...process.env, NODE_OPTIONS: "--import=data:text/javascript," + encodeURIComponent(loader) };
  const push = guard("git push origin main", env);
  expect(push.status, push.stderr).toBe(2);
  expect(push.stderr).toContain("pnpm install");
  expect(guard("pnpm install", env).status).toBe(0);
});

it.each([
  'git commit -m "push main"',
  'git commit -m "Document git push origin main"',
  "git commit -m 'push main'",
  'git commit -m "main"',
  'echo "git push origin main"',
  'git push origin feature && git commit -m "main"',
  "git push origin feature",
  'git push origin feature --push-option="notify main team"',
  'git commit -m "push main" && git push origin feature',
])("does not block harmless command text: %s", (command) => {
  const result = guard(command);
  expect(result.status, result.stderr).toBe(0);
});

it.each([
  "sh -c",
  "sudo -E bash -c",
  "env MODE=test /bin/sh -c",
  "timeout 60 bash -lc",
  "exec zsh -c",
  "eval",
  "command eval",
])("inspects executable text inside %s without blocking quoted messages", (wrapper) => {
  const push = guard(`${wrapper} 'git push origin main'`);
  expect(push.status, push.stderr).toBe(2);
  expect(push.stderr).toContain("BLOCKED");
  const message = guard(`${wrapper} 'git commit -m "Document git push origin main"'`);
  expect(message.status, message.stderr).toBe(0);
});

it.each([
  "git push origin main",
  'git push origin main && git commit -m "update"',
  'git push origin "main"',
  "git push origin 'master'",
  'git -C "my worktree" push origin "HEAD:refs/heads/main"',
  'git commit -m "update" && git push origin main',
  "git push --force origin feature",
  "git push -f origin feature",
  "git push origin --delete main",
  'OUT="$(git push origin main)"',
  "nohup git push origin main",
  "pnpm exec git push origin main",
  "sudo -nu root git push origin main",
  "sudo -uroot git push origin main",
])("still rejects protected pushes: %s", (command) => {
  const result = guard(command);
  expect(result.status).toBe(2);
  expect(result.stderr).toContain("BLOCKED");
});

it.each([
  "gh pr create --base main --head feat --title t --body b",
  "gh pr edit 5 --body updated",
  "gh pr comment 5 --body note",
  "gh pr ready 5",
  "gh pr update-branch 5",
  "gh pr lock 5",
  "gh label create bug",
  "gh workflow run ci.yml",
  "gh api --method POST repos/sobreach/stacked/issues",
  "gh api repos/sobreach/stacked/issues -f title=hi",
  "gh api graphql -f query='mutation { addComment(input:{}) { clientMutationId } }'",
  "sh -c 'gh pr create --base main'",
  "env GH_TOKEN=tok gh pr edit 5 --body updated",
  "GH_TOKEN=tok gh pr edit 5 --body updated",
  "GH_TOKEN=tok sh -c 'export GH_TOKEN=; gh pr edit 5 --body updated'",
  "GH_TOKEN=tok env - gh pr edit 5 --body updated",
  "gh issue create --title bug",
])("blocks every write outside the wrapper, with or without a token, and points to scripts/gh-sobreach.sh: %s", (command) => {
  const result = guard(command);
  expect(result.status, result.stderr).toBe(2);
  expect(result.stderr).toContain("scripts/gh-sobreach.sh");
});

it.each([
  "gh pr merge 5 --squash",
  "env gh pr merge 5 -b pnpm gh",
  "sudo -u git pnpm gh pr merge 5",
  "env -C x/git pnpm gh pr merge 5",
  "env -S gh pr merge 5",
  "sudo -nu root gh pr merge 5",
  "sudo -uroot gh pr merge 5",
  "env -uHTTP gh pr merge 5",
  "env -- A=b gh pr merge 5",
  "GH_TOKEN=tok gh pr merge 5",
  "gh api -X PUT repos/sobreach/stacked/pulls/5/merge",
  "GH_TOKEN=tok gh api -X PUT repos/sobreach/stacked/pulls/5/merge",
  "GH_TOKEN=tok gh api graphql -f query='mutation { mergePullRequest(input:{}) { clientMutationId } }'",
  "GH_TOKEN=tok gh api graphql -f query='# comment with \" unmatched quote\nmutation { mergePullRequest(input:{id:\"1\"}) { clientMutationId } }'",
  "./scripts/gh-sobreach.sh pr merge 5",
  "./scripts/gh-sobreach.sh -R sobreach/stacked pr merge 5",
  "sh scripts/gh-sobreach.sh pr merge 5",
  "sh -e scripts/gh-sobreach.sh pr merge 5",
  "sh -- scripts/gh-sobreach.sh pr merge 5",
  "pnpm gh pr merge 5",
  "pnpm -s gh pr merge 5",
  "pnpm gh -- pr merge 5",
  'OUT="$(gh pr merge 5)"',
])("always blocks PR merges even with a token or wrapper: %s", (command) => {
  const result = guard(command);
  expect(result.status, result.stderr).toBe(2);
  expect(result.stderr).toContain("never merge");
});

it.each([
  "gh api graphql --input payload.json",
  "GH_TOKEN=tok gh api graphql --input payload.json",
  "gh api graphql -F query=@query.graphql",
  'gh api graphql -f query="$QUERY"',
  'GH_TOKEN=tok gh api graphql -f query="$QUERY"',
  "./scripts/gh-sobreach.sh api graphql --input payload.json",
])("blocks opaque GraphQL payloads that cannot be checked against the merge gate: %s", (command) => {
  const result = guard(command);
  expect(result.status, result.stderr).toBe(2);
  expect(result.stderr).toContain("opaque GraphQL");
});

it.each([
  "gh pr view 5 --json state",
  "gh pr list",
  "gh auth status",
  "gh api user --jq .login",
  "gh api repos/sobreach/stacked/pulls/5/merge",
  "gh api graphql -f query='{ viewer { login } }'",
  "gh pr create --help",
  "./scripts/gh-sobreach.sh pr create --base main",
  "./scripts/gh-sobreach.sh api repos/sobreach/stacked/issues/5/comments -f body='Do not call mergePullRequest'",
  "./scripts/gh-sobreach.sh api graphql -f query='mutation { addComment(input:{body:\"mergePullRequest\"}) { clientMutationId } }'",
  "./scripts/gh-sobreach.sh api graphql -f query='mutation($b: String!) { addComment(input:{body: $b}) { clientMutationId } }'",
  "pnpm gh pr edit 5 --body updated",
  "env FOO=1 pnpm gh pr comment 12 --body ok",
  "pnpm gh -- pr edit 5 --body updated",
  'git commit -m "gh pr create"',
])("allows read-only gh, wrapper, and quoted gh text: %s", (command) => {
  const result = guard(command);
  expect(result.status, result.stderr).toBe(0);
});

it("runs gh with the repo-local sobreach-token from root and linked worktrees", () => {
  const script = resolve("scripts/gh-sobreach.sh");
  const root = mkdtempSync(join(tmpdir(), "stacked-gh-"));
  try {
    const repo = join(root, "repo");
    const worktree = join(root, "wt");
    const bin = join(root, "bin");
    mkdirSync(repo);
    mkdirSync(bin);
    const stubGh = join(bin, "gh");
    writeFileSync(stubGh, '#!/bin/sh\nprintf "token=%s args=%s\\n" "$GH_TOKEN" "$*"\n');
    chmodSync(stubGh, 0o755);

    const git = (cwd: string, args: string[]) => {
      const res = spawnSync("git", args, { cwd, encoding: "utf8" });
      expect(res.status, res.stderr).toBe(0);
    };
    git(repo, ["init", "-q"]);
    git(repo, ["config", "user.name", "Test"]);
    git(repo, ["config", "user.email", "test@example.com"]);
    writeFileSync(join(repo, "README.md"), "hi\n");
    git(repo, ["add", "README.md"]);
    git(repo, ["commit", "-q", "-m", "init"]);
    git(repo, ["worktree", "add", "-q", "-b", "feat", worktree]);

    const env = { ...process.env, PATH: `${bin}:${process.env.PATH ?? ""}` };
    const missing = spawnSync(script, ["pr", "list"], { cwd: worktree, env, encoding: "utf8" });
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("sobreach-token");

    writeFileSync(join(repo, ".git", "sobreach-token"), "test-sobreach-tok\n");
    for (const cwd of [repo, worktree]) {
      const ok = spawnSync(script, ["pr", "create", "--base", "main"], { cwd, env, encoding: "utf8" });
      expect(ok.status, ok.stderr).toBe(0);
      expect(ok.stdout.trim()).toBe("token=test-sobreach-tok args=pr create --base main");
    }

    const stripped = spawnSync(script, ["--", "pr", "view", "5"], { cwd: worktree, env, encoding: "utf8" });
    expect(stripped.status, stripped.stderr).toBe(0);
    expect(stripped.stdout.trim()).toBe("token=test-sobreach-tok args=pr view 5");

    for (const allowedArgs of [
      ["api", "repos/sobreach/stacked/pulls/5/merge"],
      ["api", "repos/sobreach/stacked/issues/5/comments", "-f", "body=Do not call mergePullRequest"],
    ]) {
      const ok = spawnSync(script, allowedArgs, { cwd: worktree, env, encoding: "utf8" });
      expect(ok.status, ok.stderr).toBe(0);
    }

    for (const mergeArgs of [
      ["pr", "merge", "5"],
      ["-R", "sobreach/stacked", "pr", "merge", "5"],
      ["--repo=sobreach/stacked", "pr", "merge", "5"],
      ["api", "-X", "PUT", "repos/sobreach/stacked/pulls/5/merge"],
    ]) {
      const blocked = spawnSync(script, mergeArgs, { cwd: worktree, env, encoding: "utf8" });
      expect(blocked.status, blocked.stderr).toBe(2);
      expect(blocked.stderr).toContain("never merge");
    }

    const opaque = spawnSync(script, ["api", "graphql", "--input", "payload.json"], {
      cwd: worktree,
      env,
      encoding: "utf8",
    });
    expect(opaque.status, opaque.stderr).toBe(2);
    expect(opaque.stderr).toContain("opaque GraphQL");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
