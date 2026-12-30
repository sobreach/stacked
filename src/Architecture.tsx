import { ToolLinks, type OpenTool } from "./Workflow";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clapperboard,
  Expand,
  Focus,
  Minimize,
  Minus,
  Pause,
  Play,
  Plus,
  X,
} from "lucide-react";
import { nodes, nodeIds, type NodeId } from "./blueprint";
import { Radio, Scan, BookOpen, Machine, Service, Power } from "./Icons";
import { Worktree, Laptop, Materials, Mini, Phone } from "./Hardware";
import { Progress, Snippet, Steady } from "./Common";
import { Film } from "./Film";
import { Pulse, Swap, type Point } from "./motion";

const positions = {
  laptop: [23, 19],
  phone: [77, 19],
  connect: [50, 20],
  mini: [50, 44],
  build: [21, 81],
  debug: [50, 81],
  review: [79, 81],
} as const;
const art = {
  laptop: <Laptop />,
  phone: <Phone />,
  connect: null,
  mini: <Mini />,
  build: <Worktree kind="build" />,
  debug: <Worktree kind="debug" />,
  review: <Worktree kind="review" />,
};

const descriptions = nodeIds.flatMap((id) => [nodes[id].summary, nodes[id].tour]);

const lines = {
  laptop: "M211 120H450",
  phone: "M690 120H450",
  connect: "M211 120H450V260",
  mini: "M450 120V260",
  build: "M450 330V416H213Q189 416 189 440V483",
  debug: "M450 330V483",
  review: "M450 330V416H687Q711 416 711 440V483",
};
// The same lines as points for the signals, with one point cutting each rounded corner.
const routes: Record<NodeId, readonly Point[]> = {
  laptop: [
    [211, 120],
    [450, 120],
  ],
  phone: [
    [690, 120],
    [450, 120],
  ],
  connect: [
    [211, 120],
    [450, 120],
    [450, 260],
  ],
  mini: [
    [450, 120],
    [450, 260],
  ],
  build: [
    [450, 330],
    [450, 416],
    [213, 416],
    [196, 423],
    [189, 440],
    [189, 483],
  ],
  debug: [
    [450, 330],
    [450, 483],
  ],
  review: [
    [450, 330],
    [450, 416],
    [687, 416],
    [704, 423],
    [711, 440],
    [711, 483],
  ],
};
const period = 5200;

/** Work reaches the Mac mini, then fans out. The walkthrough follows only the current line. */
function Signals({ active }: { active: NodeId | null }) {
  if (active)
    return <Pulse key={active} className="lead" route={routes[active]} period={2400} delay={0} />;
  return (["connect", "build", "debug", "review"] as const).flatMap((id) =>
    ["head", "tail", "tail end"].map((part, i) => (
      <Pulse
        key={id + part}
        className={part}
        route={routes[id]}
        period={period}
        delay={600 + (id === "connect" ? 0 : period * 0.38) + i * 55}
      />
    )),
  );
}

function Connections({ active }: { active: NodeId | null }) {
  return (
    <svg className="links" viewBox="0 0 900 600" preserveAspectRatio="none" aria-hidden="true">
      <Materials />
      <g fill="none" stroke="#a4bac9" strokeWidth="1.3" strokeLinecap="round">
        <path d="M211 120H690M450 120V260" />
        <path
          strokeDasharray="5 6"
          d="M450 330V483M189 483V440Q189 416 213 416H687Q711 416 711 440V483"
        />
      </g>
      {[315, 585].map((x) => (
        <g key={x}>
          <circle cx={x} cy="120" r="8" fill="var(--link)" opacity=".15" />
          <circle cx={x} cy="120" r="4.6" fill="var(--link)" stroke="var(--card)" strokeWidth="1.8" />
        </g>
      ))}
      <circle cx="450" cy="416" r="5" fill="var(--link)" stroke="var(--card)" strokeWidth="2" />
      {active && <path d={lines[active]} fill="none" stroke="var(--link)" strokeWidth="2.5" />}
    </svg>
  );
}

