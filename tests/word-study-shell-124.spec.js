'use strict';

const {test,expect}=require('@playwright/test'),fs=require('fs'),crypto=require('crypto');
const indexPath='/data/word-study/chapter-packages/v2/web/index.json',index=JSON.parse(fs.readFileSync('.'+indexPath)),entry=index.packages['web:philemon:1'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function ready(page){await page.goto('/?study-packages=124');await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();}
async function navigate(page,verse=10,book='philemon',edition='web',chapter=1){await page.evaluate(async c=>{await initializeBibleExperience();await changeTranslation(c.edition);await navigateReaderToPassage(c.book,c.chapter,c.verse);},{edition,book,chapter,verse});}
async function select(page,verse,term,expected=1){const w=page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').first();await w.press('Enter');await expect(page.locator('#wordStudyPanel')).toBeVisible();await expect(gold(page)).toHaveCount(expected);return w;}
const gold=page=>page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
async function resolve(page,verse=10){return page.evaluate(async verse=>{const row=document.querySelector('#readerContent [data-verse-number="'+verse+'"]'),c={translationId:'web',bookId:'philemon',chapter:1,verse,verseText:row.dataset.verseText,alignmentTextVerified:true},n=await OriginalLanguageWordStudyProvider.lookupVerse(c),r=await WordStudyAlignment.resolveVerse(c,n);return {status:r.packageStatus,format:r.packageFormat,recovery:r.packageRecovery,build:r.packageBuild};},verse);}
test('new WEB Philemon ownership, reverse gold and focus survive a warmed offline reload',async({page,context})=>{
 await ready(page);await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('web')).ok)throw Error('Retention');});await navigate(page);const w=await select(page,10,'onesimus');await expect(gold(page)).toHaveCount(1);await gold(page).press('Enter');await expect(page.locator('#readerContent [data-aligned="true"]')).toHaveCount(1);await page.keyboard.press('Escape');await expect(w).toBeFocused();
 expect((await resolve(page)).format).toBe(2);await context.setOffline(true);try{await page.reload();await navigate(page);await select(page,10,'onesimus');await expect(gold(page)).toHaveCount(1);expect((await resolve(page)).format).toBe(2);}finally{await context.setOffline(false);}
});
test('interpretive joy has explanation without invented gold; repeated slaves use distinct records',async({page})=>{
 await ready(page);await navigate(page,7);await select(page,7,'joy',0);await expect(gold(page)).toHaveCount(0);await expect(page.locator('#wordStudyPanel')).toContainText('charin');await page.keyboard.press('Escape');await navigate(page,16);const words=page.locator('#readerContent [data-verse-number="16"] [data-word-study-term="slave"]');for(const[n,position]of [[0,'2'],[1,'5']]){await words.nth(n).press('Enter');await expect(gold(page)).toHaveCount(1);expect(await gold(page).getAttribute('data-original-language-token-index')).toBe(position);await page.keyboard.press('Escape');}
});
test('Philemon adjacent source address survives packaging and edition isolation',async({page})=>{
 await ready(page);await navigate(page,12);await select(page,12,'sending');await expect(gold(page)).toHaveCount(1);expect(await page.evaluate(()=>{const r=WordStudyAlignment;return !!r.decodeCompactPackage;})).toBe(true);
 const source=await page.evaluate(async()=>{const row=document.querySelector('#readerContent [data-verse-number="12"]'),c={translationId:'web',bookId:'philemon',chapter:1,verse:12,verseText:row.dataset.verseText,alignmentTextVerified:true},n=await OriginalLanguageWordStudyProvider.lookupVerse(c),r=await WordStudyAlignment.resolveVerse(c,n);return r.records.slice(n.records.length).map(x=>[x.verse,x.sourceTokenIndex,x.adjacentReference]);});expect(source).toEqual([[11,10,'Philemon 1:11'],[11,11,'Philemon 1:11']]);
 await page.keyboard.press('Escape');await navigate(page,1,'tobit','dra');await select(page,1,'tobias',0);await expect(gold(page)).toHaveCount(0);
});
test('edition-specific indexes, exact package parity and 445 WEB explanations in the actual browser',async({page})=>{
 const requests=[];page.on('request',r=>{if(r.url().includes('/chapter-packages/v2/'))requests.push(new URL(r.url()).pathname);});await ready(page);await navigate(page);await select(page,10,'onesimus');
 const result=await page.evaluate(async()=>{let words=0,unresolved=0,differences=0;for(let verse=1;verse<=25;verse++){const row=document.querySelector('#readerContent [data-verse-number="'+verse+'"]'),c={translationId:'web',bookId:'philemon',chapter:1,verse,verseText:row.dataset.verseText,alignmentTextVerified:true},n=await OriginalLanguageWordStudyProvider.lookupVerse(c),a=await WordStudyAlignment.resolveVerse(c,n),b=await WordStudyAlignment.resolveVerse(c,n,{legacy:true});if(JSON.stringify(a.alignment)!==JSON.stringify(b.alignment))differences++;for(const w of a.packageExplanations?Object.values(a.packageExplanations):[]){words++;if(w.classification==='unresolved')unresolved++;}}return {words,unresolved,differences};});expect(result).toEqual({words:445,unresolved:0,differences:0});expect(requests.some(p=>p.endsWith('/kjv/index.json'))).toBe(false);expect(requests.some(p=>p.endsWith('/v2/index.json'))).toBe(false);
});
test('corrupt package fails closed and cannot overwrite a committed offline copy',async({page,context})=>{
 await ready(page);await page.evaluate(async()=>{await BibleTranslationLoader.retain('web');});await navigate(page);await select(page,10,'onesimus');await page.route('**'+entry.path,r=>r.fulfill({status:200,contentType:'application/json',body:'{}'}));await page.reload();await navigate(page);await select(page,10,'onesimus',0);expect((await resolve(page)).status).toBe('unavailable');await expect(gold(page)).toHaveCount(0);await page.unroute('**'+entry.path);await context.setOffline(true);try{await page.reload();await navigate(page);await select(page,10,'onesimus');await expect(gold(page)).toHaveCount(1);}finally{await context.setOffline(false);}
});
function nextGeneration(){const d=JSON.parse(fs.readFileSync('.'+entry.path));d.payload.build='c'.repeat(64);const body=JSON.stringify(d)+'\n',digest=sha(body),path=entry.path.replace(/[a-f0-9]{16}\.json$/,digest.slice(0,16)+'.json'),next={...index,build:d.payload.build,packages:{'web:philemon:1':{path,sha256:digest,bytes:Buffer.byteLength(body)}}};return {body,path,next};}
async function generationRoutes(page,g){await page.route('**'+indexPath,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(g.next)}));await page.route('**'+g.path,r=>r.fulfill({status:200,contentType:'application/json',body:g.body}));}
test('compatible previous-generation rollback works with package-only cached data and no network',async({page,context})=>{
 await ready(page);await page.evaluate(async()=>{await BibleTranslationLoader.retain('web');});await navigate(page);await select(page,10,'onesimus');const g=nextGeneration();await generationRoutes(page,g);await page.reload();await navigate(page);await select(page,10,'onesimus');expect((await resolve(page)).build).toBe(g.next.build);
 await page.unrouteAll();await context.setOffline(true);try{await page.goto('/?study-packages=124&study-recovery=previous');await navigate(page);await select(page,10,'onesimus');const r=await resolve(page);expect(r.build).toBe(index.build);expect(r.recovery).toBe('explicit-previous-v2');await expect(gold(page)).toHaveCount(1);}finally{await context.setOffline(false);}
});
test('unavailable new generation recovers the previous committed package; malformed index does not',async({page})=>{
 await ready(page);await navigate(page);await select(page,10,'onesimus');const g=nextGeneration();await page.route('**'+indexPath,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(g.next)}));await page.route('**'+g.path,r=>r.abort());await page.reload();await navigate(page);await select(page,10,'onesimus');expect((await resolve(page)).recovery).toBe('previous-committed-v2');await expect(gold(page)).toHaveCount(1);
 await page.unrouteAll();await page.route('**'+indexPath,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({...index,edition:'kjv'})}));await page.reload();await navigate(page);await select(page,10,'onesimus',0);expect((await resolve(page)).status).toBe('unavailable');await expect(gold(page)).toHaveCount(0);
});
test('interrupted pointer write retains the previous generation and stored passages',async({page})=>{
 await ready(page);await navigate(page);await select(page,10,'onesimus');const g=nextGeneration();await generationRoutes(page,g);await page.reload();await page.evaluate(()=>{const put=Cache.prototype.put;Cache.prototype.put=function(key,response){if(String(key).endsWith('/v2/web/index.json'))return Promise.reject(new DOMException('Simulated interrupted index commit','QuotaExceededError'));return put.call(this,key,response);};});await navigate(page);await select(page,10,'onesimus');expect((await resolve(page)).build).toBe(g.next.build);const stored=await page.evaluate(async path=>(await(await caches.open('god4-word-study-packages-v2')).match(path)).json().then(x=>x.build),indexPath);expect(stored).toBe(index.build);
});
test('an older tab cannot replace a newer committed edition pointer',async({page,context})=>{
 await ready(page);await navigate(page);await select(page,10,'onesimus');const newer=await context.newPage(),g=nextGeneration();await generationRoutes(newer,g);await newer.goto('/?study-packages=124');await navigate(newer);await select(newer,10,'onesimus');expect((await resolve(newer)).build).toBe(g.next.build);await resolve(page);const stored=await page.evaluate(async path=>(await(await caches.open('god4-word-study-packages-v2')).match(path)).json().then(x=>x.build),indexPath);expect(stored).toBe(g.next.build);
});
test('quota-limited admission preserves previous data and never fabricates gold offline',async({page})=>{
 await ready(page);await navigate(page);await select(page,10,'onesimus');const before=await page.evaluate(async()=>{const c=await caches.open('god4-word-study-packages-v2');for(let i=0;i<32;i++)await c.put('/__shell124-quota/'+i,new Response('x'));return (await c.keys()).length;});expect(before).toBeGreaterThanOrEqual(32);const g=nextGeneration();await generationRoutes(page,g);await page.reload();await navigate(page);await select(page,10,'onesimus');expect((await resolve(page)).format).toBe(2);const stored=await page.evaluate(async path=>(await(await caches.open('god4-word-study-packages-v2')).match(path)).json().then(x=>x.build),indexPath);expect(stored).toBe(index.build);
});


