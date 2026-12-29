import { useState } from "react";
import { ArrowUpRight, Check, ChevronRight, Search, Terminal } from "lucide-react";
import { phases, skillGroups, skills } from "./blueprint";
import { ToolLinks, type OpenTool } from "./Workflow";
import { Modal, Snippet } from "./Common";

type Skill = (typeof skills)[number];

export function SkillDetails({ skill, close }: { skill: Skill; close: () => void }) {
  return (
    <Modal title={skill[0]} close={close}>
      <h4>{skillGroups[skill[1]]}</h4>
      <h2>{skill[2]}</h2>
      <p>{skill[3]}</p>
      <Snippet text={skill[0]} />
      <div className="source">Source · {skill[4]}</div>
    </Modal>
  );
}

export function Library({ open }: { open: (item: Skill) => void }) {
  const [filter, setFilter] = useState(-1);
  const [query, setQuery] = useState("");
  const matches = skills.filter(
    (skill) =>
      (filter === -1 || skill[1] === filter) &&
      skill.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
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
      <div className="catalog">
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
      </div>
      {!matches.length && <p>No matching skills. Try a different name or group.</p>}
    </>
  );
}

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
    return saved ? saved.split(",") : [];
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
          <h2>
            {done.length} / {total} complete
          </h2>
          <div className="progress">
            <div style={{ width: (done.length / total) * 100 + "%" }} />
          </div>
        </div>
        {phases.map(({ title, steps }, i) => (
          <button key={title} aria-pressed={phase === i} onClick={() => choose(i)}>
            <span>{steps.every((_, j) => done.includes(i + "-" + j)) ? <Check /> : "0" + (i + 1)}</span>
            {title}
            <ChevronRight />
          </button>
        ))}
      </div>
      <section className="panel checklist">
        <h4>Phase 0{phase + 1}</h4>
        <h2>{current.title}</h2>
        {current.steps.map(([label, body, code], i) => {
          const key = phase + "-" + i;
          return (
            <div key={key} className="task">
              <label>
                <input type="checkbox" checked={done.includes(key)} onChange={() => toggle(key)} />
                {label}
              </label>
              <p>{body}</p>
              {code && <Snippet text={code} />}
              {label === "Protect the main branch" && <ToolLinks context="review" open={openTool} />}
              {label === "Isolate each task" && <ToolLinks context="worktree" open={openTool} />}
            </div>
          );
        })}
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
