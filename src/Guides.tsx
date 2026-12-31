import { useState } from "react";
import { ArrowUpRight, Check, ChevronRight, Search } from "lucide-react";
import { Terminal } from "./Icons";
import { rankSearch, phases, skillGroups, skills } from "./blueprint";
import { ToolLinks, type OpenTool } from "./Workflow";
import { Progress, Snippet } from "./Common";
import { animate, Flow } from "./motion";

type Skill = (typeof skills)[number];

export function SkillDetails({ skill }: { skill: Skill }) {
  return (
    <>
      <h4>{skillGroups[skill[1]]}</h4>
      <h2>{skill[2]}</h2>
      <p>{skill[3]}</p>
      <Snippet text={skill[0]} />
      <div className="source">Source · {skill[4]}</div>
    </>
  );
}

export function Library({ open }: { open: (item: Skill) => void }) {
  const [filter, setFilter] = useState(-1);
  const [query, setQuery] = useState("");
  const matches = rankSearch(
    skills.filter((skill) => filter === -1 || skill[1] === filter),
    query,
    (skill) => [
      skill[0],
      `${skillGroups[skill[1]]} ${skill[0]} ${skill[2]}`,
      `${skill[3]} ${skill[4]}`,
    ],
  );
  return (
    <>
      <div className="filters">
        {["All skills", ...skillGroups].map((name, i) => (
          <button key={name} aria-pressed={i - 1 === filter} onClick={() => setFilter(i - 1)}>
            {name}
          </button>
        ))}
        <label>
          <Search />
          <input
            type="search"
            placeholder="Filter skills"
            aria-label="Filter skills"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <section aria-label="Skills catalog">
        <Flow className="catalog">
          {matches.map((skill) => (
            <button key={skill[0]} className="panel skill" onClick={() => open(skill)}>
              <h4>
                <Terminal />
                {skillGroups[skill[1]]}
                <ArrowUpRight />
              </h4>
              <h3>{skill[0]}</h3>
              <p>{skill[2]}</p>
            </button>
          ))}
        </Flow>
      </section>
      {!matches.length && <p className="enter">No matching skills. Try a different search or group.</p>}
    </>
  );
}

const stepKey = (phaseIndex: number, stepIndex: number) => `${phaseIndex}-${stepIndex}`;

const validStepKeys = new Set(
  phases.flatMap((p, phaseIndex) => p.steps.map((_, stepIndex) => stepKey(phaseIndex, stepIndex))),
);

export function Setup({
  phase,
  choose,
  openTool,
}: {
  openTool: OpenTool;
  phase: number;
  choose: (index: number) => void;
}) {
  const [done, setDone] = useState<string[]>(() => {
    const saved = localStorage.getItem("atlas-steps");
    if (!saved) return [];
    const seen = new Set<string>();
    return saved.split(",").filter((key) => {
      if (!validStepKeys.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });
  function toggle(key: string) {
    const next = done.includes(key) ? done.filter((k) => k !== key) : [...done, key];
    setDone(next);
    localStorage.setItem("atlas-steps", next.join(","));
  }
  const current = phases[phase]!;
  const total = phases.reduce((sum, p) => sum + p.steps.length, 0);
  return (
    <div className="workflow">
      <div className="panel steps">
        <div className="count">
          <h4>Setup progress</h4>
          <h2 key={done.length} className="enter">
            {done.length} / {total} complete
          </h2>
          <Progress value={done.length / total} />
        </div>
        {phases.map(({ title, steps }, i) => (
          <button key={title} aria-pressed={phase === i} onClick={() => choose(i)}>
            <span>{steps.every((_, j) => done.includes(stepKey(i, j))) ? <Check /> : "0" + (i + 1)}</span>
            {title}
            <ChevronRight />
          </button>
        ))}
      </div>
      <section className="panel checklist">
        <div key={phase} className="enter">
          <h4>Phase 0{phase + 1}</h4>
          <h2>{current.title}</h2>
          {current.steps.map(([label, body, code, toolContext], i) => {
            const key = stepKey(phase, i);
            return (
              <div key={key} className="task">
                <label>
                  <input
                    type="checkbox"
                    checked={done.includes(key)}
                    onChange={(e) => {
                      animate(e.target, { transform: "scale(0.7)" }, "--move");
                      toggle(key);
                    }}
                  />
                  {label}
                </label>
                <p>{body}</p>
                {code && <Snippet text={code} />}
                {toolContext && <ToolLinks context={toolContext} open={openTool} />}
              </div>
            );
          })}
        </div>
        {phase < phases.length - 1 && (
          <button
            className="primary"
            onClick={() => {
              choose(phase + 1);
              window.scrollTo(0, 0);
            }}
          >
            Next phase
            <ChevronRight />
          </button>
        )}
      </section>
    </div>
  );
}
