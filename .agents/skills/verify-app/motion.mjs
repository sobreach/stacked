import assert from "node:assert/strict";

const colours = ["color", "backgroundColor", "borderColor"];
const sides = ["Top", "Right", "Bottom", "Left"].map((side) => `border${side}Color`);
const allowed = ["transform", "opacity", ...colours, ...sides];

// Runs in the page. Names every property under animation, and the marker's distance from the current tab.
function observe() {
  const animations = document.getAnimations();
  const properties = animations.flatMap((animation) =>
    animation.effect
      .getKeyframes()
      .flatMap((frame) =>
        Object.keys(frame).filter(
          (key) => !["offset", "computedOffset", "easing", "composite"].includes(key),
        ),
      ),
  );
  const marker = document
    .querySelector("nav > [aria-hidden]")
    ?.firstElementChild?.getBoundingClientRect();
  const tab = document.querySelector("nav [aria-current]").getBoundingClientRect();
  return {
    running: animations.length,
    properties: [...new Set(properties)],
    marker: marker
      ? Math.max(Math.abs(marker.left - tab.left), Math.abs(marker.right - tab.right))
      : Infinity,
    leaving: document.querySelectorAll("[inert]").length,
  };
}

// Runs in the page. Steps the signals through one trip and finds the furthest any strays from a line.
function strays() {
  const points = Array.from(document.querySelectorAll(".links path[d^=M]")).flatMap((path) => {
    const matrix = path.getScreenCTM();
    const length = path.getTotalLength();
    return Array.from({ length: Math.ceil(length) }, (_, i) =>
      path.getPointAtLength(i).matrixTransform(matrix),
    );
  });
  let seen = 0;
  let furthest = 0;
  for (const signal of document.querySelectorAll(".pulse")) {
    const trips = signal.getAnimations();
    const frames = trips.flatMap((trip) => trip.effect.getKeyframes());
    if (frames.some((frame) => /cq[wh]/.test(frame.transform))) {
      throw new Error("Container units can paint signals off their path");
    }
    trips.forEach((trip) => trip.pause());
    for (let progress = 0.02; progress < 0.36; progress += 0.04) {
      for (const trip of trips) {
        const { delay, duration } = trip.effect.getTiming();
        trip.currentTime = delay + duration * progress;
      }
      const box = signal.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      furthest = Math.max(
        furthest,
        Math.min(...points.map((point) => Math.hypot(point.x - x, point.y - y))),
      );
      seen++;
    }
    trips.forEach((trip) => trip.play());
  }
  return { seen, furthest };
}

// Chrome can report the right signal coordinates while painting the dots at the top edge.
// Sample the first trip before pausing or seeking any animations.
async function checkSignalPaint(page) {
  await page.waitForFunction(() => {
    const head = document.querySelector(".pulse.head");
    return head && Number(getComputedStyle(head).opacity) === 1;
  });
  const stage = await page.locator(".stage").boundingBox();
  const clip = {
    x: Math.floor(stage.x + stage.width * 0.25),
    y: Math.floor(stage.y) - 1,
    width: Math.ceil(stage.width * 0.3),
    height: 8,
  };
  const capture = await page.screenshot({ clip, scale: "css" });
  const brightest = await page.evaluate(async (encoded) => {
    const image = new Image();
    image.src = "data:image/png;base64," + encoded;
    await image.decode();
    const ctx = new OffscreenCanvas(image.width, image.height).getContext("2d");
    ctx.drawImage(image, 0, 0);
    const { data } = ctx.getImageData(0, 0, image.width, image.height);
    let peak = 0;
    for (let i = 0; i < data.length; i += 4) {
      peak = Math.max(peak, Math.min(data[i], data[i + 1], data[i + 2]));
    }
    return peak;
  }, capture.toString("base64"));
  assert.ok(brightest < 128, `White signal above T3 Connect (brightness ${brightest})`);
}

