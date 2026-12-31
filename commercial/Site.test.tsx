// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Home, Privacy } from "./Site";

afterEach(cleanup);

it("calculates live margin math in Quote Press and resets to the default job", () => {
  render(<Home event="https://cal.com/sobreach/fit" />);
  const press = screen.getByRole("region", { name: /quote press/i });
  const status = within(press).getByRole("status");

  expect(status.textContent).toMatch(/\$800\.00/);
  expect(status.textContent).toMatch(/Cost \$600/);
  expect(status.textContent).toMatch(/Profit \$200/);

  fireEvent.click(within(press).getByRole("button", { name: /increase labor hours/i }));
  // 9h * $50 + $200 = $650 cost; $650 / 0.75 = $866.67 rounded up; profit = $216.67
  expect(status.textContent).toMatch(/\$866\.67/);
  expect(status.textContent).toMatch(/Cost \$650/);

  fireEvent.click(within(press).getByRole("button", { name: /reset example values/i }));
  expect(status.textContent).toMatch(/\$800\.00/);
});

it("blocks a bad AI edit inside Quote Press and clears the hold on Fix & pass", () => {
  render(<Home event="https://cal.com/sobreach/fit" />);
  const press = screen.getByRole("region", { name: /quote press/i });
  const status = within(press).getByRole("status");
  const tear = within(press).getByRole("button", { name: /tear off estimate/i });

  expect(tear.hasAttribute("disabled")).toBe(false);

  const testBadEdit = within(press).getByRole("button", { name: /test bad edit/i });
  testBadEdit.focus();
  fireEvent.click(testBadEdit);

  expect(status.textContent).toMatch(/release blocked/i);
  expect(status.textContent).toMatch(/\$750\.00/);
  expect(status.textContent).toMatch(/\$800\.00/);
  expect(status.textContent).toMatch(/\$50\.00/);
  expect(tear.hasAttribute("disabled")).toBe(true);

  const fixAndPass = within(press).getByRole("button", { name: /fix & pass/i });
  expect(document.activeElement).toBe(fixAndPass);
  fireEvent.click(fixAndPass);

  expect(status.textContent).not.toMatch(/release blocked/i);
  expect(status.textContent).toMatch(/\$800\.00/);
  expect(tear.hasAttribute("disabled")).toBe(false);
});

it("selects the numeric value on focus, restores on Escape, and stays honest at 0% margin", () => {
  render(<Home event="https://cal.com/sobreach/fit" />);
  const press = screen.getByRole("region", { name: /quote press/i });
  const labor = within(press).getByRole("textbox", { name: /labor hours/i }) as HTMLInputElement;
  const margin = within(press).getByRole("textbox", { name: /margin/i }) as HTMLInputElement;
  const status = within(press).getByRole("status");

  fireEvent.focus(labor);
  expect(labor.value).toBe("8");
  expect(labor.selectionStart).toBe(0);
  expect(labor.selectionEnd).toBe(1);

  fireEvent.change(labor, { target: { value: "12" } });
  fireEvent.keyDown(labor, { key: "Escape" });
  fireEvent.blur(labor);
  expect(labor.value).toBe("8 h");
  expect(status.textContent).toMatch(/\$800\.00/);

  fireEvent.focus(margin);
  fireEvent.change(margin, { target: { value: "0" } });
  fireEvent.blur(margin);
  fireEvent.click(within(press).getByRole("button", { name: /test bad edit/i }));
  expect(status.textContent).toMatch(/check passed.*\$600\.00.*formulas match/i);
  expect(status.textContent).not.toMatch(/release blocked/i);
  expect(within(press).getByRole("button", { name: /tear off estimate/i }).hasAttribute("disabled")).toBe(false);
});

it("opens the tear-off estimate dialog in document.body, traps Shift+Tab, and restores focus on close", () => {
  render(<Home event="https://cal.com/sobreach/fit" />);
  const tear = screen.getByRole("button", { name: /tear off estimate/i });
  tear.focus();
  fireEvent.click(tear);

  const dialog = screen.getByRole("dialog", { name: /job estimate/i });
  expect(dialog.closest(".modal-backdrop")?.parentElement).toBe(document.body);
  expect(dialog.textContent).toMatch(/8 h × \$50\.00\/h/);
  expect(dialog.textContent).toMatch(/\$400\.00/);
  expect(dialog.textContent).toMatch(/\$200\.00/);
  expect(dialog.textContent).toMatch(/\$600\.00/);
  expect(dialog.textContent).toMatch(/Profit \(25% target\)/);
  expect(dialog.textContent).toMatch(/\$800\.00/);

  const back = within(dialog).getByRole("button", { name: /back to edit/i });
  const print = within(dialog).getByRole("button", { name: /print \/ save pdf/i });
  expect(document.activeElement).toBe(back);
  fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
  expect(document.activeElement).toBe(print);

  fireEvent.click(back);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(tear);
});

it("shows the founding client offer, second-tool comparison, founder bio, and booking links", () => {
  render(<Home event="https://cal.com/sobreach/fit" />);
  expect(screen.getByRole("heading", { level: 1, name: /build one tool with me\. build the next without me\./i })).toBeTruthy();
  expect(screen.getByText(/you hired a dev shop/i)).toBeTruthy();
  expect(screen.getByText(/you vibe-coded the first one/i)).toBeTruthy();
  expect(screen.getByText(/you own the shop/i)).toBeTruthy();
  expect(screen.getAllByText(/\$4,500/i).length).toBeGreaterThanOrEqual(2);
  expect(screen.getByText(/\$7,500\+/)).toBeTruthy();
  expect(screen.getByRole("img", { name: "Josh Auman" })).toBeTruthy();
  expect(screen.getByRole("link", { name: /stacked/i }).getAttribute("href")).toBe("https://sobreach.github.io/stacked/");

  const calls = screen.getAllByRole("link", { name: /20-min call/i });
  expect(calls.length).toBe(3);
  expect(calls.every(link => link.getAttribute("href") === "https://cal.com/sobreach/fit")).toBe(true);
  expect(screen.getAllByRole("link", { name: /privacy/i })[0]?.getAttribute("href")).toBe("/privacy/");
});

it.each([null, "", "https://cal.com/sobreach/fit?name=visitor", "https://example.org/"])(
  "offers email instead of booking for unavailable or invalid event %s", event => {
    render(<Home event={event} />);
    expect(screen.queryByRole("link", { name: /20-min call/i })).toBeNull();
    expect(screen.getAllByText(/scheduling is unavailable/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByRole("link", { name: "auman.josh@gmail.com" })[0]?.getAttribute("href"))
      .toBe("mailto:auman.josh@gmail.com");
  },
);

it("explains pre-LLC privacy practices and local-only Quote Press behavior", () => {
  render(<Privacy />);
  expect(screen.getByText(/quote press runs strictly in this browser/i)).toBeTruthy();
  expect(screen.getByText(/what you’d like to build first/i)).toBeTruthy();
  expect(screen.queryByText(/github/i)).toBeNull();
  expect(screen.getByText(/delete.*entire tracker entry.*booking records.*12 months/i)).toBeTruthy();
  expect(screen.getByRole("link", { name: /Cal\.com/ }).getAttribute("href")).toBe("https://cal.com/privacy");
  expect(screen.getByRole("link", { name: /auman\.josh/ }).getAttribute("href")).toBe("mailto:auman.josh@gmail.com");
});
