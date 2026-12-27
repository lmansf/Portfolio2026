// Reproducible local preview bundle, plus mandatory startup contract smoke test.
// Usage: node scripts/build-world-preview.mjs /path/to/esbuild
import fs from 'node:fs';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';import vm from 'node:vm';
const compiler=process.argv[2]||'esbuild',checkOnly=process.argv.includes('--check-only');
assert.equal(execFileSync(compiler,['--version'],{encoding:'utf8'}).trim(),'0.24.2','use exact known-good esbuild');
const entry='assets/world/entry.js',out='assets/world/world.min.js',args=[entry,'--bundle','--format=esm','--minify','--target=es2022','--outfile='+out];
if(!checkOnly)execFileSync(compiler,args,{stdio:'inherit'});
const bundle=fs.readFileSync(out,'utf8'),tail=bundle.slice(-2500);
assert(tail.includes('getElementById("stage")')&&tail.includes('classList.add("world-ready")')&&tail.includes('__twLoaderOpaque')&&tail.includes('__twFinishLoad'),'bundle lacks actual entry startup contract');
assert(!/export\{[^}]+ as init[^}]*\};\s*\/\*\*/.test(tail),'world.js library bundled instead of entry.js');
execFileSync(process.execPath,['--check',out],{stdio:'inherit'});
assert(/src="\/assets\/world\/world.min.js"/.test(fs.readFileSync('world.html','utf8')));
// Execute the existing entry's actual startup logic in an isolated minimal
// fixture. Substitute only its import from world.js with a stub init;
// no browser, no engine, no renderer, no network.
const entrySource=fs.readFileSync(entry,'utf8').replace(/import \{ html, init \} from '\.\/world\.js';/,'');
for(const loaderOpaque of[false,true]){
 let initCalls=0,ready=0,finish=0,errors=0;const stage={innerHTML:'',inert:false},loader={};
 const sandbox={html:'<div>fixture</div>',init:async(root)=>{assert.equal(root,stage);assert(stage.inert);initCalls++;},document:{getElementById:id=>id==='stage'?stage:id==='tw-loading'?loader:null,documentElement:{classList:{add:s=>{assert.equal(s,'world-ready');ready++;}}}},window:{__twLoaderOpaque:loaderOpaque,__twFinishLoad:()=>finish++},requestAnimationFrame:f=>f(),setTimeout:f=>f(),console:{error:()=>errors++},location:{replace:()=>errors++}};
 vm.runInNewContext(entrySource,sandbox);await new Promise(resolve=>setImmediate(resolve));
 assert.equal(stage.innerHTML,sandbox.html);assert.equal(initCalls,1);assert.equal(ready,1);assert.equal(finish,1);assert.equal(errors,0);assert.equal(stage.inert,false);
}
console.log('Entry bootstrap fixture passed; bundle sha256',createHash('sha256').update(bundle).digest('hex'));
