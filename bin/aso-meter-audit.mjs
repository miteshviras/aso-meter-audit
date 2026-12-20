#!/usr/bin/env node
// Copies the aso-audit skill into an agent's skills folder.
import { cpSync, existsSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = "aso-audit";
const source = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", SKILL);

const HELP = `Install the ASO Meter audit skill for your AI agent.

Usage: npx aso-meter-audit [options]

  (no option)      Claude Code, for all your projects (~/.claude/skills)
  --project        Claude Code, this project only (./.claude/skills)
  --agents         Agents that read ~/.agents/skills (Codex and others)
  --dir <path>     Any skills folder
  --uninstall      Remove the skill from the chosen folder
  -h, --help       Show this help
`;

export function targetDir(args, home = homedir(), cwd = process.cwd()) {
  const i = args.indexOf("--dir");
  if (i !== -1) {
    if (!args[i + 1] || args[i + 1].startsWith("-")) throw new Error("--dir needs a folder path.");
    return resolve(cwd, args[i + 1], SKILL);
  }
  if (args.includes("--project")) return join(cwd, ".claude", "skills", SKILL);
  if (args.includes("--agents")) return join(home, ".agents", "skills", SKILL);
  return join(home, ".claude", "skills", SKILL);
}

export function run(args, home, cwd) {
  if (args.includes("-h") || args.includes("--help")) return HELP;
  const dir = targetDir(args, home, cwd);

  if (args.includes("--uninstall")) {
    if (!existsSync(dir)) return `Nothing to remove: ${dir} doesn't exist.`;
    rmSync(dir, { recursive: true, force: true });
    return `Removed ${dir}`;
  }

  // Replaced, not merged, so a file dropped from a newer version doesn't linger.
  rmSync(dir, { recursive: true, force: true });
  cpSync(source, dir, { recursive: true });
  return `Installed the ${SKILL} skill in ${dir}

Try it: paste an App Store or Google Play link and ask "Audit this listing".
For live search ranks, reviews and ratings data, connect the ASO Meter MCP:
https://builder.asometer.com/connect`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.slice(2)));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
