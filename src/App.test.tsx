// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

describe("Stack Atlas", () => {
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

  it("opens a node from keyboard search, even from a different page", () => {
    render(<App />);
    click("Workflow");
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const input = screen.getByRole("textbox");
    expect(document.activeElement).toBe(input);
    fireEvent.change(input, { target: { value: "iphone" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "iPhone" })).toBeTruthy();
  });

  it("consumes Enter when opening a skill so the newly focused Close button stays idle", () => {
    render(<App />);
    click("Search");
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "verify-app" } });
    const allowDefault = fireEvent.keyDown(input, { key: "Enter" });
    expect(allowDefault).toBe(false);
    expect(screen.getByRole("dialog", { name: "/verify-app" })).toBeTruthy();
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
});