/** Drives every animated surface, with and without reduced motion. */
export async function checkMotion(url, open) {
  for (const reducedMotion of /** @type {const} */ (["no-preference", "reduce"])) {
    const page = await open({ reducedMotion, colorScheme: "light" });
    await page.goto(url);
    const reduced = reducedMotion === "reduce";
    const button = (name) => page.getByRole("button", { name, exact: true });
    const tab = (name) => page.locator("nav").getByRole("button", { name });
    const act = async (name, action) => {
      await action();
      const now = await page.evaluate(observe);
      const layout = now.properties.filter((property) => !allowed.includes(property));
      assert.deepEqual(layout, [], `${name} animates layout or paint`);
      if (reduced) {
        assert.equal(now.running, 0, `${name} still animates with reduced motion`);
        assert.equal(now.leaving, 0, `${name} leaves old content with reduced motion`);
        assert.ok(now.marker <= 1, `${name} leaves the marker ${now.marker}px from its tab`);
      }
      return now;
    };
    await tab("Architecture").waitFor();
    await act("Load", () => page.waitForTimeout(100));

    const checkSignals = async (name) => {
      if (reduced) return;
      const { seen, furthest } = await page.evaluate(strays);
      assert.ok(seen, `${name} sends no signals`);
      assert.ok(furthest <= 3, `${name} sends signals ${furthest}px off their lines`);
    };
    if (!reduced) {
      for (let i = 0; i < 3; i++) {
        if (i > 0) await page.reload();
        await checkSignalPaint(page);
      }
    }
    await checkSignals("The map");
    if (!reduced) {
      await page.setViewportSize({ width: 390, height: 575 });
      await page.mouse.move(100, 350);
      await page.mouse.wheel(0, 1600);
      const map = page.locator(".diagram");
      await page.waitForFunction(() => document.querySelector(".diagram").getBoundingClientRect().bottom < 0);
      await page.waitForFunction(() =>
        !document.querySelector(".diagram").getAnimations({ subtree: true }).some(
          (animation) => animation.playState === "running" && animation.effect.getTiming().iterations === Infinity,
        ),
      );
      await map.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector(".pulse")?.getAnimations().length);
      await page.setViewportSize({ width: 1440, height: 960 });
      await checkSignals("The returning map");
    }

    const slide = await act("Page change", () => tab("Setup guide").click());
    if (!reduced) assert.ok(slide.marker > 1, "The marker snaps to its tab");
    await page.waitForFunction(() => !document.querySelector("[inert]"));
    await page.waitForTimeout(reduced ? 0 : 600);
    const rest = await page.evaluate(observe);
    assert.ok(rest.marker <= 1, `The marker rests ${rest.marker}px from its tab`);
    assert.equal(
      await page.getByRole("heading", { level: 1 }).count(),
      1,
      "One page stays after a change",
    );

    await act("Checkbox", () => page.getByRole("checkbox").first().check());
    await act("Phase", () => button("Next phase").click());
    await act("Skills", () => tab("Skills").click());
    await act("Filter", () => button("Support").click());
    await act("Filter text", () => page.getByRole("searchbox").fill("grill"));
    await act("Workflow", () => tab("Workflow").click());
    await act("Command", () => button("Next step").click());
    await act("Copy", () => button("Copy to clipboard").first().click());
    await act("Push tester", () => button("Push tester").click());
    await act("Verdict", () => button("Feature").click());
    await act("Worktree ports", () => button("Worktree ports").click());
    await act("Port", () => page.getByLabel("Build path").fill("/work/atlas/demo-85"));
    await act("Add path", () => button("Add path").click());
    await act("Remove path", () => button("Remove Worktree 4").click());
    await act("Architecture", () => tab("Architecture").click());
    await page.waitForFunction(() => !document.querySelector("[inert]"));
    const connect = button("T3 Connect");
    const label = connect.getByText("T3 Connect", { exact: true });
    const labelOffset = async () => (await label.boundingBox()).x - (await connect.boundingBox()).x;
    const idle = await labelOffset();
    await act("Node", () => connect.click());
    assert.ok(Math.abs(await labelOffset() - idle) < 0.5, "A ripple moved the label");
    await act("Walkthrough", () => button("Play walkthrough").click());
    await checkSignals("The walkthrough");
    // A raw mouse click, because a locator would wait for the fade to end.
    const next = await tab("Workflow").boundingBox();
    await act("Theme", () => button("Light mode").click());
    await page.mouse.click(next.x + next.width / 2, next.y + next.height / 2);
    await button("Dark mode").waitFor();
    assert.equal(await tab("Workflow").getAttribute("aria-current"), "page", "The fade drops clicks");
    await page.close();
    console.log(
      reduced
        ? "Reduced motion ran no animations across every page."
        : "The marker slides and every animation moves only transform, opacity or colour.",
    );
  }
}