function Diagram({
  selected,
  select,
  playing,
}: {
  selected: NodeId;
  select: (id: NodeId) => void;
  playing: boolean;
}) {
  const diagram = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(entry.isIntersecting);
    });
    observer.observe(diagram.current!);
    return () => observer.disconnect();
  }, []);
  const [zoom, setZoom] = useState(100);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const exit = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [expanded]);
  function reset(value = 100) {
    setZoom(value);
    setPan({ x: 0, y: 0 });
  }
  const expandText = expanded ? "Exit full screen" : "Full screen";
  return (
    <div
      ref={diagram}
      className={`diagram panel ${expanded ? "expanded" : ""} ${playing ? "touring" : ""}`}
    >
      <div
        className="stage"
        style={{ touchAction: zoom > 100 ? "none" : "pan-y" }}
        onPointerDown={(e) => {
          if (zoom <= 100 || (e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const limit = (value: number, size: number) =>
            Math.sign(value) * Math.min(Math.abs(value), (size * (zoom - 100)) / 200);
          setPan({
            x: limit(e.clientX - drag.current.x, e.currentTarget.clientWidth),
            y: limit(e.clientY - drag.current.y, e.currentTarget.clientHeight),
          });
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div
          className="scene"
          style={{
            transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom / 100})`,
            cursor: zoom > 100 ? "grab" : "auto",
          }}
        >
          <Connections active={playing ? selected : null} />
          {visible && <Signals active={playing ? selected : null} />}
          {["Control", "Compute", "Worktrees"].map((name, i) => (
            <div className={`layer layer-${i}`} key={name}>
              <span>0{i + 1}</span>
              {name}
            </div>
          ))}
          {nodeIds.map((id) => {
            const [x, y] = positions[id];
            return (
              <button
                key={id}
                aria-label={nodes[id].name}
                aria-pressed={selected === id}
                className={`node ${id} ${selected === id ? "selected" : ""}`}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => {
                  if (expanded) {
                    reset();
                    setExpanded(false);
                  }
                  select(id);
                }}
              >
                <span className="spotlight" />
                {visible && selected === id && <span className="ripple" />}
                {art[id] && (
                  <svg className="object" viewBox="-140 -100 280 200" aria-hidden="true">
                    {art[id]}
                  </svg>
                )}
                <span className="node-label">
                  {id === "connect" && <Radio />}
                  {nodes[id].name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <button
        className="icon floating expand"
        aria-label={expandText}
        title={expandText}
        onClick={() => {
          reset();
          setExpanded(!expanded);
        }}
      >
        {expanded ? <Minimize /> : <Expand />}
      </button>
      <div className="zoom floating">
        <button
          className="icon"
          aria-label="Zoom out"
          disabled={zoom <= 75}
          onClick={() => reset(zoom - 25)}
        >
          <Minus />
        </button>
        <button className="percent" aria-label="Reset zoom" onClick={() => reset()}>
          {zoom}%
        </button>
        <button
          className="icon"
          aria-label="Zoom in"
          disabled={zoom >= 200}
          onClick={() => reset(zoom + 25)}
        >
          <Plus />
        </button>
        <button className="icon" aria-label="Fit diagram" title="Fit diagram" onClick={() => reset()}>
          <Focus />
        </button>
      </div>
      <div className="legend">
        <span>Connection</span>
        <span>Isolation</span>
      </div>
    </div>
  );
}

type Props = {
  openTool: OpenTool;
  selected: NodeId;
  select: (id: NodeId) => void;
  openGuide: (phase: number) => void;
};
export function Architecture({ selected, select, openGuide, openTool }: Props) {
  const [tour, setTour] = useState(false);
  const [watching, watch] = useState(false);
  const [playing, setPlaying] = useState(false);
  const index = nodeIds.indexOf(selected);
  const last = index === nodeIds.length - 1;
  const inspector = useRef<HTMLElement>(null);
  function revealDetails() {
    if (window.matchMedia("(max-width: 1000px)").matches) {
      inspector.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }
  function move(delta: number) {
    const next = nodeIds[(index + delta + nodeIds.length) % nodeIds.length];
    if (next) select(next);
  }
  useEffect(() => {
    if (!playing || last) return;
    const next = nodeIds[index + 1];
    const timer = setTimeout(() => {
      if (next) select(next);
    }, 7500);
    return () => clearTimeout(timer);
  }, [index, playing, select, last]);
  function toggleTour() {
    if (!tour) {
      select("laptop");
      revealDetails();
    }
    setTour(!tour);
    setPlaying(!tour);
  }
  const info = nodes[selected];
  const icons = [Machine, Service, selected === "mini" ? Power : CircleDot];
  return (
    <>
      <div className="tour">
        <button className="outline" onClick={() => watch(true)}>
          <Clapperboard />
          Watch the film
        </button>
        <button className="primary" onClick={toggleTour}>
          {tour ? <X /> : <Play fill="currentColor" />}
          <Steady
            text={tour ? "End walkthrough" : "Play walkthrough"}
            among={["End walkthrough", "Play walkthrough"]}
          />
        </button>
      </div>
      {watching && <Film close={() => watch(false)} />}
      <div className="workspace">
        <Diagram
          key={String(playing)}
          selected={selected}
          playing={playing}
          select={(id) => {
            setPlaying(false);
            select(id);
            revealDetails();
          }}
        />
        <aside ref={inspector} className="panel inspector">
          <div className="inspector-head">
            <Scan />
            <h2>{tour ? `Step ${index + 1} of ${nodeIds.length}` : "Details"}</h2>
            <button
              className="icon"
              aria-label="Previous node"
              disabled={tour && index === 0}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon"
              aria-label="Next node"
              disabled={tour && last}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
            {tour && <Progress value={(index + 1) / nodeIds.length} from={0} />}
          </div>
          <Swap view={selected} className="detail" live>
            <div className="identity">
              <div className="tile">
                <info.icon />
              </div>
              <div>
                <h3>{info.name}</h3>
                <span>{info.role}</span>
              </div>
            </div>
            <p>
              <Steady text={tour ? info.tour : info.summary} among={descriptions} />
            </p>
            <section>
              <h4>Configuration</h4>
              <dl>
                {info.specs.map(([key, value], i) => {
                  const Icon = icons[i]!;
                  return (
                    <div key={key}>
                      <dt>
                        <Icon />
                        {key}
                      </dt>
                      <dd>
                        {selected === "mini" && i === 2 && <b className="status-dot" />}
                        {value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
            <section>
              <h4>{info.action}</h4>
              <Snippet text={info.snippet} />
              {!tour && (selected === "build" || selected === "debug" || selected === "review") && (
                <ToolLinks context={selected === "review" ? "review" : "worktree"} open={openTool} />
              )}
            </section>
          </Swap>
          {tour ? (
            <button
              className="outline"
              onClick={() => {
                if (last) toggleTour();
                else setPlaying(!playing);
              }}
            >
              {last ? (
                "Finish walkthrough"
              ) : playing ? (
                <>
                  <Pause />
                  Pause walkthrough
                </>
              ) : (
                <>
                  <Play />
                  Resume walkthrough
                </>
              )}
            </button>
          ) : (
            <button className="outline" onClick={() => openGuide(info.phase)}>
              <BookOpen />
              View setup guide
              <ArrowRight />
            </button>
          )}
        </aside>
      </div>
    </>
  );
}
