import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, URL } from "node:url";
const repo = fileURLToPath(new URL("../", import.meta.url));
const root = mkdtempSync(join(tmpdir(), "acp-package-"));
try {
  const packed = JSON.parse(execFileSync("npm", ["pack","--json","--pack-destination",root,"--cache",join(root,"cache")], {cwd:join(repo,"packages/react"),encoding:"utf8"}))[0];
  execFileSync("tar",["-xzf",join(root,packed.filename),"-C",root]);
  const pkg = join(root,"package");
  const manifest = JSON.parse(readFileSync(join(pkg,"package.json"),"utf8"));
  const files = new Set(packed.files.map(f=>f.path));
  for (const required of ["LICENSE","README.md","src/theme.css","src/tokens.css","dist/index.js","dist/index.cjs","dist/index.d.ts","dist/index.d.cts"]) assert.ok(files.has(required),required);
  assert.match(readFileSync(join(pkg,"LICENSE"),"utf8"), /MIT License/);
  for (const file of ["dist/index.js","dist/index.cjs"]) assert.match(readFileSync(join(pkg,file),"utf8"), /^"use client";/);
  assert.equal(manifest.exports["."].require.types,"./dist/index.d.cts");
  assert.equal(manifest.exports["."].import.types,"./dist/index.d.ts");
  assert.ok(!Object.keys(manifest.scripts).some(s=>["preinstall","install","postinstall"].includes(s)));
  // Link only runtime dependencies into the extracted package, not its source/build tools.
  const dependencies = join(pkg,"node_modules");
  execFileSync("mkdir",["-p",dependencies]);
  for (const name of ["react","react-dom","@radix-ui"]) symlinkSync(join(repo,"packages/react/node_modules",name),join(dependencies,name));
  const smoke=join(root,"consumer.mjs");
  writeFileSync(smoke,`import assert from 'node:assert/strict';\nimport {createRequire} from 'node:module';\nconst esm=await import(${JSON.stringify(join(pkg,"dist/index.js"))});\nconst cjs=createRequire(import.meta.url)(${JSON.stringify(join(pkg,"dist/index.cjs"))});\nfor(const key of ['ActionPreview','ConsentMemory','AuthorityBoundary','SpendLimits']) {assert.ok(esm[key]); assert.ok(cjs[key]);}\n`);
  execFileSync(process.execPath,[smoke],{stdio:"inherit"});
  const consumerModules = join(root, "node_modules");
  execFileSync("mkdir", ["-p", join(consumerModules, "@agentconsent")]);
  symlinkSync(pkg, join(consumerModules, "@agentconsent/react"));
  symlinkSync(join(repo,"apps/site/node_modules/@types"), join(consumerModules,"@types"));
  for (const extension of ["mts", "cts"]) {
    writeFileSync(join(root, `consumer.${extension}`), `import {AuthorityBoundary, type AuthorityCapability} from '@agentconsent/react';\nconst capability: AuthorityCapability = {id: 'delete', disallow: ['auto']};\nvoid capability; void AuthorityBoundary.Root;\n`);
  }
  execFileSync(process.execPath, [join(repo,"node_modules/typescript/bin/tsc"), "--ignoreConfig", "--noEmit", "--strict", "--skipLibCheck", "--target", "ES2022", "--module", "NodeNext", "--moduleResolution", "NodeNext", join(root,"consumer.mts"), join(root,"consumer.cts")], {cwd:root,stdio:"inherit"});
  console.log(`Validated packed ${manifest.name}@${manifest.version}: client directives, ESM/CJS, declarations, CSS and license.`);
} finally { rmSync(root,{recursive:true,force:true}); }