test('default legacy mode retains new Philemon offline and preserves accessible dialog focus',async({page,context})=>{
 await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();await page.evaluate(async()=>{await BibleTranslationLoader.retain('web');});await navigate(page);const w=await select(page,10,'onesimus');await expect(page.locator('#wordStudyPanel')).toHaveAttribute('aria-labelledby','wordStudyHeading');await expect(page.locator('#wordStudyHeading')).toBeFocused();await expect(gold(page)).toHaveCount(1);await page.keyboard.press('Escape');await expect(w).toBeFocused();
 await context.setOffline(true);try{await page.reload();await navigate(page);await select(page,10,'onesimus');await expect(gold(page)).toHaveCount(1);}finally{await context.setOffline(false);}
});
test('changing an adjacent source witness rejects package boundary ownership',async({browser})=>{
 const context=await browser.newContext({serviceWorkers:'block',baseURL:test.info().project.use.baseURL}),page=await context.newPage();let mutations=0;
 try{await page.route('**/data/word-study/original-language/philemon/1.json',async r=>{const response=await r.fetch(),data=await response.json();data.verses[10][10][0]+='x';mutations++;await r.fulfill({response,json:data});});
 await page.goto('/?study-packages=124');await navigate(page,12);await select(page,12,'sending',0);await page.waitForFunction(()=>!!window.WordStudyAlignment);expect((await resolve(page,12)).status).toBe('unavailable');expect(mutations).toBeGreaterThan(0);
 }finally{await context.close();}
});

