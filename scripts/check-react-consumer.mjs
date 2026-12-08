// Networked CI check for both supported React major versions, using a packed install.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const repo=fileURLToPath(new URL('../',import.meta.url));
const root=mkdtempSync(join(tmpdir(),'acp-react-'));
const major=process.argv[2];
assert.ok(['18','19'].includes(major),'Pass supported React major: 18 or 19');
try {
 const packed=JSON.parse(execFileSync('npm',['pack','--json','--pack-destination',root,'--cache',join(root,'cache')],{cwd:join(repo,'packages/react'),encoding:'utf8'}))[0];
 writeFileSync(join(root,'package.json'),JSON.stringify({private:true,type:'module'}));
 execFileSync('npm',['install','--ignore-scripts','--no-audit','--no-fund',join(root,packed.filename),`react@${major}`,`react-dom@${major}`],{cwd:root,stdio:'inherit'});
 writeFileSync(join(root,'consumer.mjs'),`import assert from 'node:assert/strict';
import React from 'react';
import {renderToString} from 'react-dom/server';
import {createRequire} from 'node:module';
import * as esm from '@agentconsent/react';
const cjs=createRequire(import.meta.url)('@agentconsent/react');
for (const lib of [esm,cjs]) {
 for (const name of ['ActionPreview','ConsentMemory','AuthorityBoundary','SpendLimits']) assert.ok(lib[name]);
 const html=renderToString(React.createElement(lib.ConsentMemory.Root,{options:[{value:'once',durability:'once'}],defaultValue:'once',onAllow(){},onDeny(){}},React.createElement(lib.ConsentMemory.Allow,null,({durability})=>'Allow '+durability)));
 assert.match(html,/Allow once/);
}
console.log('React '+React.version+' ESM/CJS SSR passed');
`);
 execFileSync(process.execPath,[join(root,'consumer.mjs')],{cwd:root,stdio:'inherit'});
} finally {rmSync(root,{recursive:true,force:true});}
