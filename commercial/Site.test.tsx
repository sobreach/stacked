// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Home, Privacy } from "./Site";

afterEach(cleanup);

it("announces the missed discount and clears the hold when the owner switches back", () => {
  render(<Home event="https://cal.com/sobreach/fit" />);
  const result = screen.getByRole("status");
  const pass = /approved.*\$180.*app.*\$180.*pass/i;
  expect(result.textContent).toMatch(pass);
  const three = screen.getByRole("button", { name: "3 units" });
  three.focus();
  fireEvent.click(three);
  expect(document.activeElement).toBe(three);
  expect(three.getAttribute("aria-pressed")).toBe("true");
  expect(result.textContent).toMatch(/approved.*\$270.*app.*\$300.*hold.*\$30/i);
  fireEvent.click(screen.getByRole("button", { name: "2 units" }));
  expect(result.textContent).toMatch(pass);
  expect(result.textContent).not.toContain("Hold");
});

it("lets an unsure owner see the terms and founder before leaving for the same free call", () => {
  render(<Home event="https://cal.com/sobreach/fit" />);
  expect(screen.getByRole("img", { name: "Josh Auman" })).toBeTruthy();
  expect(screen.getByText("$3,500")).toBeTruthy();
  expect(screen.getByText(/unsure/i)).toBeTruthy();
  expect(screen.getByRole("link", { name: /Stacked/ }).getAttribute("href")).toBe("https://sobreach.github.io/stacked/");
  const calls = screen.getAllByRole("link", { name: /free.*call/i });
  expect(calls.map(link => link.getAttribute("href"))).toEqual(Array(2).fill("https://cal.com/sobreach/fit"));
  expect(screen.getAllByRole("link", { name: /privacy/i })[0]?.getAttribute("href")).toBe("/privacy/");
});

it.each([null, "", "https://cal.com/sobreach/fit?name=visitor", "https://example.org/"])(
  "offers email instead of booking for unavailable or invalid event %s", event => {
    render(<Home event={event} />);
    expect(screen.queryByRole("link", { name: /book/i })).toBeNull();
    expect(screen.getAllByText(/scheduling is unavailable/i)).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: "auman.josh@gmail.com" })[0]?.getAttribute("href"))
      .toBe("mailto:auman.josh@gmail.com");
  },
);

it("explains who handles scheduling and how to request corrections or deletion", () => {
  render(<Privacy />);
  const notice = screen.getByRole("main").textContent;
  for (const term of ["Josh Auman", "Google Calendar", "Cal Video", "private prospect tracker", "12 months", "deletion"]) {
    expect(notice).toContain(term);
  }
  expect(screen.getByRole("link", { name: /Cal.com/ }).getAttribute("href")).toBe("https://cal.com/privacy");
  expect(screen.getByRole("link", { name: /auman.josh/ }).getAttribute("href")).toBe("mailto:auman.josh@gmail.com");
});
