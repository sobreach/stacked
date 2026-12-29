import { Component, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

// Timing lives in style.css so CSS and script always move at the same pace.
type Pace = "--quick" | "--move" | "--settle";

function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function duration(pace: Pace) {
  const value = token(pace);
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000) || 0;
}

function easing() {
  return token("--ease") || "ease-out";
}

function still() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Animates to the element's own resting style, or does nothing with reduced motion. */
export function animate(element: Element, from: Keyframe, pace: Pace) {
  if (still()) return;
  element.animate([from, {}], { duration: duration(pace), easing: easing() });
}

/** Puts a removed element back where it was, out of reach, and fades it away. */
function leave(node: HTMLElement, parent: Element, box: DOMRect, transform: string) {
  if (!box.width || still()) return;
  node.inert = true;
  node.ariaHidden = "true";
  node.removeAttribute("aria-live");
  Object.assign(node.style, {
    position: "fixed",
    margin: 0,
    left: box.left + "px",
    top: box.top + "px",
    width: box.width + "px",
    height: box.height + "px",
  });
  parent.append(node);
  // While its page still slides, fixed content is placed from that page instead of the window.
  if (Math.abs(node.getBoundingClientRect().top - box.top) > 1) return node.remove();
  const fade = node.animate([{}, { opacity: 0, transform }], {
    duration: duration("--quick"),
    easing: easing(),
    fill: "forwards",
  });
  fade.onfinish = fade.oncancel = () => node.remove();
}

type SwapProps = {
  view: string;
  /** Position among the pages. Content moves the way the visitor moved. Without it, content fades in place. */
  order?: number;
  className: string;
  live?: boolean;
  children: ReactNode;
};
type Leaving = { node: HTMLElement; box: DOMRect } | null;

/** Brings new content in while the old content fades out. A class, because only
 * getSnapshotBeforeUpdate can measure the old content before React removes it. */
export class Swap extends Component<SwapProps> {
  private node: HTMLDivElement | null = null;

  override getSnapshotBeforeUpdate(before: SwapProps): Leaving {
    if (before.view === this.props.view || !this.node) return null;
    return { node: this.node, box: this.node.getBoundingClientRect() };
  }

  override componentDidUpdate(before: SwapProps, _state: unknown, old: Leaving) {
    if (!old || !this.node) return;
    const { order } = this.props;
    const x = order === undefined ? 0 : order < before.order! ? -12 : 12;
    leave(old.node, this.node.parentElement!, old.box, `translateX(${-x}px)`);
    animate(this.node, { opacity: 0, transform: `translateX(${x}px)` }, "--move");
  }

  override render() {
    const { view, className, live, children } = this.props;
    return (
      <div
        key={view}
        ref={(node) => {
          this.node = node;
        }}
        className={className}
        aria-live={live ? "polite" : undefined}
      >
        {children}
      </div>
    );
  }
}

type Boxes = Map<HTMLElement, DOMRect>;

/** Glides its children to their new places when some are added, removed or resized. */
export class Flow extends Component<{ className?: string; children: ReactNode }> {
  private box: HTMLDivElement | null = null;

  private items() {
    return Array.from(this.box?.children ?? []).filter(
      (child): child is HTMLElement => child instanceof HTMLElement && !child.inert,
    );
  }

  override getSnapshotBeforeUpdate(): Boxes {
    return new Map(this.items().map((item) => [item, item.getBoundingClientRect()]));
  }

  override componentDidUpdate(_props: unknown, _state: unknown, old: Boxes) {
    if (still()) return;
    const items = this.items();
    for (const item of items) for (const running of item.getAnimations()) running.cancel();
    for (const item of items) {
      const from = old.get(item);
      const to = item.getBoundingClientRect();
      // A hidden tool has no size. It enters as a whole instead.
      if (!to.width) continue;
      if (!from) animate(item, { opacity: 0, transform: "scale(0.97)" }, "--move");
      else if (from.width && (from.left !== to.left || from.top !== to.top)) {
        const transform = `translate(${from.left - to.left}px, ${from.top - to.top}px)`;
        animate(item, { transform }, "--move");
      }
    }
    for (const [item, box] of old) if (!item.isConnected) leave(item, this.box!, box, "scale(0.97)");
  }

  override render() {
    return (
      <div
        ref={(node) => {
          this.box = node;
        }}
        className={this.props.className}
      >
        {this.props.children}
      </div>
    );
  }
}

/** The current page marker. Its lower half trails the upper one, then settles into the wordmark's cut. */
export function Marker({ index }: { index: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const marker = ref.current!;
    const nav = marker.parentElement!;
    const tab = nav.children[index] as HTMLElement;
    const halves = Array.from(marker.children, (half) => half as HTMLElement);
    function place() {
      halves.forEach((half, i) => {
        half.style.transform = `translateX(${tab.offsetLeft - i * 3}px) scaleX(${tab.offsetWidth / 100})`;
      });
    }
    halves.forEach((half, i) => {
      const from = half.style.transform && getComputedStyle(half).transform;
      half.getAnimations().forEach((running) => running.cancel());
      if (from) animate(half, { transform: from }, i ? "--settle" : "--move");
    });
    place();
    const resized = new ResizeObserver(place);
    for (const element of [nav, ...nav.querySelectorAll("button")]) resized.observe(element);
    return () => resized.disconnect();
  }, [index]);
  return (
    <span ref={ref} className="marker" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

export type Point = readonly [x: number, y: number];
const travelling = 0.36;

/** A signal that travels a route on the 900 by 600 map, rests, then repeats. */
export function Pulse({
  route,
  className,
  period,
  delay,
}: {
  route: readonly Point[];
  className: string;
  period: number;
  delay: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (still()) return;
    const distances = route.map(([x, y], i) => {
      const [fromX, fromY] = route[i - 1] ?? [x, y];
      return Math.hypot(x - fromX, y - fromY);
    });
    const total = distances.reduce((sum, distance) => sum + distance);
    let travelled = 0;
    const frames: Keyframe[] = route.map(([x, y], i) => {
      travelled += distances[i]!;
      const progress = travelled / total;
      return {
        offset: progress * travelling,
        transform: `translate(${x / 9}cqw, ${y / 6}cqh)`,
      };
    });
    const fade = [
      { offset: 0, opacity: 0 },
      { offset: travelling * 0.12, opacity: 1 },
      { offset: travelling * 0.88, opacity: 1 },
      { offset: travelling, opacity: 0 },
      { offset: 1, opacity: 0 },
    ];
    const options = { duration: period, delay, iterations: Infinity };
    const running = [ref.current!.animate(frames, options), ref.current!.animate(fade, options)];
    return () => running.forEach((animation) => animation.cancel());
  }, [route, period, delay]);
  return <i ref={ref} className={`pulse ${className}`} />;
}

/** Fades the old background away over the new look. A view transition would swallow clicks meanwhile. */
export function crossfade(update: () => void) {
  if (!still()) {
    const veil = document.createElement("div");
    veil.className = "veil";
    veil.style.background = getComputedStyle(document.documentElement).backgroundColor;
    document.body.append(veil);
    const fade = veil.animate({ opacity: [0.8, 0] }, { duration: duration("--move"), easing: easing() });
    fade.onfinish = () => veil.remove();
  }
  update();
}
