// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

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
    for (const page of ["Architecture", "Workflow", "Skill library", "Setup guide"]) {
      click(page);
      expect(document.body.innerHTML).not.toMatch(/stack atlas/i);
    }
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
    click("Review");
    expect(screen.getByText("sol loop")).toBeTruthy();
    expect(screen.getByText("3 rounds")).toBeTruthy();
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
    expect(screen.getByRole("heading", { name: "iPhone" })).toBeTruthy();
    click("Pause walkthrough");
    act(() => vi.advanceTimersByTime(15000));
    expect(screen.getByText("Step 2 of 7")).toBeTruthy();
    click("Resume walkthrough");
    for (let i = 0; i < 5; i++) act(() => vi.advanceTimersByTime(7500));
    expect(screen.getByText(/A human makes the merge decision/)).toBeTruthy();
    click("Finish walkthrough");
    expect(screen.getByText("Node details")).toBeTruthy();
  });

  it("finds a node from the search shortcut, even from a different page", () => {
    render(<App />);
    click("Workflow");
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const input = screen.getByRole("textbox");
    expect(document.activeElement).toBe(input);
    fireEvent.change(input, { target: { value: "iphone" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /iPhone/ }));
    click(/iPhone/);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "iPhone" })).toBeTruthy();
  });

  it("combines group and text filters and opens the relevant skill", () => {
    render(<App />);
    click("Skill library");
    click("Support");
    const filter = screen.getByRole("searchbox");
    fireEvent.change(filter, { target: { value: "verify-app" } });
    expect(screen.getByText(/No matching skills/)).toBeTruthy();
    click("All skills");
    click(/verify-app/);
    expect(within(screen.getByRole("dialog")).getByText(/capture the result/)).toBeTruthy();
    click("Close");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("walks through commands and explains a selected prevention layer", () => {
    render(<App />);
    click("Workflow");
    click("Next step");
    expect(screen.getByRole("heading", { name: "Write the spec" })).toBeTruthy();
    click(/Static analysis/);
    expect(screen.getByText(/4,000-byte/)).toBeTruthy();
  });

  it("saves progress across phases and reloads and supports undo", () => {
    const app = render(<App />);
    click("Setup guide");
    fireEvent.click(screen.getByLabelText("Keep the hub awake"));
    click("Next phase");
    fireEvent.click(screen.getByLabelText("Pair your iPhone"));
    app.unmount();
    render(<App />);
    click("Setup guide");
    expect(screen.getByText("2 / 12 complete")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Keep the hub awake"));
    expect(screen.getByText("1 / 12 complete")).toBeTruthy();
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
