import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Layers,
  Terminal,
  Network,
  ShieldCheck,
  GitPullRequest,
} from "lucide-react";
import { layers, skills } from "./blueprint";
import { Snippet } from "./Common";
import { WorktreePorts } from "./WorktreePorts";
import { PushTester } from "./PushTester";
import { Pushback } from "./Pushback";

const tools = [
  { name: "Worktree ports", icon: Network, view: WorktreePorts, context: "worktree" },
  { name: "Push tester", icon: ShieldCheck, view: PushTester, context: "review" },
  { name: "PR pushback", icon: GitPullRequest, view: Pushback, context: "review" },
] as const;
type Tool = (typeof tools)[number];
export type OpenTool = (tool: Tool["name"]) => void;
export type WorkflowView = "Commands" | Tool["name"];

export function ToolLinks({ context, open }: { context: Tool["context"]; open: OpenTool }) {
  return (
    <div className="tool-links">
      {tools
        .filter((tool) => tool.context === context)
        .map(({ name, icon: Icon }) => (
          <button key={name} onClick={() => open(name)}>
            <Icon />
            {name}
            <ArrowRight />
          </button>
        ))}
    </div>
  );
}

export function WorkflowGuide({
  active,
  select,
}: {
  active: WorkflowView;
  select: (view: WorkflowView) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (active !== "Commands") heading.current?.focus();
  }, [active]);

  return (
    <>
      <div className="tool-picker" role="group" aria-label="Workflow views">
        <button aria-pressed={active === "Commands"} onClick={() => select("Commands")}>
          <Terminal />
          Commands
        </button>
        {tools.map(({ name, icon: Icon }) => (
          <button key={name} aria-pressed={active === name} onClick={() => select(name)}>
            <Icon />
            {name}
          </button>
        ))}
      </div>
      <div hidden={active !== "Commands"}>
        <Commands open={select} />
      </div>
      {tools.map(({ name, view: View }) => (
        <section hidden={active !== name} key={name} className="panel tool">
          <div className="tool-title">
            <h2 tabIndex={-1} ref={active === name ? heading : null}>
              {name}
            </h2>
            <span>Local simulation</span>
          </div>
          <View />
        </section>
      ))}
    </>
  );
}

function Commands({ open }: { open: OpenTool }) {
  const [step, setStep] = useState(0);
  const [layer, setLayer] = useState(0);
  const active = skills[step]!;
  return (
    <div className="workflow">
      <div className="panel steps">
        {skills.slice(0, 6).map(([name], i) => (
          <button key={name} aria-pressed={step === i} onClick={() => setStep(i)}>
            <span>0{i + 1}</span>
            {name}
            <ChevronRight />
          </button>
        ))}
      </div>
      <div className="panel explanation">
        <h4>
          {
            [
              "Align",
              "Align",
              "Build & prove",
              "Review",
              "Human gate",
              "Weekly or after a repeat mistake",
            ][step]
          }
        </h4>
        <h2>{active[2]}</h2>
        <p>{active[3]}</p>
        <Snippet text={active[0]} />
        <div className="actions">
          <button className="primary" onClick={() => setStep((step + 1) % 6)}>
            {step === 5 ? "Start over" : "Next step"}
            <ChevronRight />
          </button>
          {step === 4 && (
            <button className="outline" onClick={() => open("PR pushback")}>
              Try PR pushback
              <ArrowRight />
            </button>
          )}
        </div>
      </div>
      <div className="panel pyramid">
        <div>
          <h4>
            <Layers />
            Five layers of prevention
          </h4>
          <h2>{layers[layer]![0]}</h2>
          <p>{layers[layer]![1]}</p>
        </div>
        <div>
          {layers.map(([name], i) => (
            <button
              key={name}
              style={{ width: 100 - i * 11 + "%" }}
              aria-pressed={i === layer}
              onClick={() => setLayer(i)}
            >
              {i + 1}. {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
