import { GH_WRAPPER_MESSAGES, ghGuardDecision } from "../src/ghGuard.mjs";

const decision = ghGuardDecision(process.argv.slice(2));
if (decision === "merge" || decision === "opaque-graphql") {
  console.error(GH_WRAPPER_MESSAGES[decision]);
  process.exit(2);
}
