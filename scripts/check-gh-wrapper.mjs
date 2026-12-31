import { ghGuardDecision } from "../src/ghGuard.mjs";

const decision = ghGuardDecision(process.argv.slice(2));
if (decision === "merge") {
  console.error("BLOCKED: never merge PRs. Stop at the human merge gate.");
  process.exit(2);
}
if (decision === "opaque-graphql") {
  console.error(
    "BLOCKED: opaque GraphQL payloads cannot be checked against the merge gate. Pass inline -f query=...",
  );
  process.exit(2);
}
