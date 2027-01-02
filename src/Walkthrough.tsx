import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { skills, type Skill } from "./blueprint";
import { FocusHeading, Steady } from "./Common";
import { journeys, prevention, sandbox } from "./journeys";

const allSteps = [...journeys.flatMap((journey) => journey.steps), sandbox];
const copy = [...allSteps, ...prevention].flatMap(({ plain, tech }) => [plain, tech]);
const bug = journeys.length - 1;
type Lesson = "Playbooks" | "Reverse Pyramid";

export function Walkthrough({ view, select, show, obscured }: {
  view: Lesson;
  select: (view: Lesson | "Commands") => void;
  show: (skill: Skill) => void;
  obscured: boolean;
}) {
  const [journey, choose] = useState(0);
  const [step, setStep] = useState(0);
  const [testing, test] = useState(false);
  const [tech, explain] = useState(false);
  const [layer, setLayer] = useState(4);
  const [playing, play] = useState(false);
  const [returnToBug, remember] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const pyramid = view === "Reverse Pyramid";
  const steps = journeys[journey]!.steps;
  const last = pyramid ? 4 : steps.length - 1;
  const index = pyramid ? 4 - layer : step;
  const entry = journey === bug && step === 0;
  const current = entry && testing ? sandbox : steps[step]!;
  const item = pyramid ? prevention[layer]! : current;
  const skill = skills.find(([name]) => name === item.skill)!;
  const back = pyramid && returnToBug ? "Playbooks" : "Commands";

  const [previous, setPrevious] = useState(view);
  if (view !== previous) {
    setPrevious(view);
    play(false);
  }
  if (playing && (obscured || index === last)) play(false);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (pyramid) setLayer(layer - 1);
      else setStep(step + 1);
    }, 9000);
    const stop = () => play(false);
    document.addEventListener("visibilitychange", stop);
    const observer = new IntersectionObserver(([record]) => {
      if (!record?.isIntersecting) stop();
    });
    observer.observe(panel.current!);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", stop);
      observer.disconnect();
    };
  }, [playing, pyramid, layer, step]);

  function move(to: number) {
    play(false);
    if (pyramid) setLayer(4 - to);
    else setStep(to);
  }
  function toggle() {
    if (!playing && index === last) move(0);
    play(!playing);
  }
  const label = pyramid ? "Play a repeat bug" : "Play";
  return (
    <section key={view} className="panel lesson enter" ref={panel} onKeyDown={(event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === "ArrowRight") move(Math.min(index + 1, last));
      else if (event.key === "ArrowLeft") move(Math.max(0, index - 1));
      else return;
      event.preventDefault();
    }}>
      <div className="lesson-top">
        <button onClick={() => { play(false); select(back); }}>
          <ArrowLeft /> Back to {back}
        </button>
        <div className="switch" role="group" aria-label="Explanation">
          <button aria-pressed={!tech} onClick={() => explain(false)}>Plain</button>
          <button aria-pressed={tech} onClick={() => explain(true)}>Tech</button>
        </div>
      </div>
      <FocusHeading as="h2" active>{pyramid ? view : "Walk It Through"}</FocusHeading>
      {!pyramid && (
        <div className="routes" role="group" aria-label="Playbooks">
          {journeys.map(({ title }, i) => (
            <button key={title} aria-pressed={i === journey} onClick={() => {
              choose(i);
              move(0);
              remember(false);
            }}>{title}</button>
          ))}
        </div>
      )}
      <div className="lesson-grid">
        {pyramid ? (
          <div className="strata" role="group" aria-label="Prevention layers">
            <h4>Strongest protection</h4>
            {prevention.map(({ title }, i) => (
              <button key={title} aria-pressed={layer === i} onClick={() => move(4 - i)}
                style={{ width: 100 - 11 * i + "%" }}>
                <span>0{i + 1}</span> {title}
              </button>
            ))}
            <h4>Human judgment</h4>
          </div>
        ) : (
          <div className="rail" role="group" aria-label="Steps">
            {steps.map(({ title }, i) => (
              <button key={title} aria-label={`Step ${i + 1} · ${i === 0 && testing && journey === bug ? sandbox.title : title}`} aria-pressed={i === step} onClick={() => move(i)}>
                <span>0{i + 1}</span><strong className="stop-title">{i === 0 && testing && journey === bug ? sandbox.title : title}</strong>
              </button>
            ))}
          </div>
        )}
        <div className="lesson-body">
          {!pyramid && (
            <div className="entry">
            {journey !== bug && <h4>Use ← and → to move between steps</h4>}
            <div className="switch" role="group" aria-label="Step 1 source"
              style={{ visibility: journey === bug ? "visible" : "hidden" }}>
              {["Feedback Button", "Sandbox / Brutal Testing"].map((name, i) => (
                <button key={name} aria-pressed={testing === !!i} onClick={() => {
                  test(!!i);
                  move(0);
                }}>{name}</button>
              ))}
            </div>
            </div>
          )}
          <div aria-live="polite" aria-atomic="true">
            <div className="lesson-meta">
              <h4>{pyramid ? "Layer " + (layer + 1) : "Step " + (step + 1)} of {last + 1}</h4>
              {pyramid ? <span>/correct</span> :
                <span className={current.human ? "human" : "team"}>{current.human ? "Your Move" : "AI Team"}</span>}
            </div>
            <div className="enter" key={item.title + tech}>
              <h3><Steady text={item.title} among={(pyramid ? prevention : allSteps).map(s => s.title)} /></h3>
              <p><Steady text={tech ? item.tech : item.plain} among={copy} /></p>
            </div>
          </div>
          <button className="lesson-skill" onClick={() => { play(false); show(skill); }}>
            <Steady text={skill[0]} among={[...prevention, ...allSteps].map(s => s.skill)} /><ArrowRight />
          </button>
          <div className="transport">
            <button className="primary" onClick={toggle}>
              {playing ? <Pause /> : <Play />}<Steady text={playing ? "Pause" : label} among={["Pause", label]} />
            </button>
            <button className="outline" disabled={!index} onClick={() => move(index - 1)}><ChevronLeft />Prev</button>
            <button className="outline" disabled={index === last} onClick={() => move(index + 1)}>Next<ChevronRight /></button>
          </div>
          {!pyramid && (
            <button className="jump" style={{ visibility: journey === bug && step === last ? "visible" : "hidden" }}
              onClick={() => { play(false); setLayer(4); remember(true); select("Reverse Pyramid"); }}>
              Climb the Reverse Pyramid <ArrowRight />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
