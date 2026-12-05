'use strict';
// Replay every outstanding initial case against an immutable runtime and its
// matching cache-contract metadata. Original assertions and timeouts are retained.
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const mode=process.argv[2];
const commits={current:'40b804cab3983efafd4eb4e9dd65ae62dbc55ca4',baseline:'209b4290e245d20ea1980323079078c56339bc14'};
if(!commits[mode])throw Error('Usage: node tools/verify-shell-111-residual.cjs current|baseline [--list]');
if(!process.argv.includes('--list')&&!fs.existsSync(require('@playwright/test').chromium.executablePath()))throw Error('Installed Chromium unavailable in this execution environment; no browser cases were run');
const directory=path.join(root,'.shell-111');
fs.mkdirSync(directory,{recursive:true});
let residual=JSON.parse(fs.readFileSync(path.join(root,'docs/shell-111-consolidated-verification.json'),'utf8')).remainingInitialFailures;
const upgradesOnly=process.argv.includes('--upgrades-only');
if(upgradesOnly)residual=residual.filter(row=>row.file==='mobile-translation-upgrade.spec.js');
const list=path.join(directory,'closeout-residual'+(upgradesOnly?'-upgrades':'')+'-list.txt');
fs.writeFileSync(list,residual.map(row=>[row.file,...row.parents.slice(1),row.title].join(' › ')).join('\n')+'\n');
const config=path.join(directory,'closeout-residual.config.cjs');
fs.writeFileSync(path.join(directory,'closeout-residual-setup.cjs'),`'use strict';
const {createStaticServer}=require('../tests/static-server');
module.exports=async()=>{const server=createStaticServer();await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(Number(process.env.GOD4_CLOSEOUT_PORT),'127.0.0.1',resolve)});return()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()})};
`);
fs.writeFileSync(config,`'use strict';
const {execFileSync}=require('node:child_process');
const vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const ref=process.env.GOD4_TEST_BASELINE;
// Upgrade specs build their own HTTP fixtures from filesystem reads. Freeze
// those runtime reads too, so the accepted-baseline control uses its own worker.
const root=path.resolve(__dirname,'..'),read=fs.readFileSync.bind(fs),bodies=new Map();
fs.readFileSync=function(file,options){
 const relative=typeof file==='string'?path.relative(root,path.resolve(file)).split(path.sep).join('/'):'';
 if(/^(?:index\\.html|offline\\.html|sw\\.js|(?:js|css|data)\\/)/.test(relative)){
  if(!bodies.has(relative))bodies.set(relative,execFileSync('git',['show',ref+':'+relative],{cwd:root,maxBuffer:32*1024*1024,stdio:['ignore','pipe','ignore']}));
  const body=bodies.get(relative),encoding=typeof options==='string'?options:options?.encoding;
  return encoding?body.toString(encoding):Buffer.from(body);
 }
 return read(file,options);
};
const metadata=require.resolve('../tests/current-shell-cache.cjs');
const source=execFileSync('git',['show',ref+':tests/current-shell-cache.cjs'],{encoding:'utf8'});
const realm={module:{exports:{}}};vm.runInNewContext(source,realm);
require(metadata);require.cache[metadata].exports=realm.module.exports;
const base=require('../playwright.config');
const port=Number(process.env.GOD4_CLOSEOUT_PORT);
module.exports={...base,testDir:'../tests',use:{...base.use,baseURL:'http://127.0.0.1:'+port,trace:'off'},
 globalSetup:require.resolve('./closeout-residual-setup.cjs')};
`);
const args=[require.resolve('@playwright/test/cli'),'test','--config',config,'--test-list',list,'--workers=2','--retries=0','--output',path.join(directory,'closeout-'+mode+(upgradesOnly?'-upgrades':'')+'-output'),'--reporter=json'];
if(process.argv.includes('--list'))args.push('--list');
const reportPath=path.join(directory,'closeout-'+mode+(upgradesOnly?'-upgrades':'')+(process.argv.includes('--list')?'-list':'')+'.json');
const descriptor=fs.openSync(reportPath,'w');
const result=spawnSync(process.execPath,args,{cwd:root,env:{...process.env,GOD4_TEST_BASELINE:commits[mode],GOD4_CLOSEOUT_PORT:mode==='current'?'4181':'4182'},stdio:['ignore',descriptor,'inherit']});
fs.closeSync(descriptor);
const report=JSON.parse(fs.readFileSync(reportPath,'utf8'));
let collected=0;
function count(suite){for(const spec of suite.specs||[])collected+=(spec.tests||[]).length;for(const child of suite.suites||[])count(child);}
count(report);
if(collected!==residual.length)throw Error('Collected '+collected+' tests; expected '+residual.length);
console.log(JSON.stringify({mode,runtime:commits[mode],selected:residual.length,exit:result.status,report:path.relative(root,reportPath)}));
if(result.error)throw result.error;
process.exitCode=result.status??1;
