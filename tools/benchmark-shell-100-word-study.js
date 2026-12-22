'use strict';

const fs=require('node:fs');
const {createHash}=require('node:crypto');
const path=require('node:path');
const http=require('node:http');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const {createStaticServer}=require('../tests/static-server');
const root=path.resolve(__dirname,'..');
const [output,baseline='d36479292499e08c58141fd6a94d0cdf18da4643',baselineName='shell99',currentName='shell100']=process.argv.slice(2);
if(!output||!/^[a-f0-9]{40}$/.test(baseline))throw Error('Expected a benchmark report path and optional full baseline commit');
const files=['/js/word-study/controller.js','/js/word-study/alignment.js',
  '/data/word-study/alignment/kjv-catalog-route/index.json','/data/word-study/alignment/kjv-reviewed/exodus/7.json'];
const old=new Map(files.map(url=>{
  try{return [url,execFileSync('git',['show',baseline+':'+url.slice(1)],{cwd:root,stdio:['ignore','pipe','ignore']})];}
  catch(error){if(url.endsWith('/exodus/7.json'))return [url,null];throw error;}
}));

async function listen(overrides=new Map()){
  const original=createStaticServer().listeners('request')[0];
  const server=http.createServer((request,response)=>{
    const payload=overrides.get(new URL(request.url,'http://localhost').pathname);
    if(payload===null){response.writeHead(404).end();return;}
    if(!payload){original(request,response);return;}
    response.writeHead(200,{'content-type':request.url.endsWith('.js')?'application/javascript; charset=utf-8':'application/json; charset=utf-8','cache-control':'no-store'});
    response.end(payload);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return server;
}

async function sample(browser,server,{book,chapter,verse,word,expected,throttle}){
  const context=await browser.newContext({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  try{
    const page=await context.newPage();
    await page.addInitScript(()=>{
      localStorage.setItem('god4.translation','kjv');
      const trace=window.selectionTrace={};
      document.addEventListener('keydown',event=>{
        if(event.key==='Enter'&&event.target.hasAttribute('data-word-study-term')) trace.selection=performance.now();
      },true);
      new MutationObserver(()=>{
        if(trace.selection===undefined) return;
        const original=document.getElementById('wordStudyOriginalTokens');
        if(original?.querySelector('button')) trace.native??=performance.now();
        if(original?.querySelector('[data-aligned="true"]')) trace.gold??=performance.now();
      }).observe(document,{attributes:true,subtree:true,childList:true,attributeFilter:['data-aligned']});
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    if(!await page.evaluate(async ([book,chapter,verse])=>await initializeBibleExperience()&&await navigateReaderToPassage(book,chapter,verse),[book,chapter,verse])) throw Error('Reader did not navigate');
    const target=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${book}"][data-verse-number="${verse}"] [data-word-study-term="${word}"]`).first();
    await target.waitFor();
    const cdp=await context.newCDPSession(page);
    if(throttle){
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:800000,uploadThroughput:400000});
    }
    const idle=await page.evaluate(()=>performance.getEntriesByType('resource').filter(row=>row.name.includes('/alignment/')).length);
    if(idle)throw Error('Alignment resources arrived before selection');
    await target.press('Enter');
    await page.locator(`#wordStudyOriginalTokens [data-aligned="true"][aria-label$="${expected}"]`).waitFor({timeout:5000});
    return await page.evaluate(()=>{
      const trace=window.selectionTrace;
      const resources=performance.getEntriesByType('resource').filter(row=>new URL(row.name).pathname.includes('/word-study/'));
      const resource=resources.map(row=>({path:new URL(row.name).pathname,start:Math.round((row.startTime-trace.selection)*10)/10,
        end:Math.round((row.responseEnd-trace.selection)*10)/10,bytes:row.decodedBodySize}));
      const elapsed=name=>Math.round((trace[name]-trace.selection)*10)/10;
      return {native:elapsed('native'),gold:elapsed('gold'),alignment:resource.filter(row=>row.path.includes('/alignment/')),resource};
    });
  }finally{await context.close();}
}

async function main(){
  const servers=await Promise.all([listen(old),listen()]);
  const browser=await chromium.launch({executablePath:process.env.GOD4_BENCH_CHROME,headless:true});
  try{
    const profiles=[{book:'2-corinthians',chapter:8,verse:14,word:'now',expected:'token 14 at 2 Corinthians 8:13'},
      {book:'exodus',chapter:7,verse:1,word:'lord',expected:'Hebrew, token 2',throttle:true}];
    const labels=[baselineName,currentName];
    const results=[];
    for(const profile of profiles)for(let repeat=0;repeat<3;repeat++){
      for(let offset=0;offset<servers.length;offset++){
        const index=(repeat+offset)%servers.length;
        try{
          const measured=await sample(browser,servers[index],profile);
          const {native,gold,alignment}=measured;
          const row={profile:profile.book,repeat:repeat+1,build:labels[index],...measured};
          results.push(row);
          console.log(JSON.stringify({profile:row.profile,repeat:row.repeat,build:row.build,native,gold,
            requests:alignment.length,bytes:alignment.reduce((n,row)=>n+row.bytes,0)}));
        }catch(error){
          results.push({profile:profile.book,repeat:repeat+1,build:labels[index],error:error.message});
          console.error(labels[index],profile.book,error.message);
          process.exitCode=1;
        }
      }
    }
    const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
    const inputs=files.map(file=>({file,baseline:old.get(file)?sha256(old.get(file)):null,
      current:sha256(fs.readFileSync(path.join(root,file.slice(1))))}));
    fs.writeFileSync(output,JSON.stringify({baseline,profiles,inputs,samples:results})+'\n');
  }finally{
    await browser.close();
    await Promise.all(servers.map(server=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();})));
  }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
