import { strict as assert } from "node:assert";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { run, targetDir } from "../bin/aso-meter-audit.mjs";

const skill = readFileSync(new URL("../skills/aso-audit/SKILL.md", import.meta.url), "utf8");

test("SKILL.md has the frontmatter agents need and no unfilled placeholders", () => {
  assert.match(skill, /^---\nname: aso-audit\ndescription: >\n/);
  assert.ok(!skill.includes("{{"));
});

test("picks the folder for each option", () => {
  assert.equal(targetDir([], "/h", "/p"), join("/h", ".claude", "skills", "aso-audit"));
  assert.equal(targetDir(["--project"], "/h", "/p"), join("/p", ".claude", "skills", "aso-audit"));
  assert.equal(targetDir(["--agents"], "/h", "/p"), join("/h", ".agents", "skills", "aso-audit"));
  assert.throws(() => targetDir(["--dir"], "/h", "/p"));
});

test("installs, replaces an old copy, and uninstalls", () => {
  const home = mkdtempSync(join(tmpdir(), "aso-audit-"));
  const dir = targetDir([], home);
  run([], home);
  assert.equal(readFileSync(join(dir, "SKILL.md"), "utf8"), skill);

  writeFileSync(join(dir, "stale.md"), "old");
  run([], home);
  assert.ok(!existsSync(join(dir, "stale.md")));

  run(["--uninstall"], home);
  assert.ok(!existsSync(dir));
});
