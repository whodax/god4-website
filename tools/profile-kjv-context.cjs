'use strict';

const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const {createStaticServer}=require('../tests/static-server');

const root=path.resolve(__dirname,'..');
const baseline='ce01857e52ba30c4d1ac8698b35b9084402461ac';
const languagePanel='#wordStudyOriginalTokens';
const profiles=[
  {name:'ordinary',book:'2-corinthians',chapter:8,verse:14,word:'now',owner:'token 14 at 2 Corinthians 8:13'},
  {name:'constrained',book:'exodus',chapter:7,verse:1,word:'lord',owner:'Hebrew, token 2',throttle:true},
  {name:'new-definition',book:'genesis',chapter:38,verse:12,word:'wife',semantic:true},
  {name:'retained',book:'genesis',chapter:38,verse:12,word:'wife',semantic:true,retained:true}
];

async function listen(old){
  const common=['/js/word-study/controller.js','/js/word-study/alignment.js','/sw.js','/data/word-study/alignment/kjv-catalog-route/index.json'];
  const reviews=profiles.map(profile=>`/data/word-study/alignment/kjv-reviewed/${profile.book}/${profile.chapter}.json`);
  const selected=new Map();
  if(old)for(const name of new Set([...common,...reviews])){
    try{selected.set(name,execFileSync('git',['show',baseline+':'+name.slice(1)],{cwd:root,stdio:['ignore','pipe','ignore']}));}
    catch(error){if(!reviews.includes(name))throw error;selected.set(name,null);}
  }
  const normal=createStaticServer().listeners('request')[0];
  const server=http.createServer((request,response)=>{
    const name=new URL(request.url,'http://localhost').pathname;
    if(old&&name.includes('/kjv-context/')||selected.get(name)===null){response.writeHead(404).end();return;}
    if(!selected.has(name)){normal(request,response);return;}
    response.writeHead(200,{'content-type':name.endsWith('.js')?'application/javascript; charset=utf-8':'application/json; charset=utf-8',
      'cache-control':'no-store'}).end(selected.get(name));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return server;
}

function recordPage(){
  localStorage.setItem('god4.translation','kjv');
  window.kjvProfile={tools:{}};
  Object.defineProperty(window,'WordStudyAlignment',{
    configurable:true,get(){return this.measuredWordStudy;},set(engine){
      if(engine)for(const name of ['contextualDefinition','contextualGrammar','lookupKjvReview','lookupKjvContext']){
        const base=engine[name];
        if(typeof base!=='function')continue;
        engine[name]=function(...args){
          const start=performance.now(),result=base.apply(this,args);
          const report=()=>{
            const times=window.kjvProfile.tools[name]||=[];
            times.push([start,performance.now()]);
          };
          if(result?.then)result.then(report,report);else report();
          return result;
        };
      }
      this.measuredWordStudy=engine;
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&event.target.matches('[data-word-study-term]')){
      window.kjvProfile.selection=performance.now();
      performance.mark('god4-kjv-selection');
    }
  },true);
  new MutationObserver(()=>{
    const trace=window.kjvProfile;
    if(trace.selection===undefined)return;
    const original=document.getElementById('wordStudyOriginalTokens');
    if(original?.querySelector('button'))trace.native??=performance.now();
    if(original?.querySelector('[data-aligned=true]')&&trace.gold===undefined){
      trace.gold=performance.now();
      performance.mark('god4-kjv-gold');
    }
    if(/^Scripture context · (?:UBS semantic dictionary|STEP Bible)$/.test(document.getElementById('wordStudySource')?.textContent||'')){
      trace.definition??=performance.now();
    }
  }).observe(document,{attributes:true,subtree:true,childList:true,characterData:true,attributeFilter:['data-aligned']});
}

function readPage(){
  const trace=window.kjvProfile;
  const resources=performance.getEntriesByType('resource').filter(entry=>new URL(entry.name).pathname.includes('/word-study/'));
  const round=value=>Math.round(value*100)/100;
  const relative=value=>value===undefined?null:round(value-trace.selection);
  return {native:relative(trace.native),gold:relative(trace.gold),definition:relative(trace.definition),
    tools:Object.fromEntries(Object.entries(trace.tools).map(([name,entries])=>[name,entries.map(([start,end])=>[relative(start),relative(end)])])),
    resources:resources.map(entry=>({path:new URL(entry.name).pathname,begin:relative(entry.startTime),
      response:relative(entry.responseStart),end:relative(entry.responseEnd),bytes:entry.decodedBodySize,
      encoded:entry.encodedBodySize,transferred:entry.transferSize,serviceWorker:entry.workerStart>0}))};
}

function traceSummary(all){
  const marks=all.filter(event=>event.name==='god4-kjv-selection'||event.name==='god4-kjv-gold');
  const selection=marks.find(event=>event.name==='god4-kjv-selection');
  const completion=marks.find(event=>event.name==='god4-kjv-gold');
  if(!selection||!completion)return null;
  const frame=all.filter(e=>e.ts>=selection.ts&&e.ts<=completion.ts&&e.pid===selection.pid&&e.tid===selection.tid&&e.ph==='X');
  const alignment=event=>/\/js\/word-study\/alignment\.js(?:$|\?)/.test(event.args?.data?.url||event.args?.fileName||event.args?.data?.fileName||'');
  const totals={};
  for(const event of frame.filter(event=>alignment(event)||/V8\.Compile|ParseScript|RunTask/.test(event.name))){
    const group=(alignment(event)?'alignment:':'renderer:')+event.name;
    totals[group]=Math.round(((totals[group]||0)+(event.dur||0)/1000)*100)/100;
  }
  return totals;
}

async function sample(browser,server,profile,old){
  const context=await browser.newContext({viewport:{width:320,height:844},hasTouch:true,
    serviceWorkers:profile.retained?'allow':'block',reducedMotion:'reduce'});
  try{
    const page=await context.newPage();
    await page.addInitScript(recordPage);
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const navigate=()=>page.evaluate(async ([book,chapter,verse])=>await initializeBibleExperience()&&
      await navigateReaderToPassage(book,chapter,verse),[profile.book,profile.chapter,profile.verse]);
    if(profile.retained){
      await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
      if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      assert.ok(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok));
    }
    assert.ok(await navigate());
    const target=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${profile.book}"][data-verse-number="${profile.verse}"] [data-word-study-term="${profile.word}"]`).first();
    await target.waitFor();
    const gold=page.locator(languagePanel+' [data-aligned=true]'+(profile.owner?`[aria-label$="${profile.owner}"]`:'')).first();
    const cdp=await context.newCDPSession(page),events=[];
    if(profile.throttle){
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:120,downloadThroughput:800000,uploadThroughput:400000});
    }
    cdp.on('Tracing.dataCollected',event=>events.push(...event.value));
    await cdp.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,v8,disabled-by-default-v8.compile',transferMode:'ReportEvents'});
    const eager=await page.evaluate(()=>performance.getEntriesByType('resource').filter(entry=>new URL(entry.name).pathname.includes('/alignment/')).length);
    assert.equal(eager,0);
    async function select(){
      await target.press('Enter');
      try{
        await gold.waitFor({timeout:5000});
        if(profile.semantic&&!old)await page.waitForFunction(()=>window.kjvProfile.definition!==undefined,null,{timeout:5000});
      }catch(error){
        error.measurement=await page.evaluate(()=>{
          const text=id=>document.getElementById(id)?.textContent;
          return {reference:text('wordStudyReference'),source:text('wordStudySource'),status:text('wordStudyAlignmentStatus'),
            native:[...document.querySelectorAll('#wordStudyOriginalTokens button')].length,
            gold:[...document.querySelectorAll('#wordStudyOriginalTokens [data-aligned=true]')].map(node=>node.getAttribute('aria-label')),
            lastResources:performance.getEntriesByType('resource').filter(row=>row.name.includes('/word-study/')).slice(-8)
              .map(row=>[new URL(row.name).pathname,Math.round(row.responseEnd-window.kjvProfile.selection)])};
        });
        throw error;
      }
      return page.evaluate(readPage);
    }
    const cold=await select();
    const complete=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
    await cdp.send('Tracing.end');
    await complete;
    const result={cold,trace:traceSummary(events),eager};
    if(profile.retained){
      const reset=async()=>{
        await page.locator('#wordStudyClose').click();
        await page.evaluate(()=>{window.kjvProfile={tools:{}};performance.clearResourceTimings();});
      };
      await reset();
      result.warm=await select();
      await reset();
      await context.setOffline(true);
      await page.reload();
      assert.ok(await navigate());
      result.offline=await select();
    }
    return result;
  }finally{await context.close();}
}

