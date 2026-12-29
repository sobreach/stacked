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
