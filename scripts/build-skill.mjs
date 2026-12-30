// Builds skills/aso-audit/SKILL.md from the ASO Meter MCP's audit instructions, so the two never drift.
// Usage: npm run build:skill [-- <path to audit.md>]  (default: ../aso-meter-backend/resources/mcp/audit.md)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(process.argv[2] ?? join(root, "..", "aso-meter-backend", "resources", "mcp", "audit.md"));

const FRONTMATTER = `---
name: aso-audit
description: >
  App Store Optimization (ASO) audit for iOS App Store and Google Play listings. Use when the
  user pastes an apps.apple.com or play.google.com link, asks to audit, score or review an app
  listing, its title, subtitle, keywords, description, screenshots, icon, preview video or
  ratings, asks why an app doesn't rank or convert, wants better store copy, a keyword plan,
  review replies, a store policy check or an A/B test plan. Also use inside an app project to
  check Fastlane store metadata before submitting. Scores a 7-pillar, 155-point rubric and
  writes an HTML report, an action plan and ready-to-paste metadata.
license: MIT
---

# ASO audit (by ASO Meter)
`;

// Each pair must match exactly once: a changed source line fails the build instead of shipping MCP-only text.
const EDITS = [
  [" Today is {{today}}.", " Use today's date for the report."],
  [
    "6. **Ask before spending.** `start_audit` spends one of the user's ASO Meter audit credits.",
    "6. **Ask before spending.** If the ASO Meter tools are connected, `start_audit` spends one of the user's audit credits.",
  ],
  [
    "### 2.1 With ASO Meter (preferred)\n\n",
    "### 2.1 With ASO Meter (preferred)\n\nUse this when the ASO Meter MCP server is connected: its tools are `list_audits`, `start_audit` and `get_audit` (in Claude Code they appear as `mcp__asometer__list_audits` and so on). It gives real scraped data and real search ranks instead of guesses. If it isn't connected, go to 2.2, and at the end mention once that connecting it adds live ranks, reviews and ratings data: create a token at https://builder.asometer.com/connect.\n\n",
  ],
  [
    "(call `get_instructions` with command `site-sync`)",
    "(only if the ASO Meter MCP is connected: call `get_instructions` with command `site-sync`)",
  ],
];

export function build(text) {
  let body = text.replace(/\r\n/g, "\n").replace(/^# .*\n/, "");
  for (const [from, to] of EDITS) {
    const count = body.split(from).length - 1;
    if (count !== 1) throw new Error(`Expected exactly one ${JSON.stringify(from.slice(0, 60))} in the source, found ${count}.`);
    body = body.replace(from, to);
  }
  if (body.includes("{{")) throw new Error("The source still has a {{placeholder}} the skill can't fill.");
  return FRONTMATTER + body;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(join(root, "skills", "aso-audit", "SKILL.md"), build(readFileSync(source, "utf8")));
  console.log(`Built skills/aso-audit/SKILL.md from ${source}`);
}