test('missing cross-tab locking keeps online study functional without unsafe cache admission',async({page})=>{
 await ready(page);await page.evaluate(()=>Object.defineProperty(navigator,'locks',{value:undefined,configurable:true}));await navigate(page);await select(page,10,'onesimus');expect((await resolve(page)).format).toBe(2);const count=await page.evaluate(async()=> (await (await caches.open('god4-word-study-packages-v2')).keys()).length);expect(count).toBe(0);
});

test('warm package reads do not rewrite an already coherent persistent pair',async({page})=>{
 await ready(page);await navigate(page);await select(page,10,'onesimus');await page.evaluate(()=>{window.shell124CacheWrites=0;const put=Cache.prototype.put;Cache.prototype.put=function(...args){window.shell124CacheWrites++;return put.apply(this,args);};});for(let i=0;i<3;i++)expect((await resolve(page)).format).toBe(2);expect(await page.evaluate(()=>window.shell124CacheWrites)).toBe(0);
});

test('warm decoded chapters isolate simultaneous valid and mismatched witnesses',async({page})=>{
 await ready(page);await navigate(page);await select(page,10,'onesimus');const outcomes=await page.evaluate(async()=>{const row=document.querySelector('#readerContent [data-verse-number="10"]'),c={translationId:'web',bookId:'philemon',chapter:1,verse:10,verseText:row.dataset.verseText,alignmentTextVerified:true},n=await OriginalLanguageWordStudyProvider.lookupVerse(c),bad=structuredClone(n);bad.records[0].lemma+=' wrong witness';return Promise.all([n,bad,n].map(async input=>(await WordStudyAlignment.resolveVerse(c,input)).packageStatus));});expect(outcomes).toEqual(['verified','unavailable','verified']);
});
