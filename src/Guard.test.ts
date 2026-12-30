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
  "sh -c 'gh pr create --base main'",
  "gh issue create --title bug",
])("blocks bare mutating gh commands and points to scripts/gh-sobreach.sh: %s", (command) => {
  const result = guard(command);
  expect(result.status, result.stderr).toBe(2);
  expect(result.stderr).toContain("scripts/gh-sobreach.sh");
});

it.each([
  "gh pr merge 5 --squash",
  "GH_TOKEN=tok gh pr merge 5",
  "./scripts/gh-sobreach.sh pr merge 5",
  "sh scripts/gh-sobreach.sh pr merge 5",
  "pnpm gh -- pr merge 5",
])("always blocks PR merges even with a token or wrapper: %s", (command) => {
  const result = guard(command);
  expect(result.status, result.stderr).toBe(2);
  expect(result.stderr).toContain("never merge");
});

it.each([
  "gh pr view 5 --json state",
  "gh pr list",
  "gh auth status",
  "gh pr create --help",
  "./scripts/gh-sobreach.sh pr create --base main",
  "pnpm gh -- pr edit 5 --body updated",
  'GH_TOKEN="$(cat .git/sobreach-token)" gh pr create --base main',
  "env GH_TOKEN=tok gh pr edit 5 --body updated",
  'git commit -m "gh pr create"',
])("allows read-only gh, wrapper, explicit GH_TOKEN, and quoted gh text: %s", (command) => {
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
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
