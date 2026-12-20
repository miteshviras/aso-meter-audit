import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { build } from "../scripts/build-skill.mjs";

const backend = new URL("../../aso-meter-backend/resources/mcp/audit.md", import.meta.url);

test("SKILL.md matches the ASO Meter MCP instructions", { skip: !existsSync(backend) && "aso-meter-backend isn't next to this repo" }, () => {
  const skill = readFileSync(new URL("../skills/aso-audit/SKILL.md", import.meta.url), "utf8");
  assert.equal(skill, build(readFileSync(backend, "utf8")), "Run npm run build:skill");
});

test("refuses a source whose MCP-only lines changed", () => {
  assert.throws(() => build("# Title\n\nNothing to replace here."), /Expected exactly one/);
});
