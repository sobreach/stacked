import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowUpRight, Moon, Search, Sun } from "lucide-react";
import {
  rankSearch,
  nodes,
  nodeIds,
  pages,
  skills,
  workflowToolNames,
  type NodeId,
  type Page,
} from "./blueprint";
import { Architecture } from "./Architecture";
import { WorkflowGuide, type WorkflowView, type OpenTool } from "./Workflow";
import { Library, Setup, SkillDetails } from "./Guides";
import { Film, title as film } from "./Film";
import { Modal } from "./Common";
import { Marker, Swap } from "./motion";
import { useTheme } from "./theme";

const pageIds = Object.keys(pages) as Page[];
type Skill = (typeof skills)[number];
/** The one window on screen. Add new windows here, so opening one always closes the last. */
type Shown = "search" | "film" | Skill | null;

export function App() {
  const [page, setPage] = useState<Page>("architecture");
  const [mapSession, resetMap] = useState(0);
  const [selected, select] = useState<NodeId>("mini");
  const [view, setView] = useState<WorkflowView>("Commands");
  const [phase, choose] = useState(0);
  const { dark, toggle } = useTheme();
  const [shown, show] = useState<Shown>(null);
  const skill = typeof shown === "string" ? null : shown;
  const close = () => show(null);
  const [query, setQuery] = useState("");
  const firstResult = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const showSearch = useCallback(() => {
    setQuery("");
    show("search");
  }, []);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        showSearch();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showSearch]);
  function navigate(next: Page) {
    // Commit before scrolling so the old page can leave from where it was.
    flushSync(() => {
      if (next !== "workflow") setView("Commands");
      setPage(next);
    });
    window.scrollTo(0, 0);
  }
  const openTool: OpenTool = (tool) => {
    setView(tool);
    navigate("workflow");
  };
  const items = rankSearch(
    [
      ...pageIds.map((id) => ({ id, name: pages[id].label, type: "Page", go: () => navigate(id) })),
      ...nodeIds.map((id) => ({
        id,
        name: nodes[id].name,
        type: nodes[id].role,
        go: () => {
          resetMap((n) => n + 1);
          select(id);
          navigate("architecture");
        },
      })),
      ...skills.map((item) => ({ id: item[0], name: item[0], type: item[2], go: () => show(item) })),
      ...workflowToolNames.map((name) => ({
        id: name,
        name,
        type: "Workflow tool",
        go: () => openTool(name),
      })),
    ],
    query,
    ({ id, name, type }) => [id, name + " " + type],
  );
  return (
    <div className="app" data-theme={dark ? "dark" : "light"}>
      <header>
        <div className="shell bar">
          <button
            className="brand"
            aria-label="SoBreach Stacked"
            onClick={() => navigate("architecture")}
          >
            <span className="wordmark" />
            <span className="product">Stacked</span>
          </button>
          <nav>
            {pageIds.map((id) => {
              const { icon: Icon, label } = pages[id];
              return (
                <button
                  key={id}
                  aria-current={page === id ? "page" : undefined}
                  onClick={() => navigate(id)}
                >
                  <Icon />
                  {label}
                </button>
              );
            })}
            <Marker index={pageIds.indexOf(page)} />
          </nav>
          <div className="utilities">
            <button className="search" aria-label="Search" onClick={showSearch}>
              <Search />
              <span>Search</span>
              <kbd>⌘ K</kbd>
            </button>
            <button
              className="icon theme"
              title={dark ? "Light mode" : "Dark mode"}
              aria-label={dark ? "Light mode" : "Dark mode"}
              onClick={toggle}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        <Swap view={page} order={pageIds.indexOf(page)} className="view">
          <div className="heading">
            <h1>{pages[page].title}</h1>
            <p>{pages[page].intro}</p>
          </div>
          {page === "architecture" && (
            <Architecture
              key={mapSession}
              openTool={openTool}
              selected={selected}
              select={select}
              watch={() => show("film")}
              openGuide={(i) => {
                choose(i);
                navigate("setup");
              }}
            />
          )}
          {page === "workflow" && <WorkflowGuide active={view} select={setView} show={show} obscured={shown !== null} />}
          {page === "skills" && <Library open={show} />}
          {page === "setup" && <Setup openTool={openTool} phase={phase} choose={choose} />}
        </Swap>
      </main>
      {shown === "search" && (
        <Modal title="Search Stacked" close={close}>
          <form
            className="query"
            onSubmit={(event) => {
              event.preventDefault();
              firstResult.current?.click();
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                firstResult.current?.focus();
              }
            }}
          >
            <Search />
            <input
              ref={searchInput}
              placeholder="Search pages, map and skills"
              aria-label="Search pages, map and skills"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
          <div
            className="results"
            onKeyDown={(e) => {
              if (!(e.target instanceof HTMLButtonElement)) return;
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const next =
                  e.key === "ArrowDown" ? e.target.nextElementSibling : e.target.previousElementSibling;
                if (next instanceof HTMLButtonElement) next.focus();
                else if (e.key === "ArrowUp") searchInput.current?.focus();
              }
            }}
          >
            {items.map(({ name, type, go }, index) => (
              <button
                key={name}
                ref={index === 0 ? firstResult : null}
                onClick={() => {
                  close();
                  go();
                }}
              >
                {name}
                <span>{type}</span>
                <ArrowUpRight />
              </button>
            ))}
            {!items.length && <p>No results for “{query}”</p>}
          </div>
        </Modal>
      )}
      {shown === "film" && (
        <Modal title={film} close={close}>
          <Film />
        </Modal>
      )}
      {skill && (
        <Modal title={skill[0]} close={close}>
          <SkillDetails skill={skill} />
        </Modal>
      )}
    </div>
  );
}