async function run(output,rounds){
  const servers=await Promise.all([listen(true),listen(false)]);
  const browser=await chromium.launch({executablePath:process.env.GOD4_CHROMIUM||undefined,headless:true});
  try{
    const rows=[], failures=[];
    for(const profile of profiles)for(let repeat=0;repeat<rounds;repeat++)for(let order=0;order<2;order++){
      const build=(repeat+order)%2;
      const identity={profile:profile.name,repeat,build:build===0?'shell103':'shell104'};
      try{
        const measurement=await sample(browser,servers[build],profile,build===0);
        rows.push({...identity,...measurement});
        console.log(JSON.stringify([...Object.values(identity),measurement.cold.gold,measurement.cold.definition]));
      }catch(error){
        const failure={...identity,error:error.message,measurement:error.measurement};
        failures.push(failure);
        console.error(JSON.stringify(failure));
      }
    }
    fs.writeFileSync(output,JSON.stringify({baseline,rounds,profiles,conditions:{viewport:[320,844],constrainedMs:120,
      bytesPerSecond:800000,assertionMs:5000,interleaved:true},rows,failures})+'\n');
    if(failures.length)process.exitCode=1;
  }finally{
    await browser.close();
    await Promise.all(servers.map(server=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();})));
  }
}

run(process.argv[2],Number(process.argv[3]||8)).catch(error=>{console.error(error);process.exitCode=1;});
