import { useState } from "react";
import { ArrowRight, ChevronRight, ListOrdered, Layers } from "lucide-react";
import { ArchitectureIcon, Terminal, Branch, ShieldCheck, GitPullRequest } from "./Icons";
import { Walkthrough } from "./Walkthrough";
import { layers, skills, type Skill, type WorkflowToolName } from "./blueprint";
import { FocusHeading, Snippet, Steady } from "./Common";
import { WorktreePorts } from "./WorktreePorts";
import { PushTester } from "./PushTester";
import { Pushback } from "./Pushback";

const tools = [
  { name: "Worktree ports", icon: Branch, view: WorktreePorts, context: "worktree" },
  { name: "Guard tester", icon: ShieldCheck, view: PushTester, context: "review" },
  { name: "Review feedback", icon: GitPullRequest, view: Pushback, context: "review" },
] as const satisfies readonly { name: WorkflowToolName; icon: typeof Branch; view: typeof WorktreePorts; context: "worktree" | "review" }[];
type Tool = (typeof tools)[number];
export type OpenTool = (tool: WorkflowToolName) => void;
export type WorkflowView = "Commands" | WorkflowToolName;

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
  show,
  obscured,
}: {
  active: WorkflowView;
  show: (skill: Skill) => void;
  obscured: boolean;
  select: (view: WorkflowView) => void;
}) {
  return (
    <>
      <div className="tool-picker" role="group" aria-label="Workflow views">
        <button aria-pressed={active === "Commands"} onClick={() => select("Commands")}>
          <Terminal />
          Commands
        </button>
        <button aria-pressed={active === "Playbooks"} onClick={() => select("Playbooks")}>
          <ListOrdered /> Playbooks
        </button>
        <button aria-pressed={active === "Reverse Pyramid"} onClick={() => select("Reverse Pyramid")}>
          <Layers /> Reverse Pyramid
        </button>
        {tools.map(({ name, icon: Icon }) => (
          <button key={name} aria-pressed={active === name} onClick={() => select(name)}>
            <Icon />
            {name}
          </button>
        ))}
      </div>
      <div hidden={active !== "Commands"} className="enter">
        <Commands open={select} />
      </div>
      {(active === "Playbooks" || active === "Reverse Pyramid") && (
        <Walkthrough view={active} select={select} show={show} obscured={obscured} />
      )}
      {tools.map(({ name, view: View }) => (
        <section hidden={active !== name} key={name} className="panel tool enter">
          <div className="tool-title">
            <FocusHeading as="h2" active={active === name}>
              {name}
            </FocusHeading>
            <span>Local simulation</span>
          </div>
          <View />
        </section>
      ))}
    </>
  );
}

const stages = {
  "/grill-with-docs": "Planning",
  "/to-spec": "Planning",
  "/implement": "Build and test",
  "sol loop": "Review",
  "full stop": "Merge decision",
  "/correct": "Weekly or when a mistake repeats",
} satisfies Partial<Record<Skill[0], string>>;
const commands = skills.filter((skill): skill is Extract<Skill, readonly [keyof typeof stages, ...unknown[]]> => skill[0] in stages);
const stageLabels = Object.values(stages);

function Commands({ open }: { open: OpenTool }) {
  const [step, setStep] = useState(0);
  const [layer, setLayer] = useState(0);
  const active = commands[step]!;
  return (
    <div className="workflow">
      <div className="panel steps">
        {commands.map(([name], i) => (
          <button key={name} aria-pressed={step === i} onClick={() => setStep(i)}>
            <span>0{i + 1}</span>
            {name}
            <ChevronRight />
          </button>
        ))}
      </div>
      <div className="panel explanation">
        <div key={step} className="enter">
          <h4>
            <Steady text={stages[active[0]]} among={stageLabels} />
          </h4>
          <h2>
            <Steady text={active[2]} among={commands.map((command) => command[2])} />
          </h2>
          <p>
            <Steady text={active[3]} among={commands.map((command) => command[3])} />
          </p>
          <Snippet text={active[0]} />
        </div>
        <div className="actions">
          <button className="primary" onClick={() => setStep((step + 1) % commands.length)}>
            <Steady
              text={step === commands.length - 1 ? "Start over" : "Next step"}
              among={["Start over", "Next step"]}
            />
            <ChevronRight />
          </button>
          <button
            className="outline"
            style={{ visibility: active[0] === "full stop" ? "visible" : "hidden" }}
            onClick={() => open("Review feedback")}
          >
            Try review feedback
            <ArrowRight />
          </button>
        </div>
        <p className="thread-note">
          Inside T3 Code threads, I use <code>/side</code> (or <code>/btw</code>) for quick side
          chats without polluting the build thread, and <code>/fork</code> to branch cleanly from a
          shared spec.
        </p>
      </div>
      <div className="panel pyramid">
        <div key={layer} className="enter">
          <h4>
            <ArchitectureIcon />
            How I catch repeat mistakes
          </h4>
          <h2>
            <Steady text={layers[layer]![0]} among={layers.map((other) => other[0])} />
          </h2>
          <p>
            <Steady text={layers[layer]![1]} among={layers.map((other) => other[1])} />
          </p>
          <button className="open-pyramid" onClick={() => open("Reverse Pyramid")}>
            Open Reverse Pyramid <ArrowRight />
          </button>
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
