// @vitest-environment happy-dom
import { execFileSync } from "node:child_process";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { App } from "./App";

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function edit(name: string, value: string) {
  fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } });
}

function visit(tool: string) {
  render(<App />);
  click("Workflow");
  click(tool);
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it("matches native POSIX checksums for the examples, UTF-8 input and both port boundaries", () => {
  visit("Worktree ports");
  for (const [name, path, checksum, port] of [
    ["Build", "/work/atlas/build", "3288331020", "3720"],
    ["Debug", "/work/atlas/debug", "3812403048", "3748"],
    ["Review", "/work/atlas/review", "398891529", "3429"],
    ["Build", "/work/atlas/équipe A", "1466813995", "3495"],
    ["Build", "/work/atlas/demo-126", "3249453600", "3100"],
    ["Build", "/work/atlas/demo-85", "2790520799", "3899"],
  ] as const) {
    edit(name + " path", path);
    const row = within(screen.getByRole("group", { name }));
    expect(row.getByText(checksum)).toBeTruthy();
    expect(row.getByText(port)).toBeTruthy();
  }
});

it("agrees with the host cksum for the current worktree and byte-sensitive paths", () => {
  visit("Worktree ports");
  const row = within(screen.getByRole("group", { name: "Build" }));
  const root = process.cwd();
  const paths = [
    root,
    root + "/fix branch",
    root + "/équipe/東京",
    root + "/e\u0301quipe/東京",
    root + "/feature-🚀 ",
    "/work/" + "a".repeat(249),
    "/work/" + "a".repeat(250),
    "/work/" + "a".repeat(251),
  ];
  for (const path of paths) {
    const output = execFileSync("/usr/bin/cksum", { input: path, encoding: "utf8" });
    const checksum = Number(output.split(/\s+/)[0]);
    edit("Build path", path);
    expect(row.getByText(String(checksum))).toBeTruthy();
    expect(row.getByText(String(3100 + (checksum % 800)))).toBeTruthy();
  }
});

it("distinguishes colliding worktree ports from duplicates and clears stale warnings", () => {
  visit("Worktree ports");
  edit("Build path", "/work/atlas/test-9");
  click("Add path");
  edit("Worktree 4 path", "/work/atlas/test-20");
  expect(screen.getByText("559785357")).toBeTruthy();
  expect(screen.getByText("3172966957")).toBeTruthy();
  expect(screen.getAllByText("Collision on 3657")).toHaveLength(2);
  edit("Debug path", "/work/atlas/test-9");
  expect(screen.getAllByText("Collision on 3657")).toHaveLength(3);
  click("Remove Worktree 4");
  expect(screen.queryByText(/Collision on/)).toBeNull();
  expect(screen.getAllByText("Duplicate path")).toHaveLength(2);
  edit("Debug path", "  ");
  expect(screen.queryByText("Duplicate path")).toBeNull();
  expect(screen.getAllByText("3657")).toHaveLength(1);
  expect(screen.getByText("Enter a path")).toBeTruthy();
});

it("compares observed hook exits with independent main ruleset verdicts for all presets", () => {
  visit("Push tester");
  for (const [preset, command, hook, policy] of [
    ["Feature", "git push origin feature", "Pass · exit 0", "Outside this ruleset"],
    ["Main", "git push origin main", "Block · exit 2", "Direct push blocked"],
    ["Master", "git push origin master", "Block · exit 2", "Outside this ruleset"],
    ["Force feature", "git push --force origin feature", "Block · exit 2", "Outside this ruleset"],
    ["Force main", "git push -f origin main", "Block · exit 2", "Force push blocked"],
    ["Delete main", "git push origin --delete main", "Block · exit 2", "Deletion blocked"],
  ] as const) {
    click(preset);
    expect(screen.getByDisplayValue(command)).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: "Claude Code hook" })).getByText(hook),
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: "GitHub Ruleset" })).getByText(policy),
    ).toBeTruthy();
    expect(
      within(screen.getByRole("region", { name: "GitHub Ruleset" })).getByText(
        /Free on public repos; Pro\/Team on private repos/,
      ),
    ).toBeTruthy();
    const hypothetical = getComputedStyle(screen.getByText("Hypothetical")).visibility;
    expect(hypothetical).toBe(hook === "Block · exit 2" ? "visible" : "hidden");
  }
});

