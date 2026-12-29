// Inspect arguments of one push after shell quoting has been resolved.
/** @param {readonly string[]} args */
export function pushGuardMatch(args) {
  for (const arg of args) {
    if (arg === "--force" || arg === "-f") return arg;
    if (arg.startsWith("-") || /\s/.test(arg)) continue;
    const branch = /\b(main|master)\b/.exec(arg);
    if (branch) return branch[1];
  }
}
