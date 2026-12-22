'use strict';
const {test,expect}=require('@playwright/test'),fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process');
test('126 client reads consolidated HTTP assets; retained data survives 127 upgrade, multiple tabs and explicit recovery',async({browser})=>{
 test.setTimeout(240000);
 const root=path.resolve(__dirname,'..'),revision='3a0b3a807d18797a046f634904f4d596e79383c1',old=new Map(),plan=require('../tools/build-runtime.cjs').manifest();let mode='old';
 const redirects=new Map(plan.consolidation.entries.map(e=>[e.source,e.target])),requests=[];
 const git=file=>{if(!old.has(file))old.set(file,cp.execFileSync('git',['show',revision+':'+file],{cwd:root,maxBuffer:32e6,stdio:['ignore','pipe','ignore']}));return old.get(file);};
 const server=http.createServer((req,res)=>{try{
  const p=new URL(req.url,'http://localhost').pathname;requests.push({mode,path:p});
  if(mode!=='old'&&redirects.has(p)){res.writeHead(302,{location:redirects.get(p),'cache-control':'no-store'}).end();return;}
  const file=p==='/'?'index.html':p==='/offline'?'offline.html':p.slice(1),current=mode==='new'||mode==='oldClient'&&file.startsWith('data/');
  const body=current?plan.rewritten.get(file)||fs.readFileSync(path.join(root,file)):git(file);
  res.writeHead(200,{'content-type':/\.js$/.test(file)?'application/javascript':/\.json$/.test(file)?'application/json':/\.css$/.test(file)?'text/css':/\.woff2$/.test(file)?'font/woff2':'text/html','cache-control':'no-store'}).end(body);
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 async function study(page,book,chapter,verse,term,count=1,edition='web'){
  await page.evaluate(async c=>{await initializeBibleExperience();await changeTranslation(c.edition);await navigateReaderToPassage(c.book,c.chapter,c.verse)},{book,chapter,verse,edition});
  await page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').first().press('Enter');
  await expect(page.locator('#wordStudyPanel')).toBeVisible();
  try {await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(count);}
  catch(error) {
   await test.info().attach('failed-selection.json',{body:JSON.stringify({mode,book,chapter,verse,term,count,edition,snapshots,diagnostic:await page.evaluate(async()=>({url:location.href,panel:document.querySelector('#wordStudyPanel')?.innerText,rows:[...document.querySelectorAll('#readerContent [data-verse-number]')].filter(e=>e.querySelector('[data-word-study-term="beginning"]')).map(e=>({verse:e.dataset.verseNumber,text:e.dataset.verseText,html:e.innerHTML.slice(0,1500)})),caches:await Promise.all((await caches.keys()).filter(n=>n.startsWith('god4-word-study-')).map(async n=>({name:n,paths:(await(await caches.open(n)).keys()).map(k=>new URL(k.url).pathname)})))}))}),contentType:'application/json'});throw error;
  }
  const text=await page.locator('#wordStudyPanel').innerText();await page.keyboard.press('Escape');return text;
 }
 const snapshots={};async function snapshot(page,label){snapshots[label]=await page.evaluate(async()=>{const rows=[];for(const name of(await caches.keys()).filter(n=>n.startsWith('god4-word-study-'))){const c=await caches.open(name);for(const k of await c.keys())rows.push({cache:name,path:new URL(k.url).pathname,bytes:(await(await c.match(k)).arrayBuffer()).byteLength});}return{logicalBytes:rows.reduce((s,r)=>s+r.bytes,0),rows};});}
 let ctx,compat;
 try{
  mode='oldClient';compat=await browser.newContext();let p=await compat.newPage();await p.goto(origin+'/');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));if(!await p.evaluate(()=>!!navigator.serviceWorker.controller))await p.reload();await p.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok)throw Error('Retain KJV');});
  const oldMeaning=await study(p,'genesis',1,1,'beginning',1,'kjv');expect(oldMeaning).toMatch(/beginning|first/i);
  const redirected=await p.evaluate(async()=>{const r=await fetch('/data/word-study/alignment/kjv-context/genesis/1.json'),j=await r.json();return{redirected:r.redirected,context:!!j.senses,review:!!j[1]};});expect(redirected).toEqual({redirected:true,context:true,review:true});await snapshot(p,'old126ConsolidatedOnline');await compat.setOffline(true);await p.reload();expect(await study(p,'genesis',1,1,'beginning',1,'kjv')).toMatch(/beginning|first/i);await snapshot(p,'old126ConsolidatedOffline');await compat.setOffline(false);await compat.close();compat=null;
  mode='old';ctx=await browser.newContext();p=await ctx.newPage();await p.goto(origin+'/?study-packages=126');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));if(!await p.evaluate(()=>!!navigator.serviceWorker.controller))await p.reload();
  await p.evaluate(async()=>{localStorage.setItem('shell127-owner-marker','preserved');for(const id of ['web','kjv'])if(!(await BibleTranslationLoader.retain(id)).ok)throw Error('Retention');});
  await study(p,'philemon',1,10,'onesimus');await study(p,'leviticus',13,6,'clothes',0);await study(p,'genesis',1,1,'beginning',1,'kjv');await snapshot(p,'accepted126');
  const other=await ctx.newPage();await other.goto(origin+'/?study-packages=126');await study(other,'philemon',1,10,'onesimus');
  mode='new';await p.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration()).update()});await expect(p.locator('#pwaUpdateButton')).toBeVisible();await Promise.all([p.waitForEvent('load'),p.locator('#pwaUpdateButton').click()]);
  await ctx.setOffline(true);await p.goto(origin+'/?study-packages=127');await study(p,'philemon',1,10,'onesimus');await study(p,'leviticus',13,6,'clothes',0);await study(p,'genesis',1,1,'beginning',1,'kjv');await study(other,'philemon',1,10,'onesimus');await snapshot(p,'offline127BeforeAdmission');
  await ctx.setOffline(false);await p.reload();await study(p,'leviticus',13,6,'clothes',1);await snapshot(p,'current127Admitted');
  await ctx.setOffline(true);await p.goto(origin+'/?study-packages=127&study-recovery=previous');await study(p,'leviticus',13,6,'clothes',0);await study(p,'philemon',1,10,'onesimus');await snapshot(p,'previous126Recovery');
  await p.goto(origin+'/?study-packages=127');await study(p,'leviticus',13,6,'clothes',1);expect(await p.evaluate(()=>localStorage.getItem('shell127-owner-marker'))).toBe('preserved');
  await test.info().attach('shell127-migration.json',{body:JSON.stringify({snapshots,old126ClientConsolidatedHttp:true,multipleTabsRetainAcceptedCoverage:true,sourceFilesRetained:true,redirectedContextRequests:requests.filter(r=>r.mode!=='old'&&redirects.has(r.path)).length,unchangedShell122SupportsV2:false}),contentType:'application/json'});
 }finally{if(compat)await compat.close();if(ctx)await ctx.close();await new Promise(r=>{server.close(r);server.closeAllConnections();});}
});
