import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
const root = fileURLToPath(new URL("../out/", import.meta.url));
const paths = ["index.md", "about.md", "principles.md", "library.md", "skill.md", "glossary.md"];
for (const group of ["patterns", "research"]) {
  for (const name of await readdir(join(root, group))) if (name.endsWith(".md")) paths.push(`${group}/${name}`);
}
for (const path of paths) {
  const text = await readFile(join(root,path), "utf8");
  assert.ok(text.length > 200, `Empty/truncated mirror: ${path}`);
  assert.match(text, /^# /);
  const prose = text.replace(/```[\s\S]*?```/g, "");
  assert.doesNotMatch(prose, /className=|<\/?(?:Lvl|Link|div|span|p)\b|\bLink href=|data-lvl=/, `JSX leaked into ${path}`);
  for (const [, emphasis] of prose.matchAll(/\*\*([^*\n]+)\*\*/g)) assert.equal(emphasis, emphasis.trim(), `Broken emphasis in ${path}`);
  for (const [, href] of text.matchAll(/\]\((\/[^\s)]*)\)/g)) {
    const url = new URL(href,"https://agentconsent.dev");
    const local = url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname;
    await readFile(join(root,local)).catch(() => { throw new Error(`Broken mirror link ${href} in ${path}`); });
  }
}
const about = await readFile(join(root,"about.md"),"utf8");
assert.match(about,/\[@agentconsent\/react\]\(\/library\/\)/);
console.log(`Validated ${paths.length} Markdown mirrors and their internal paths.`);
