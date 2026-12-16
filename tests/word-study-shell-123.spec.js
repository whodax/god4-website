'use strict';
const {test,expect}=require('@playwright/test'),fs=require('fs'),path=require('path'),profile=require('../tools/word-study-chapter-pilot.json');
const index=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/word-study/chapter-packages/v1/index.json')));
async function open(page,edition,book,chapter,verse,term,mode=true){
 await page.goto(mode?'/?study-packages=123':'/');
 await page.evaluate(async c=>{await initializeBibleExperience();await changeTranslation(c.edition);await navigateReaderToPassage(c.book,c.chapter,c.verse);},{edition,book,chapter,verse});
 const word=page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').first();await word.press('Enter');return word;
}
const gold=page=>page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
test.describe('pending package lifecycle',()=>{
 test.use({serviceWorkers:'block'});
 test('a failed evicted pending package cannot discard a newer successful request for the same chapter',async({page})=>{
  const selected=profile.selection.filter(s=>s.edition==='web').slice(0,5),contexts=selected.map(s=>{const e=index.packages[[s.edition,s.bookId,s.chapter].join(':')],p=JSON.parse(fs.readFileSync(path.join(__dirname,'..',e.path)));return {translationId:s.edition,bookId:s.bookId,chapter:s.chapter,verse:1,verseText:p.verses[1].text,alignmentTextVerified:true};}),first=index.packages['web:ruth:1'].path;let requests=0,release;
  await page.route('**'+first,async r=>{requests++;if(requests===1){await new Promise(resolve=>release=resolve);await r.abort();}else await r.continue();});
  await page.goto('/?study-packages=123');await page.evaluate(()=>WordStudyLoader.ensure());await page.addScriptTag({url:'/js/word-study/alignment.js'});
  const waiting=page.waitForRequest(r=>new URL(r.url()).pathname===first);await page.evaluate(c=>{window.shell123Resolve=async c=>WordStudyAlignment.resolveVerse(c,await OriginalLanguageWordStudyProvider.lookupVerse(c));window.shell123First=window.shell123Resolve(c);},contexts[0]);await waiting;
  try{await page.evaluate(cs=>Promise.all(cs.map(c=>window.shell123Resolve(c))),contexts.slice(1));expect(await page.evaluate(c=>window.shell123Resolve(c).then(r=>r.packageStatus),contexts[0])).toBe('verified');release();await page.evaluate(()=>window.shell123First);expect(await page.evaluate(c=>window.shell123Resolve(c).then(r=>r.packageStatus),contexts[0])).toBe('verified');expect(requests).toBe(2);}finally{release?.();}
 });
});
test('isolated package representation works with legacy correspondence JSON unavailable',async({page})=>{
 const blocked=[];await page.route('**/data/word-study/alignment/**',r=>{blocked.push(r.request().url());return r.abort();});
 await open(page,'web','numbers',21,20,'moab');await expect(gold(page)).toHaveCount(1);await page.keyboard.press('Escape');await page.evaluate(async()=>{await changeTranslation('kjv');await navigateReaderToPassage('jeremiah',10,11);});await page.locator('#readerContent [data-verse-number="11"] [data-word-study-term="heavens"]').first().press('Enter');await expect(gold(page)).toHaveCount(1);expect(blocked).toEqual([]);
});
test('retained Reader text does not fabricate gold for a never-warmed offline package',async({page,context})=>{
 await page.goto('/?study-packages=123');await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('web')).ok)throw Error('Retention failed');});
 await context.setOffline(true);try{await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('web');await navigateReaderToPassage('philemon',1,1)});await page.locator('#readerContent [data-verse-number="1"] [data-word-study-term]').first().press('Enter');await page.waitForFunction(()=>!!window.WordStudyAlignment);await expect(page.locator('#wordStudyPanel')).toBeVisible();await expect(gold(page)).toHaveCount(0);await expect(page.locator('#wordStudyOriginalLanguage')).toBeHidden();}finally{await context.setOffline(false);}
});
test('four-entry package memory LRU promotes warm hits and reloads an evicted chapter',async({page})=>{
 const requests=[];page.on('request',r=>{if(/\/chapter-packages\/v1\/web\/.*\.json$/.test(new URL(r.url()).pathname))requests.push(new URL(r.url()).pathname)});
 await page.goto('/?study-packages=123');await page.evaluate(()=>WordStudyLoader.ensure());await page.addScriptTag({url:'/js/word-study/alignment.js'});
 await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('web');async function resolve(book,chapter){await navigateReaderToPassage(book,chapter,1);const row=document.querySelector('#readerContent [data-verse-number="1"]'),c={translationId:'web',bookId:book,chapter,verse:1,verseText:row.dataset.verseText,alignmentTextVerified:true},p=await OriginalLanguageWordStudyProvider.lookupVerse(c),r=await WordStudyAlignment.resolveVerse(c,p);if(r.packageStatus!=='verified')throw Error('Package unavailable');}await resolve('ruth',1);await resolve('ruth',1);for(const c of [2,3,4])await resolve('ruth',c);await resolve('philemon',1);await resolve('ruth',1);});
 expect(requests.filter(p=>p.includes('/ruth/1-'))).toHaveLength(2);
});
test('a delayed package cannot overwrite a later edition and canon selection',async({page})=>{
 const entry=index.packages['web:numbers:21'];let release,done;const finished=new Promise(r=>done=r);
 await page.route('**'+entry.path,async route=>{await new Promise(r=>release=r);await route.continue();done();});
 const waiting=page.waitForRequest(r=>new URL(r.url()).pathname===entry.path);await open(page,'web','numbers',21,20,'moab');await waiting;
 try{await page.evaluate(async()=>{await changeTranslation('dra');await navigateReaderToPassage('tobit',1,1)});await page.locator('#readerContent [data-verse-number="1"] [data-word-study-term]').first().press('Enter');release();await finished;await page.evaluate(()=>new Promise(requestAnimationFrame));await expect(page.locator('#wordStudyReference')).toContainText('Tobit');await expect(gold(page)).toHaveCount(0);}finally{release?.();}
});
test('all 335 browser verse results and materialized meanings exactly match the live legacy resolver',async({page})=>{
 test.setTimeout(120000);await page.goto('/?study-packages=123');await page.evaluate(()=>WordStudyLoader.ensure());await page.addScriptTag({url:'/js/word-study/alignment.js'});
 const result=await page.evaluate(async selections=>{
  const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,canonical(x[k])])):x,same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));let verses=0,meanings=0;
  for(const s of selections){
   await initializeBibleExperience();await changeTranslation(s.edition);await navigateReaderToPassage(s.bookId,s.chapter,1);
   const rows=[...document.querySelectorAll('#readerContent .reader-verse')];
   for(const row of rows){
    const verse=Number(row.dataset.verseNumber),text=row.dataset.verseText;if(!verse||!text)continue;
    const context={translationId:s.edition,bookId:s.bookId,chapter:s.chapter,verse,verseText:text,alignmentTextVerified:true},primary=await OriginalLanguageWordStudyProvider.lookupVerse(context),legacy=await WordStudyAlignment.resolveVerse(context,primary,{legacy:true}),packed=await WordStudyAlignment.resolveVerse(context,primary);
    if(packed.packageStatus!=='verified'||!same({records:legacy.records,alignment:legacy.alignment},{records:packed.records,alignment:packed.alignment}))throw Error('Resolution differs '+s.edition+':'+s.bookId+':'+s.chapter+':'+verse);
    WordStudyAlignment.wordSpans(row);
    for(const word of row.querySelectorAll('[data-word-study-term]')){
     const study={...context,displayWord:word.getAttribute('data-word-study-display')||word.textContent,englishStart:Number(word.dataset.wordStudyStart),englishEnd:Number(word.dataset.wordStudyEnd)};
     // Reader coordinates are installed by the canonical Word Study tokenizer.
     if(!Number.isFinite(study.englishStart)||!word.hasAttribute('data-word-study-start'))continue;
     const expected=WordStudyAlignment.contextualDefinition(study,legacy.records,legacy.alignment)||WordStudyAlignment.contextualGrammar(study,legacy.records,legacy.alignment)||WordStudyAlignment.contextualImplicit(study,legacy.records,legacy.alignment)||await WordStudyAlignment.lookupKjvContext(study,legacy.records,legacy.alignment)||null,actual=packed.packageExplanations[study.englishStart+':'+study.englishEnd]?.definition||null;
     if(!same(expected,actual))throw Error('Meaning differs '+s.bookId+':'+verse+' '+study.displayWord);meanings++;
    }
    verses++;
   }
  }return {verses,meanings};
 },profile.selection);
 expect(result.verses).toBe(335);expect(result.meanings).toBeGreaterThan(8000);
});
for(const mode of [false,true])test((mode?'package':'legacy')+' WEB Moab retains exact source, reverse gold and focus',async({page})=>{
 const word=await open(page,'web','numbers',21,20,'moab',mode);await expect(gold(page)).toHaveCount(1);await expect(page.locator('#wordStudyDefinition')).toContainText('territory east of the Dead Sea');await gold(page).press('Enter');await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toContainText(['Moab']);await page.keyboard.press('Escape');await expect(word).toBeFocused();
});
test('package Aramaic repeated words remain distinct with no legacy alignment data requests',async({page})=>{
 const requests=[];page.on('request',r=>{if(r.url().includes('/data/word-study/alignment/'))requests.push(r.url())});await open(page,'kjv','jeremiah',10,11,'heavens');await expect(gold(page)).toHaveAttribute('data-original-language-token-index','5');await page.keyboard.press('Escape');const second=page.locator('#readerContent [data-verse-number="11"] [data-word-study-term="heavens"]').nth(1);await second.press('Enter');await expect(gold(page)).toHaveAttribute('data-original-language-token-index','13');await gold(page).press('Enter');await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('heavens');expect(requests).toEqual([]);
});
test('package traditional reading and interpretation retain their labels without invented gold',async({page})=>{
 await open(page,'kjv','jeremiah',31,38,'come');await expect(gold(page)).toHaveCount(1);await expect(page.locator('#wordStudyAlignmentStatus')).toContainText(/traditional|reading/i);await page.keyboard.press('Escape');await page.evaluate(()=>navigateReaderToPassage('jeremiah',31,1));await page.locator('#readerContent [data-verse-number="1"] [data-word-study-term]').first().press('Enter');await expect(page.locator('#wordStudyDefinition')).not.toBeEmpty();
});
test('package DRA shifted boundary keeps real source address; additional canon has no borrowed witness',async({page})=>{
 await open(page,'dra','numbers',13,1,'the');await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();const r=await page.locator('#wordStudyOriginalTokens button').first().evaluate(e=>e.__originalLanguageRecord);expect([r.chapter,r.verse]).toEqual([12,16]);await page.keyboard.press('Escape');await page.evaluate(()=>navigateReaderToPassage('tobit',1,1));await page.locator('#readerContent [data-verse-number="1"] [data-word-study-term]').first().press('Enter');await expect(page.locator('#wordStudyOriginalLanguage')).toBeHidden();await expect(gold(page)).toHaveCount(0);
});
for(const mode of [false,true])test((mode?'package':'legacy')+' warmed studies survive retained offline reload and feature rollback',async({page,context})=>{
 await page.goto(mode?'/?study-packages=123':'/');await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();await page.evaluate(async()=>{for(const id of ['web','kjv'])if(!(await BibleTranslationLoader.retain(id)).ok)throw Error('Retention failed');});
 await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('web');await navigateReaderToPassage('numbers',21,20);});const word=page.locator('#readerContent [data-verse-number="20"] [data-word-study-term="moab"]');await word.press('Enter');await expect(gold(page)).toHaveCount(1);await page.keyboard.press('Escape');
 await context.setOffline(true);try{await page.reload();await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('web');await navigateReaderToPassage('numbers',21,20)});await word.press('Enter');await expect(gold(page)).toHaveCount(1);await page.keyboard.press('Escape');}finally{await context.setOffline(false);}
 if(mode){await page.goto('/');await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('web');await navigateReaderToPassage('numbers',21,20)});await word.press('Enter');await expect(gold(page)).toHaveCount(1);}
});
test('index/package revision mismatch fails closed while preserving native entries',async({page})=>{
 await page.route('**/chapter-packages/v1/index.json',route=>route.fulfill({json:{...index,build:'stale-index-build'}}));await open(page,'web','numbers',21,20,'moab');await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('unavailable');await expect(gold(page)).toHaveCount(0);
});
test('changed package ownership is rejected by content digest rather than borrowing a second representation',async({page})=>{
 const e=index.packages['web:numbers:21'],body=JSON.parse(fs.readFileSync(path.join(__dirname,'..',e.path)));body.verses[20].alignment.groups[0].original=[0];await page.route('**'+e.path,route=>route.fulfill({json:body}));const requests=[];page.on('request',r=>{if(r.url().includes('/data/word-study/alignment/'))requests.push(r.url())});await open(page,'web','numbers',21,20,'moab');await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('unavailable');await expect(gold(page)).toHaveCount(0);expect(requests).toEqual([]);
});
test('a mismatched edition package cannot supply another translation correspondence',async({page})=>{
 const bad=structuredClone(index);bad.packages['web:numbers:21']=index.packages['kjv:jeremiah:10'];await page.route('**/chapter-packages/v1/index.json',route=>route.fulfill({json:bad}));await open(page,'web','numbers',21,20,'moab');await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('unavailable');await expect(gold(page)).toHaveCount(0);
});
test('narrow keyboard access keeps skip navigation, reverse gold and return focus',async({page})=>{
 await page.setViewportSize({width:320,height:844});await page.goto('/?study-packages=123');await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();const word=await open(page,'web','numbers',21,20,'moab');await expect(gold(page)).toHaveCount(1);await page.keyboard.press('Escape');await expect(word).toBeFocused();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
