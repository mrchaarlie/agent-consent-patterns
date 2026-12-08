// Build an App Router application against an extracted tarball, not workspace source.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(new URL('../', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'acp-next-'));
try {
  const packed = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', root, '--cache', join(root, 'cache')], {cwd: join(repo, 'packages/react'), encoding: 'utf8'}))[0];
  execFileSync('tar', ['-xzf', join(root, packed.filename), '-C', root]);
  const modules = join(root, 'node_modules');
  mkdirSync(join(modules, '@agentconsent'), {recursive:true});
  symlinkSync(join(root, 'package'), join(modules, '@agentconsent/react'));
  for (const name of ['next', 'react', 'react-dom', '@types']) {
    symlinkSync(join(repo, 'apps/site/node_modules', name), join(modules, name));
  }
  symlinkSync(join(repo, 'node_modules/typescript'), join(modules, 'typescript'));
  mkdirSync(join(root, 'package/node_modules'));
  for (const name of ['react', 'react-dom', '@radix-ui']) {
    symlinkSync(join(repo, 'packages/react/node_modules', name), join(root, 'package/node_modules', name));
  }
  writeFileSync(join(root, 'package.json'), JSON.stringify({name:'packed-next-consumer',private:true,type:'module'}));
  writeFileSync(join(root, 'next.config.mjs'), 'export default { output: "export", experimental: { cpus: 1 } };\n');
  mkdirSync(join(root, 'app'));
  writeFileSync(join(root, 'app/layout.tsx'), 'import "@agentconsent/react/theme.css"; export default function Layout({children}: {children: React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }\n');
  // Compound exports and interactive callbacks require a client wrapper, as documented.
  writeFileSync(join(root, 'app/page.tsx'), 'import Review from "./review"; export default function Page() { return <main><h1>Packed consumer</h1><Review /></main>; }\n');
  writeFileSync(join(root, 'app/review.tsx'), `"use client";
import {useState} from 'react';
import {ActionPreview, AuthorityBoundary, ConsentMemory} from '@agentconsent/react';
export default function Review() {
 const [open,setOpen]=useState(true);
 return <><ActionPreview.Root asModal open={open} onOpenChange={setOpen} onApprove={()=>setOpen(false)} onReject={()=>setOpen(false)}>
  <ActionPreview.Title>Send email?</ActionPreview.Title><ActionPreview.Reject>Cancel</ActionPreview.Reject><ActionPreview.Approve>Send email</ActionPreview.Approve>
 </ActionPreview.Root>
 <AuthorityBoundary.Root capabilities={[{id:'delete',disallow:['auto']}]}><AuthorityBoundary.Title>Authority</AuthorityBoundary.Title><AuthorityBoundary.List><AuthorityBoundary.Capability id="delete" access="delete" label="Delete" /></AuthorityBoundary.List></AuthorityBoundary.Root>
 <ConsentMemory.Root options={[{value:'once',durability:'once'}]} defaultValue="once" onAllow={()=>{}} onDeny={()=>{}}><ConsentMemory.Title>Allow?</ConsentMemory.Title><ConsentMemory.Options><ConsentMemory.Option value="once" durability="once" label="Once" consequence="Only now" /></ConsentMemory.Options><ConsentMemory.Allow>Allow once</ConsentMemory.Allow></ConsentMemory.Root></>;
}
`);
  const guide = readFileSync(join(repo, 'apps/site/content/library.mdx'), 'utf8');
  const example = guide.match(/```tsx\n("use client";[\s\S]*?)```/);
  assert.ok(example, 'Complete async execution example must exist');
  writeFileSync(join(root, 'app/documented-example.tsx'), example[1]);
  execFileSync(process.execPath, [join(modules, 'next/dist/bin/next'), 'build', '--webpack'], {cwd:root, stdio:'inherit', env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});
  assert.match(readFileSync(join(root, 'out/index.html'), 'utf8'), /Packed consumer/);
  console.log('Packed App Router consumer built and exported successfully.');
} finally { rmSync(root, {recursive:true,force:true}); }
