import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const shell=readFileSync(new URL('../src/zip-design/AppShell.jsx',import.meta.url),'utf8');
const layout=readFileSync(new URL('../src/components/Layout.jsx',import.meta.url),'utf8');
test('active AppShell brand link uses the existing one-shot Home entry permit and keeps its visible text as the name',()=>{
 assert.match(layout,/<AppShell>/);
 assert.match(shell,/import \{ permitHomeEntry \} from "@\/lib\/homeEntryGuard"/);
 const brand=shell.match(/<Link\s+to="\/"[\s\S]*?className=\{styles\.brand\}[\s\S]*?\n {8}>/)?.[0]??'';
 assert.match(brand,/permitHomeEntry\(\);/);
 assert.match(brand,/navigate\(\);/);
 assert.match(brand,/title=\{t\("Centinelas Home", "Inicio de Centinelas"\)\}/);
 assert.doesNotMatch(brand,/aria-label/);
 assert.doesNotMatch(shell,/className=\{styles\.brand\}[^>]*aria-label/);
});
test('the existing application icon becomes the accessible Home link artwork',()=>{
 assert.match(shell,/import brandMark from "@\/assets\/icon-64.png\?inline"/);
 assert.match(shell,/<div className=\{styles.brandMark\} aria-hidden="true">\s*<img src=\{brandMark\} alt=""/);
 const png=readFileSync(new URL('../src/assets/icon-64.png',import.meta.url));
 assert.equal(png.readUInt32BE(16),64);assert.equal(png.readUInt32BE(20),64);
});
