// @vitest-environment happy-dom
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { portableSources } from "./skillSources";

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

// Stands in for the operating system's light or dark setting.
function setDevice(dark: boolean) {
  const query = Object.assign(new EventTarget(), {
    matches: dark,
    media: "(prefers-color-scheme: dark)",
  });
  vi.stubGlobal("matchMedia", (media: string) =>
    media.includes("color-scheme") ? query : { matches: true },
  );
  return (next: boolean) =>
    act(() => {
      query.matches = next;
      query.dispatchEvent(new Event("change"));
    });
}

// The toggle offers the opposite of the theme on screen.
function theme() {
  return screen.queryByRole("button", { name: "Light mode" }) ? "dark" : "light";
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  vi.useRealTimers();
});

describe("Stacked", () => {
  it("returns to Architecture from the SoBreach Stacked logo", () => {
    render(<App />);
    click("Setup guide");
    click("SoBreach Stacked");
    expect(screen.getByRole("heading", { name: "System architecture" })).toBeTruthy();
  });

  it("uses only the Stacked name on every page", () => {
    render(<App />);
    for (const page of ["Architecture", "Workflow", "Skills", "Setup guide"]) {
      click(page);
      expect(document.body.innerHTML).not.toMatch(/stack atlas/i);
    }
  });

  it("stops the film when search opens over it", () => {
    render(<App />);
    click("Watch the film");
    expect(document.querySelector("video")).toBeTruthy();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "Search Stacked" })).toBeTruthy();
    expect(document.querySelector("video")).toBeNull();
  });

  it("opens search as Search Stacked", () => {
    render(<App />);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "Search Stacked" })).toBeTruthy();
    expect(document.body.innerHTML).not.toMatch(/stack atlas/i);
  });

  it("shows the selected node and opens its setup phase", () => {
    render(<App />);
    expect(screen.getByText("t3 up")).toBeTruthy();
    expect(screen.getByText("Mac CoW")).toBeTruthy();
    click("Laptop");
    expect(screen.getByText("SnapShots + voice")).toBeTruthy();
    click("Phone");
    expect(screen.getAllByText(/on-device voice dictation/i).length).toBeGreaterThan(0);
    click("Build");
    expect(screen.getByText("/side, /fork")).toBeTruthy();
    click("Review");
    expect(screen.getByText("sol loop")).toBeTruthy();
    expect(screen.getByText("3–5 rounds")).toBeTruthy();
    click("View setup guide");
    expect(screen.getByRole("checkbox", { name: "Protect the main branch" })).toBeTruthy();
  });

  it("cycles from the last node to the first and restores the zoom", () => {
    render(<App />);
    click("Review");
    click("Next node");
    expect(screen.getByRole("heading", { name: "Laptop" })).toBeTruthy();
    click("Zoom in");
    expect(screen.getByText("125%")).toBeTruthy();
    click("Fit diagram");
    expect(screen.getByText("100%")).toBeTruthy();
  });

  it("pauses the timed walkthrough and finishes at human review", () => {
    vi.useFakeTimers();
    render(<App />);
    click("Play walkthrough");
    act(() => vi.advanceTimersByTime(7500));
    expect(screen.getByRole("heading", { name: "Phone" })).toBeTruthy();
    click("Pause walkthrough");
    act(() => vi.advanceTimersByTime(15000));
    expect(screen.getByText("Step 2 of 7")).toBeTruthy();
    click("Resume walkthrough");
    for (let i = 0; i < 5; i++) act(() => vi.advanceTimersByTime(7500));
    expect(screen.getByText(/I decide whether to merge/)).toBeTruthy();
    click("Finish walkthrough");
    expect(screen.getByRole("heading", { name: "Details" })).toBeTruthy();
  });

  it.each([
    ["iphone", "Phone"],
    ["Phone", "Phone"],
    ["mac mini", "Desktop"],
    ["Desktop", "Desktop"],
    ["skill library", "Skills"],
    ["push tester", "Guard tester"],
  ])("finds %s from another page and opens %s", (query, label) => {
    render(<App />);
    click("Workflow");
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const input = screen.getByRole("textbox");
    expect(document.activeElement).toBe(input);
    fireEvent.change(input, { target: { value: query } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const result = within(screen.getByRole("dialog")).getByRole("button", {
      name: new RegExp("^" + label),
    });
    expect(document.activeElement).toBe(result);
    fireEvent.click(result);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("heading", { name: label })).toBeTruthy();
  });

  it("combines group and text filters and opens the relevant skill", () => {
    render(<App />);
    click("Skills");
    click("Engineering Craft & Design");
    const filter = screen.getByRole("searchbox");
    fireEvent.change(filter, { target: { value: "verify-app" } });
    expect(screen.getByText(/No matching skills/)).toBeTruthy();
    click("All skills");
    click(/verify-app/);
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByRole("heading", { name: "Test the running app" })).toBeTruthy();
    click("Close");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it.each([
    ["cross-provider review", "sol loop"],
    ["vocabulary", "/domain-modeling"],
    ["interview", "/grilling"],
    ["vertical slice", "/implement"],
    ["acceptance criteria", "/to-spec"],
    ["refactor", "/tdd"],
  ])("keeps %s searchable in both search boxes", (query, command) => {
    render(<App />);
    click("Search");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: query } });
    const match = { name: new RegExp(command) };
    const results = within(screen.getByRole("dialog"));
    expect(results.getByRole("button", match)).toBeTruthy();
    click("Close");
    click("Skills");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: query } });
    expect(screen.getByRole("button", match)).toBeTruthy();
  });

  it.each([
    ["/ask-readiness", /green|pass/i, /merge conflicts?/i],
    ["/session-handoff", /pin\b/i, /settle.*(thread|session)/i],
    ["/wizard", /bash/i, /person.*runs?|run.*locally/i],
    ["/council-protocol", /shared notes/i, /hash/i],
  ] as const)("explains the actual work of %s in Skills", (command, first, second) => {
    render(<App />);
    click("Skills");
    click(new RegExp(command));
    const dialog = screen.getByRole("dialog", { name: command });
    expect(dialog.textContent).toMatch(first);
    expect(dialog.textContent).toMatch(second);
  });

  it("ranks visible matches ahead of hidden aliases in both search boxes", () => {
    render(<App />);
    click("Search");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "test" } });
    const searchButtons = within(screen.getByRole("dialog"))
      .getAllByRole("button")
      .filter((btn) => btn.getAttribute("aria-label") !== "Close");
    expect(searchButtons[0]?.textContent).toContain("/tdd");
    click("Close");
    click("Skills");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "test" } });
    const skillButtons = () =>
      within(screen.getByRole("region", { name: "Skills catalog" })).getAllByRole("button");
    expect(skillButtons()[0]?.textContent).toContain("/tdd");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "project" } });
    expect(skillButtons()[0]?.textContent).toContain("/new-project");
  });

  it("lists every installed skill in .agents/skills and keeps T3 thread commands separate", () => {
    const installed = readdirSync(".agents/skills")
      .filter((dir) => existsSync(join(".agents/skills", dir, "SKILL.md")))
      .map((dir) => (dir === "sol-loop" ? "sol loop" : dir === "full-stop" ? "full stop" : `/${dir}`))
      .sort();
    render(<App />);
    click("Skills");
    const allSkillButtons = within(
      screen.getByRole("region", { name: "Skills catalog" }),
    ).getAllByRole("button");
    const shown = allSkillButtons
      .map((btn) => within(btn).getByRole("heading", { level: 3 }).textContent?.trim())
      .sort();
    const project = within(screen.getByRole("region", { name: "Project tools" }))
      .getAllByRole("heading", { level: 3 }).map(title => title.textContent);
    expect(shown).toHaveLength(32);
    expect([...shown, ...project].sort()).toEqual([...installed, ...Object.keys(portableSources)].sort());
    expect(screen.queryByRole("button", { name: /\/side/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /\/fork/ })).toBeNull();
    click(/\/tdd/);
    expect(within(screen.getByRole("dialog")).getByText(/code review/i)).toBeTruthy();
    click("Close");
    click(/\/leaving-pr-comments/);
    expect(within(screen.getByRole("dialog")).getByText(/attribution/i)).toBeTruthy();
    click("Close");
  });

  it("walks through commands, notes side chats and forks, and explains prevention layers", () => {
    render(<App />);
    click("Workflow");
    expect(screen.getByText(/\/side/)).toBeTruthy();
    expect(screen.getByText(/\/fork/)).toBeTruthy();
    click("Next step");
    expect(screen.getByRole("heading", { name: "Write the spec" })).toBeTruthy();
    click(/Static analysis/);
    expect(screen.getByText(/4,000-byte/)).toBeTruthy();
    expect(screen.getByText(/oxlint/i)).toBeTruthy();
    click(/Verification/);
    expect(screen.getByText(/Chrome/i)).toBeTruthy();
  });

  it("saves progress across 21 tasks, preserves returning progress, and filters stale keys", () => {
    localStorage.setItem("atlas-steps", "0-0,9-9,bad-key");
    const app = render(<App />);
    click("Setup guide");
    expect(screen.getByText("1 / 21 complete")).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Configure input & capture" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Tune T3 interface & worktree hygiene" })).toBeTruthy();
    click("Next phase");
    fireEvent.click(screen.getByLabelText("Pair your iPhone"));
    app.unmount();
    render(<App />);
    click("Setup guide");
    expect(screen.getByText("2 / 21 complete")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Keep the hub awake"));
    expect(screen.getByText("1 / 21 complete")).toBeTruthy();
  });

  it.each([
    { saved: null, device: true, expected: "dark" },
    { saved: null, device: false, expected: "dark" },
    { saved: "invalid", device: false, expected: "dark" },
    { saved: "light", device: true, expected: "light" },
    { saved: "dark", device: false, expected: "dark" },
  ])(
    "opens $expected with saved choice $saved and dark device $device",
    ({ saved, device, expected }) => {
      setDevice(device);
      if (saved) localStorage.setItem("atlas-theme", saved);
      render(<App />);
      expect(theme()).toBe(expected);
    },
  );

  it("ignores device changes and remembers a manual choice after reload", () => {
    const changeDevice = setDevice(false);
    const app = render(<App />);
    changeDevice(true);
    expect(theme()).toBe("dark");
    changeDevice(false);
    expect(theme()).toBe("dark");
    app.unmount();
    changeDevice(true);
    render(<App />);
    expect(theme()).toBe("dark");
    click("Light mode");
    expect(theme()).toBe("light");
    changeDevice(false);
    changeDevice(true);
    expect(theme()).toBe("light");
    cleanup();
    render(<App />);
    expect(theme()).toBe("light");
  });
});
