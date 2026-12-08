import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, chmod, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { spawnSync } from "node:child_process";
import installations from "../lib/skill-installation.json" with { type: "json" };

const root = await mkdtemp(join(tmpdir(), "acp-installers-"));
const source = fileURLToPath(new URL("../../../plugins/agent-consent-patterns/skills/agent-consent-patterns/SKILL.md", import.meta.url));
let tested = 0;
try {
  const bin = join(root, "bin");
  await mkdir(bin);
  await writeFile(join(bin, "curl"), `#!/bin/sh\n[ "$ACP_INSTALL_TEST_FAIL" = 1 ] && exit 22\nwhile [ "$#" -gt 0 ]; do\n if [ "$1" = -o ]; then shift; cp "$ACP_INSTALL_TEST_SOURCE" "$1"; exit; fi\n shift\ndone\nexit 2\n`);
  await chmod(join(bin, "curl"), 0o755);
  async function visit(value) {
    if (Array.isArray(value)) { for (const child of value) await visit(child); return; }
    if (!value || typeof value !== "object") return;
    if (value.code?.includes("curl -fsSL")) {
      const workspace = join(root, `case-${tested++}`);
      await mkdir(workspace);
      const code = value.code.replaceAll("$HOME", join(workspace, "user"));
      const dir = code.match(/dir="([^"]+)"/)[1];
      const filename = code.match(/mv "\$output_file" "\$dir\/([^"]+)"/)[1];
      const destination = join(dir.startsWith("/") ? dir : join(workspace, dir), filename);
      const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, ACP_INSTALL_TEST_SOURCE: source, ACP_INSTALL_TEST_FAIL: "0" };
      const run = () => spawnSync("sh", ["-c", code], { cwd: workspace, env, encoding: "utf8" });
      const result = run();
      assert.equal(result.status, 0, result.stderr);
      const installed = await readFile(destination, "utf8");
      assert.match(installed, /^---\n/);
      assert.doesNotMatch(installed, /^---\\n/);
      assert.match(installed, /\n---\n/);
      assert.match(installed, /# Agent Consent Patterns/);
      assert.match(installed, /^(?:name: agent-consent-patterns|description: Design and review)/m);
      // A failed download must return failure without corrupting existing guidance.
      await writeFile(destination, "KEEP EXISTING\n");
      env.ACP_INSTALL_TEST_FAIL = "1";
      assert.notEqual(run().status, 0);
      assert.equal(await readFile(destination, "utf8"), "KEEP EXISTING\n");
      // A malformed successful HTTP response must also leave the destination intact.
      const invalid = join(workspace, "invalid.md");
      await writeFile(invalid, "<html>Error</html>");
      env.ACP_INSTALL_TEST_FAIL = "0";
      env.ACP_INSTALL_TEST_SOURCE = invalid;
      assert.notEqual(run().status, 0);
      assert.equal(await readFile(destination, "utf8"), "KEEP EXISTING\n");
    }
    for (const child of Object.values(value)) await visit(child);
  }
  await visit(installations);
  assert.ok(tested >= 10);
  console.log(`Validated ${tested} installers: frontmatter, download failure, malformed response, existing-file preservation.`);
} finally { await rm(root, { recursive: true, force: true }); }
