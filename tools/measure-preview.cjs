'use strict';
const fs=require('fs');
const {chromium}=require('playwright');
const [origin,output]=process.argv.slice(2);
if(!/^https:\/\/[a-f0-9]{8}\.god4-us\.pages\.dev$/.test(origin)||!output)throw Error('Expected immutable preview and output');
async function main(){
 const browser=await chromium.launch({headless:true});
 const report={preview:origin,startup:[],interaction:[],coldInstallation:{},limitations:'Single-machine Chromium lab measurements; not physical Android or field Core Web Vitals.'};
 try{
  for(let i=0;i<3;i++){
   const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:300}}),page=await context.newPage();
   await page.goto(origin);
   const measured=await page.evaluate(()=>{
    const resources=performance.getEntriesByType('resource');
    const scripts=resources.filter(row=>row.initiatorType==='script').map(row=>({path:new URL(row.name).pathname,decoded:row.decodedBodySize,encoded:row.encodedBodySize,transfer:row.transferSize}));
    return {scripts,decoded:scripts.reduce((n,row)=>n+row.decoded,0),encoded:scripts.reduce((n,row)=>n+row.encoded,0),transfer:scripts.reduce((n,row)=>n+row.transfer,0),alignmentRequests:resources.filter(row=>row.name.includes('/alignment/')).length,paint:performance.getEntriesByType('paint').map(row=>({name:row.name,start:row.startTime}))};
   });
   if(measured.decoded>290914||measured.decoded===0||measured.alignmentRequests)throw Error('Startup budget or lazy-loading regression');
   report.startup.push(measured);await context.close();
  }
  const context=await browser.newContext({viewport:{width:320,height:844},hasTouch:true,reducedMotion:'reduce'}),page=await context.newPage();
  const requests=[];context.on('request',request=>{if(request.url().startsWith(origin))requests.push({path:new URL(request.url()).pathname,worker:!!request.serviceWorker?.()});});
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
  await page.goto(origin);await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  report.coldInstallation={requests:requests.length,workerRequests:requests.filter(row=>row.worker).length,paths:requests.slice(),includesPrecachedAlignment:requests.some(row=>row.worker&&row.path==='/js/word-study/alignment.js')};
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  const skip=page.getByRole('link',{name:'Skip to content'});await skip.focus();await page.keyboard.press('Enter');
  if(!await page.locator('main').evaluate(element=>document.activeElement===element))throw Error('Skip link focus failed');
  if(!await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok))throw Error('KJV retention failed');
  for(const [chapter,verse,word]of [[2,4,'syriack'],[5,8,'interpretation'],[11,10,'sons']]){
   await page.evaluate(async args=>{await initializeBibleExperience();await navigateReaderToPassage('daniel',...args);},[chapter,verse]);
   const target=page.locator(`#readerContent [data-book-id="daniel"][data-chapter="${chapter}"][data-verse-number="${verse}"] [data-word-study-term="${word}"]`).first();
   const started=Date.now();await target.press('Enter');await page.locator('#wordStudyOriginalTokens [data-aligned="true"]').first().waitFor();
   report.interaction.push({reference:'Daniel '+chapter+':'+verse,word,milliseconds:Date.now()-started,definition:await page.locator('#wordStudyDefinition').textContent(),gold:await page.locator('#wordStudyOriginalTokens [data-aligned="true"]').allTextContents()});
   await page.locator('#wordStudyClose').press('Enter');
   if(!await target.evaluate(element=>document.activeElement===element))throw Error('Close focus return failed');
  }
  const source=await page.request.get(origin+'/data/word-study/SOURCES.md');if(!source.ok()||!(await source.text()).includes('CC BY-SA'))throw Error('Attribution missing');
  await context.setOffline(true);await page.reload();
  await page.evaluate(async()=>{await initializeBibleExperience();await navigateReaderToPassage('daniel',11,10);});
  const target=page.locator('#readerContent [data-verse-number="10"] [data-word-study-term="sons"]').first();await target.press('Enter');
  await page.locator('#wordStudyOriginalTokens [data-aligned="true"]').first().waitFor();
  report.offline={reference:'Daniel 11:10',gold:await page.locator('#wordStudyOriginalTokens [data-aligned="true"]').allTextContents()};
  await context.close();
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({startup:report.startup.map(({decoded,encoded,transfer})=>({decoded,encoded,transfer})),interactions:report.interaction,offline:report.offline,coldWorkerRequests:report.coldInstallation.workerRequests}));
 }finally{await browser.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