it("distinguishes quoted push arguments from push examples inside commit messages", () => {
  visit("Push tester");
  edit("Push command", 'git commit -m "Document git push origin main"');
  expect(screen.getByText("Can’t check this command")).toBeTruthy();
  expect(screen.queryByText("Block · exit 2")).toBeNull();
  edit("Push command", 'git push origin "main"');
  expect(screen.getByText("Block · exit 2")).toBeTruthy();
  expect(screen.getByText("Direct push blocked")).toBeTruthy();
  edit("Push command", "git push origin 'feature'");
  expect(screen.getByText("Pass · exit 0")).toBeTruthy();
  expect(screen.getByText("Outside this ruleset")).toBeTruthy();
});

it("explains supported flags and shows a complete push when a flag is unsupported", () => {
  visit("Push tester");
  edit("Push command", "git push --tags origin feature");
  expect(screen.getByText(/--force.*--delete.*git push origin feature/)).toBeTruthy();
});

it("reads the explicit destination and clears both verdicts for unrecognized input", () => {
  visit("Push tester");
  edit("Push command", "git push upstream main:feature");
  expect(screen.getByText("Block · exit 2")).toBeTruthy();
  expect(screen.getByText("Outside this ruleset")).toBeTruthy();
  edit("Push command", "git push upstream HEAD:refs/heads/main");
  expect(screen.getByText("Direct push blocked")).toBeTruthy();
  for (const text of [
    "git push origin",
    "git push origin HEAD",
    "git push origin main;echo",
    "git push origin a b",
    "git push --all origin feature",
    "git push origin feature:",
    "git push origin bad..ref",
    "",
  ]) {
    edit("Push command", text);
    expect(screen.getByText("Can’t check this command")).toBeTruthy();
    expect(screen.queryByText(/exit [02]|blocked|Outside this ruleset/)).toBeNull();
  }
});

it("keeps one WIP prefix through repeated pushback and restores the original title on reset", () => {
  visit("Review feedback");
  const title = "Add dark mode to the dashboard";
  expect(screen.getByText(title)).toBeTruthy();
  expect(screen.getByText("Ready for review")).toBeTruthy();
  click("Request changes");
  click("Request changes again");
  expect(screen.getByText("WIP: " + title)).toBeTruthy();
  expect(screen.getByText("WIP draft")).toBeTruthy();
  click("Reset");
  expect(screen.getByText(title)).toBeTruthy();
  expect(screen.getByText("Ready for review")).toBeTruthy();
});

it("requires fresh checks after failure or pushback, and stops at the human merge gate", () => {
  visit("Review feedback");
  click("Request changes");
  click("Submit fix");
  expect(screen.queryByText(/^WIP:/)).toBeNull();
  expect(screen.getByText("Fix submitted")).toBeTruthy();
  click("Start checks");
  expect(screen.getByText("CI running")).toBeTruthy();
  click("Fail checks");
  expect(screen.getByText("CI failed")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Pass checks" })).toBeNull();
  click("Submit another fix");
  expect(screen.getByText("CI pending")).toBeTruthy();
  click("Start checks");
  click("Request changes");
  expect(screen.queryByRole("button", { name: "Pass checks" })).toBeNull();
  click("Submit fix");
  click("Start checks");
  click("Pass checks");
  expect(screen.getByText("Merge decision")).toBeTruthy();
  expect(screen.getByText("Open · unmerged")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /merge/i })).toBeNull();
  click("Request changes");
  expect(screen.getByText("WIP draft")).toBeTruthy();
  expect(screen.queryByText("CI passed")).toBeNull();
});

it("opens focused Workflow tools from node details, Setup and full stop without changing progress", () => {
  render(<App />);
  function follow(name: string) {
    click(name);
    expect(document.activeElement).toBe(screen.getByRole("heading", { name }));
  }
  for (const [node, tool] of [
    ["Build", "Worktree ports"],
    ["Debug", "Worktree ports"],
    ["Review", "Push tester"],
    ["Review", "Review feedback"],
  ] as const) {
    click("Architecture");
    click(node);
    follow(tool);
  }
  click("Commands");
  click(/full stop/);
  click("Try review feedback");
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Review feedback" }));
  click("Setup guide");
  click(/Repository/);
  fireEvent.click(screen.getByLabelText("Isolate each task"));
  for (const tool of ["Worktree ports", "Push tester", "Review feedback"]) {
    follow(tool);
    click("Setup guide");
    expect(screen.getByText("1 / 12 complete")).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Isolate each task", checked: true })).toBeTruthy();
  }
});

it("focuses a newly added path and keeps literal spaces while replaying a separate exercise", () => {
  visit("Worktree ports");
  click("Add path");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Worktree 4 path");
  edit("Worktree 4 path", "  /work/atlas/build  ");
  click("Review feedback");
  click("Request changes");
  click("Reset");
  click("Worktree ports");
  expect(screen.getByText("2370525289")).toBeTruthy();
});
