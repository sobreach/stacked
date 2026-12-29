import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

function guard(command: string) {
  const result = spawnSync(".claude/hooks/pre-git-guard.sh", {
    input: JSON.stringify({ tool_input: { command } }),
    encoding: "utf8",
  });
  if (result.error) throw result.error;
  return result;
}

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
  "git push origin main",
  'sh -c "git push origin main"',
  'timeout 60 bash -lc "git push origin main"',
  'eval "git push origin main"',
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
