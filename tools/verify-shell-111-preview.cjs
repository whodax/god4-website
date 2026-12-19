'use strict';
// Read-only browser and response-body verification of the immutable Shell 111
// preview. Invalid API input is checked without requesting audio synthesis.
const fs=require('node:fs');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const origin='https://2f0c31d0.god4-us.pages.dev';
const report={preview:origin,runtime:'40b804cab3983efafd4eb4e9dd65ae62dbc55ca4',verifiedAt:new Date().toISOString(),startup:[],interaction:[],checks:[],limitations:'Single-machine Chromium lab measurements; not physical Android or field Core Web Vitals.'};
const digest=body=>crypto.createHash('sha256').update(body).digest('hex');
async function main(){
 const manifest=JSON.parse(fs.readFileSync('.shell-111/runtime-manifest.json','utf8'));
 assert.equal(manifest.revision,report.runtime,'Use the saved manifest for the verified immutable runtime');
 report.manifestSha256=digest(fs.readFileSync('.shell-111/runtime-manifest.json'));
 report.assetCount=manifest.assetCount;report.freeHeadroom=20000-manifest.assetCount;
 for(const pathname of ['/','/sw.js','/robots.txt','/sitemap.xml','/data/word-study/SOURCES.md','/tests/shell-111-hardening.unit.js','/workers/tts-rate-limit/worker.js','/docs/shell-111-engineering.md','/functions/api/tts.js','/package.json','/wrangler.toml','/api/tts']){
  const response=await fetch(origin+pathname,{signal:AbortSignal.timeout(30000)}),body=Buffer.from(await response.arrayBuffer());
  const expected=pathname==='/api/tts'?405:manifest.sha256[pathname==='/'?'index.html':pathname.slice(1)]?200:404;
  assert.equal(response.status,expected,pathname);
  if(expected===200)assert.equal(digest(body),manifest.sha256[pathname==='/'?'index.html':pathname.slice(1)],pathname);
  if(expected===404)assert.equal(digest(body),manifest.sha256['404.html'],pathname+' custom 404 body');
  if(expected===405)assert.match(response.headers.get('content-type'),/json/);
  report.checks.push({path:pathname,status:response.status,bytes:body.length,sha256:digest(body),verified:true});
  if(pathname==='/')report.noindex=response.headers.get('x-robots-tag');
 }
 assert.match(report.noindex,/noindex/);
 const invalid=await fetch(origin+'/api/tts',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(30000)});
 assert.equal(invalid.status,400);assert.match(invalid.headers.get('content-type'),/json/);
 report.invalidApiPost={status:invalid.status,body:await invalid.json(),synthesisRequested:false};
 const browser=await chromium.launch();
 try{
  for(let repeat=0;repeat<3;repeat++){
   const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
   const page=await context.newPage(),alignment=[];
   page.on('request',request=>{if(request.url().includes('/alignment/'))alignment.push(new URL(request.url()).pathname)});
   await page.goto(origin,{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(row=>row.initiatorType==='script').length===22);
   const scripts=await page.evaluate(()=>performance.getEntriesByType('resource').filter(row=>row.initiatorType==='script').map(row=>({path:new URL(row.name).pathname,decoded:row.decodedBodySize,encoded:row.encodedBodySize,transfer:row.transferSize})));
   const result={scripts,decoded:scripts.reduce((n,row)=>n+row.decoded,0),encoded:scripts.reduce((n,row)=>n+row.encoded,0),transfer:scripts.reduce((n,row)=>n+row.transfer,0),alignmentRequests:alignment.length};
   assert.equal(result.decoded,290674);assert.ok(result.decoded<=290914);assert.equal(alignment.length,0);report.startup.push(result);
   await context.close();
  }
  const context=await browser.newContext({viewport:{width:320,height:844},hasTouch:true,reducedMotion:'reduce'});
  await context.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
  const workerRequests=[];context.on('request',request=>{if(request.serviceWorker())workerRequests.push(new URL(request.url()).pathname)});
  const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin,{waitUntil:'domcontentloaded',timeout:60000});
  await page.keyboard.press('Tab');const skip=page.getByRole('link',{name:'Skip to content'});
  await expect(skip).toBeFocused();await expect(skip).toBeInViewport();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();report.skipNavigation=true;
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.evaluate(()=>initializeBibleExperience()),true);
  assert.equal(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok),true);
  const samples=[{chapter:2,verse:4,word:'king',position:4,language:'Aramaic',reverse:['O','king']},{chapter:5,verse:8,word:'interpretation',position:12,language:'Aramaic',reverse:['the','interpretation','thereof']},{chapter:11,verse:10,word:'sons',position:14,language:'Hebrew',reverse:['But','his','sons']}];
  async function select(sample){
   assert.equal(await page.evaluate(({chapter,verse})=>navigateReaderToPassage('daniel',chapter,verse),sample),true);
   const row=page.locator('#readerContent [data-book-id="daniel"][data-chapter="'+sample.chapter+'"][data-verse-number="'+sample.verse+'"]');
   const word=row.locator('[data-word-study-term="'+sample.word+'"]').last();await expect(word).toBeVisible();
   const start=performance.now();await word.press('Enter');const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
   await expect(gold).toHaveCount(1);await expect(gold).toHaveAttribute('data-original-language-token-index',String(sample.position));await expect(gold).toHaveAttribute('aria-label',new RegExp(sample.language));
   const result={reference:'Daniel '+sample.chapter+':'+sample.verse,word:sample.word,milliseconds:performance.now()-start,gold:await gold.allTextContents(),definition:await page.locator('#wordStudyDefinition').innerText()};
   await gold.press('Enter');await expect(row.locator('[data-aligned="true"]')).toHaveText(sample.reverse);
   await page.locator('#wordStudyClose').press('Enter');await expect(word).toBeFocused();result.reverseHighlightAndFocus=true;return result;
  }
  for(const sample of samples)report.interaction.push(await select(sample));
  await expect.poll(()=>page.evaluate(async()=>!!(await caches.match('/data/word-study/alignment/kjv-reviewed/daniel/11.json')))).toBe(true);
  await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});assert.equal(await page.evaluate(()=>initializeBibleExperience()),true);
  report.offline=await select(samples[2]);await context.setOffline(false);
  await select(samples[2]);await page.locator('#readerContent [data-verse-number="10"] [data-word-study-term="sons"]').press('Enter');
  const source=page.getByRole('link',{name:/sources.*licen/i});await expect(source).toBeVisible();
  report.attribution={url:await source.getAttribute('href'),visible:true};assert.match(report.attribution.url,/data\/word-study\/SOURCES\.md/);
  assert.equal(errors.length,0);report.pageErrors=errors;
  report.coldInstallation={workerRequestCount:workerRequests.length,includesPrecachedAlignment:workerRequests.includes('/js/word-study/alignment.js')};
  await context.close();
  const fallback=await browser.newContext({serviceWorkers:'block'}),fallbackPage=await fallback.newPage();
  await fallbackPage.route('https://fonts.googleapis.com/**',route=>route.abort());await fallbackPage.route('https://fonts.gstatic.com/**',route=>route.abort());
  await fallbackPage.goto(origin,{waitUntil:'domcontentloaded',timeout:60000});await expect(fallbackPage.locator('h1')).toBeVisible();assert.equal(await fallbackPage.evaluate(()=>initializeBibleExperience()),true);report.fontFailureReadable=true;await fallback.close();
 }finally{await browser.close()}
 report.passed=true;
}
main().catch(error=>{report.passed=false;report.error=error.message;process.exitCode=1}).finally(()=>{fs.writeFileSync('docs/shell-111-closeout-preview.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:report.passed,error:report.error,startup:report.startup.map(row=>({decoded:row.decoded,encoded:row.encoded,transfer:row.transfer})),interaction:report.interaction,offline:report.offline,checks:report.checks.length}));});
