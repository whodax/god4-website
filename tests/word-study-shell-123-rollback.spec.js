'use strict';
const {test,expect}=require('@playwright/test'),fs=require('fs'),path=require('path'),http=require('http'),vm=require('vm'),{execFileSync}=require('child_process'),generator=require('../tools/generate-translation-manifest');
const root=path.resolve(__dirname,'..'),revision='190971d4d720aca8c71c72c3ea8300082255c348';
test('real Shell 122 -> 123 -> 122 online-prepared rollback preserves retained WEB/KJV and offline correspondences',async({page,context})=>{
 test.setTimeout(180000);const git=p=>execFileSync('git',['show',revision+':'+p],{cwd:root,maxBuffer:32e6,stdio:['ignore','pipe','ignore']}),worker=git('sw.js').toString(),assets=vm.runInNewContext(worker.match(/const SHELL_ASSETS = (\[[\s\S]*?\]);/)[1],{HOME_URL:'/',OFFLINE_URL:'/offline'}),old=new Map();
 for(const url of [...assets,'/sw.js']){const p=new URL(url,'http://localhost').pathname;old.set(p,git(p==='/'?'index.html':p==='/offline'?'offline.html':p.slice(1)));}
 const state={version:122,phase:'initial122'},network=[];const server=http.createServer((req,res)=>{try{let p=new URL(req.url,'http://localhost').pathname,file=p==='/'?'index.html':p==='/offline'?'offline.html':p.slice(1),body=state.version===122&&old.has(p)?old.get(p):fs.readFileSync(path.join(root,file));if(/^\/js\/bible\/(?:web|kjv)\.js$/.test(p))body=generator.canonicalDeployBytes(body);const type=/\.js$/.test(file)?'application/javascript':/\.json$/.test(file)?'application/json':/\.css$/.test(file)?'text/css':/\.html$/.test(file)?'text/html':/\.woff2$/.test(file)?'font/woff2':'application/octet-stream';network.push({phase:state.phase,path:p,decodedBytes:body.length,shellAsset:old.has(p)});res.writeHead(200,{'content-type':type,'cache-control':'no-store'}).end(body);}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 async function select(edition,book,chapter,verse,term){await page.evaluate(async c=>{await initializeBibleExperience();await changeTranslation(c.edition);await navigateReaderToPassage(c.book,c.chapter,c.verse);},{edition,book,chapter,verse});await page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').first().press('Enter');await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(1);await page.keyboard.press('Escape');}
 async function accept(version){state.phase=version===123?'upgrade123':'rollback122';state.version=version;await page.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration()).update()});await expect(page.locator('#pwaUpdateButton')).toBeVisible();await Promise.all([page.waitForEvent('load'),page.locator('#pwaUpdateButton').click()]);await expect.poll(()=>page.evaluate(v=>caches.keys().then(k=>k.includes('god4-shell-compact-reader-'+v)),version)).toBe(true);await page.waitForLoadState('load');}
 try{
  await page.goto(origin);await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  await page.evaluate(async()=>{localStorage.setItem('shell123-owner-marker','preserved');for(const id of ['web','kjv'])if(!(await BibleTranslationLoader.retain(id)).ok)throw Error('Retention failed');});
  await select('kjv','jeremiah',10,11,'heavens');
  await accept(123);await page.goto(origin+'/?study-packages=123');await select('web','numbers',21,20,'moab');
  expect(await page.evaluate(()=>!!WordStudyAlignment.resolveVerse)).toBe(true);
  // Shell 122 cannot consume package-only data. Prepare its legacy representation while still online.
  state.phase='rollbackPreparation';await page.goto(origin);await select('web','numbers',21,20,'moab');
  await accept(122);await page.goto(origin);await select('kjv','jeremiah',10,11,'heavens');
  await context.setOffline(true);await page.reload();await select('kjv','jeremiah',10,11,'heavens');await select('web','numbers',21,20,'moab');expect(await page.evaluate(()=>localStorage.getItem('shell123-owner-marker'))).toBe('preserved');
  const cache=await page.evaluate(async()=>{const c=await caches.open('god4-shell-compact-reader-122'),keys=await c.keys();let bytes=0;for(const k of keys)bytes+=(await(await c.match(k)).arrayBuffer()).byteLength;return {entries:keys.length,logicalDecodedBytes:bytes};});
  await test.info().attach('rollback-network.json',{body:JSON.stringify({network,rollbackShellCache:cache,compression:'Local fixture responses uncompressed; bytes exclude HTTP headers.'}),contentType:'application/json'});
 }finally{await context.setOffline(false);await context.close();await new Promise(r=>{server.close(r);server.closeAllConnections();});}
});
