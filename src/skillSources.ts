// Public credits are reviewed per command. A missing attribution stays blank.
const matt = "Matt Pocock";
const theo = "Theo Browne";
const lauren = "Lauren Tan";

type Credit = typeof matt | typeof theo | typeof lauren | "Paul Bakaus" | "Project · Lauren Tan’s pstack";

// These skills are available outside the project. Never inspect a home folder to build the catalog.
export const portableSources = {
  "/deslop": null,
  "/no-comments": lauren,
  "/impeccable": "Paul Bakaus",
  "/prototype": matt,
  "/new-project": null,
  "/approval-gate": null,
  "/ask-readiness": null,
  "/release-route": null,
  "/mac-load-and-stall": null,
  "/pr": null,
  "/session-handoff": null,
  "/wizard": matt,
  "/research": matt,
  "/unslop": lauren,
  "/retro": matt,
  "/writing-for-agents": matt,
  "/council-protocol": null,
} as const satisfies Record<string, Credit | null>;

export const skillSources = {
  ...portableSources,
  "/grill-with-docs": matt,
  "/to-spec": matt,
  "/implement": matt,
  "sol loop": theo,
  "full stop": theo,
  "/correct": lauren,
  "/diagnosing-bugs": matt,
  "/babysit-pr": theo,
  "/create-verification-skill": lauren,
  "/tdd": matt,
  "/code-review": matt,
  "/codebase-design": matt,
  "/domain-modeling": matt,
  "/grilling": matt,
  "/leaving-pr-comments": theo,
  "/verify-app": "Project · Lauren Tan’s pstack",
  "/setup-matt-pocock-skills": matt,
} as const satisfies Record<string, Credit | null>;
