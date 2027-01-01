'use strict';
const {test,expect}=require('@playwright/test');

async function navigate(page,book,chapter,verse,edition='dra'){
 await page.evaluate(async p=>{
  await initializeBibleExperience();
  await changeTranslation(p.edition);
  await navigateReaderToPassage(p.book,p.chapter,p.verse);
 },{book,chapter,verse,edition});
}
function token(page,verse,term,index=0){
 return page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').nth(index);
}
async function openWord(page,verse,term,index){
 const word=token(page,verse,term,index);
 await word.press('Enter');
 await expect(page.locator('#wordStudyPanel')).toBeVisible();
 return word;
}
async function checkAncient(page,reverse=true){
 await navigate(page,'2-john',1,1);
 const word=await openWord(page,1,'ancient');
 await expect(page.locator('#wordStudyDefinition')).toContainText('elder who identifies himself');
 await expect(page.locator('#wordStudyHeading')).toBeFocused();
 await expect(page.locator('#wordStudyOriginalIntro')).toContainText('Latin translation witness');
 const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
 await expect(gold).toHaveCount(1);
 await expect(gold).toHaveText('Senior');
 await expect(gold).toHaveAttribute('lang','la');
 await expect(page.locator('#wordStudyOriginalTokens [lang="grc"]').first()).toBeVisible();
 if(reverse){
  await gold.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await expect(page.locator('#readerContent [data-aligned="true"]')).toHaveCount(1);
 }
 await page.keyboard.press('Escape');
 await expect(word).toBeFocused();
}
test('Catholic Latin source is labeled, separately accessible and bidirectional',async({page})=>{
 await page.goto('/');
 await checkAncient(page);
 await navigate(page,'3-john',1,14);
 const word=await openWord(page,14,'name');
 await expect(page.locator('#wordStudyDefinition')).toContainText('greeting the friends individually');
 const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
 await expect(gold).toHaveText('nominatim');
 await gold.press('Enter');await expect(word).toHaveAttribute('data-aligned','true');
 await page.keyboard.press('Escape');await expect(word).toBeFocused();
});
test('implicit articles and interpretive greetings explain the passage without Latin gold',async({page})=>{
 await page.goto('/');
 await navigate(page,'2-john',1,1);
 await openWord(page,1,'the',0);
 await expect(page.locator('#wordStudyPartOfSpeech')).toHaveText('Implicit English wording');
 await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(0);
 await page.keyboard.press('Escape');
 await navigate(page,'2-john',1,10);
 await openWord(page,10,'speed');
 await expect(page.locator('#wordStudyDefinition')).toContainText('render Ave');
 await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(0);
});
test('Catholic chapter stays usable after retaining the translation and reloading offline',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('dra')).ok)throw Error('Retain Catholic Bible');});
 await checkAncient(page);
 await context.setOffline(true);
 try{await page.reload();await checkAncient(page);}finally{await context.setOffline(false);}
});
test('changed Catholic package fails closed while other Reader editions request no Latin data',async({page})=>{
 await page.route('**/chapter-packages/catholic/2-john/*.json',route=>route.fulfill({
  contentType:'application/json',body:JSON.stringify({schema:'god4.catholic-chapter',version:1,edition:'dra',verses:{}})
 }));
 const requests=[];
 page.on('request',req=>{if(req.url().includes('/chapter-packages/catholic/'))requests.push(req.url());});
 await page.goto('/');
 await navigate(page,'2-john',1,1,'kjv');
 await openWord(page,1,'elder');
 await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
 expect(requests).toHaveLength(0);
 await page.keyboard.press('Escape');
 await navigate(page,'2-john',1,1);
 await openWord(page,1,'ancient');
 await expect(page.locator('#wordStudyOriginalTokens [lang="grc"]').first()).toBeVisible();
 await expect(page.locator('#wordStudyOriginalTokens [lang="la"]')).toHaveCount(0);
});

test('mixed Hebrew and Latin proper-name witnesses keep independent reverse gold',async({page})=>{
 await page.goto('/');
 await navigate(page,'obadiah',1,6);
 const word=await openWord(page,6,'esau');
 const latin=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]');
 const hebrew=page.locator('#wordStudyOriginalTokens [lang="he"][data-aligned="true"]');
 await expect(latin).toHaveText('Esau');
 await expect(hebrew).toHaveCount(1);
 await hebrew.press('Enter');
 await expect(latin).toHaveCount(0);
 await expect(word).toHaveAttribute('data-aligned','true');
 const esau=page.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token Esau,/});
 await esau.press('Enter');
 await expect(hebrew).toHaveCount(0);
 await expect(word).toHaveAttribute('data-aligned','true');
});
test('Catholic boundary explanations and distinct Latin witness survive normal chapter navigation',async({page})=>{
 await page.goto('/');
 await navigate(page,'daniel',14,2);
 await openWord(page,2,'sixty');
 await expect(page.locator('#wordStudyDefinition')).toContainText('sex, six');
 await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveCount(0);
 await page.keyboard.press('Escape');
 await navigate(page,'esther',10,4);
 await openWord(page,4,'mardochai');
 await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveText(['Dixitque','Mardochæus']);
 await page.keyboard.press('Escape');
 await navigate(page,'tobit',12,15);
 await openWord(page,15,'raphael');
 await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveText(['Ego','sum','Raphaël','angelus']);
 await page.keyboard.press('Escape');
 await navigate(page,'baruch',3,38);
 await openWord(page,38,'conversed');
 await expect(page.locator('#wordStudyDefinition')).toContainText('lived or associated among human beings');
});
test('Catholic chapter is lazy and reused on the second Word Study interaction',async({page})=>{
 const requests=[];
 page.on('request',request=>{
  if(request.url().includes('/chapter-packages/catholic/'))requests.push(request.url());
 });
 await page.goto('/');
 await navigate(page,'philemon',1,10);
 expect(requests).toHaveLength(0);
 const measure=async(verse,term)=>{
  const started=performance.now();
  await openWord(page,verse,term);
  await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').first()).toBeVisible();
  await page.keyboard.press('Escape');
  return Math.round(performance.now()-started);
 };
 const coldMs=await measure(10,'onesimus');
 const warmMs=await measure(11,'unprofitable');
 expect(requests.filter(url=>url.endsWith('/index.json'))).toHaveLength(1);
 expect(requests.filter(url=>url.includes('/philemon/'))).toHaveLength(1);
 const resources=await page.evaluate(()=>performance.getEntriesByType('resource').filter(entry=>entry.name.includes('/chapter-packages/catholic/')).map(entry=>({
  name:new URL(entry.name).pathname,compressed:entry.encodedBodySize,decoded:entry.decodedBodySize
 })));
 await test.info().attach('chapter-interaction.json',{body:JSON.stringify({coldMs,warmMs,resources}),contentType:'application/json'});
});

for(const height of [300,844])test('Catholic-enabled build stays within startup budget at '+height+'px',async({page})=>{
 await page.setViewportSize({width:390,height});
 await page.goto('/');
 await page.waitForTimeout(1500);
 const sample=await page.evaluate(()=>{
  const entries=performance.getEntriesByType('resource');
  return {decoded:entries.filter(r=>r.initiatorType==='script').reduce((n,x)=>n+x.decodedBodySize,0),
   eager:entries.filter(r=>/\/data\/word-study\/(?:alignment|chapter-packages)\//.test(r.name)).length};
 });
 expect(sample.decoded).toBeGreaterThan(0);
 expect(sample.decoded).toBeLessThanOrEqual(290914);
 expect(sample.eager).toBe(0);
 await test.info().attach('startup.json',{body:JSON.stringify(sample),contentType:'application/json'});
});

test('remapped Catholic spans identify source verses and reverse to the Reader selection',async({page})=>{
 await page.goto('/');
 for(const [book,chapter,verse,term,latin,reference] of [
  ['tobit',7,4,'nephtali','Nephthali','TOB 7 3'],
  ['esther',11,3,'dream','somnium','EST 11 2'],
  ['esther',13,1,'letter','epistolæ','EST 12 6']
 ]){
  await navigate(page,book,chapter,verse);
  const word=await openWord(page,verse,term);
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:latin});
  await expect(gold).toHaveCount(1);
  await gold.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText(reference);
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
 }
});

test('Daniel Catholic additions retain bidirectional gold offline',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('dra')).ok)throw Error('Retain Catholic Bible');});
 const check=async()=>{
  await navigate(page,'daniel',3,68);
  const word=await openWord(page,68,'frosts');
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'pruina'});
  await expect(gold).toBeVisible();
  await gold.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await navigate(page,'daniel',13,58);
  await openWord(page,58,'holm');
  await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveText(['Sub','prino']);
  await page.keyboard.press('Escape');
 };
 await check();
 await context.setOffline(true);
 try{await page.reload();await check();}finally{await context.setOffline(false);}
});

test('Tobit explains the hand difference without highlighting the other reading',async({page})=>{
 await page.goto('/');
 await navigate(page,'tobit',1,1);
 await openWord(page,1,'right');
 await expect(page.locator('#wordStudyDefinition')).toContainText('sinistro');
 await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveCount(0);
});

test('Judith uses the source-only Clementine address and keeps differing dimensions unlinked',async({page})=>{
 await page.goto('/');
 await navigate(page,'judith',4,16);
 const word=await openWord(page,16,'visit');
 const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'visitaret'});
 await expect(gold).toHaveCount(1);
 await expect(gold).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token visitaret/);
 await gold.press('Enter');
 await expect(page.locator('#wordStudyOriginalDetails')).toContainText('JDT 4 17');
 await expect(word).toHaveAttribute('data-aligned','true');
 await page.keyboard.press('Escape');
 await expect(word).toBeFocused();
 await navigate(page,'judith',1,2);
 await openWord(page,2,'seventy');
 await expect(page.locator('#wordStudyDefinition')).toContainText('seventy to height and thirty to width');
 await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveCount(0);
});

test('Wisdom distinguishes the variant rendering and retains nearby Latin gold offline',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('dra')).ok)throw Error('Retain Catholic Bible');});
 const check=async()=>{
  await navigate(page,'wisdom',16,19);
  await openWord(page,19,'fruits');
  await expect(page.locator('#wordStudyDefinition')).toContainText('nationem');
  await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  const word=await openWord(page,20,'angels');
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'angelorum'});
  await expect(gold).toHaveCount(1);
  await gold.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
 };
 await check();
 await context.setOffline(true);
 try{await page.reload();await check();}finally{await context.setOffline(false);}
});

test('2 Maccabees lazily loads and reuses the Latin chapter package',async({page})=>{
 const requests=[];
 page.on('request',request=>{if(request.url().includes('/chapter-packages/catholic/'))requests.push(request.url());});
 await page.goto('/');
 await navigate(page,'2-maccabees',12,43);
 expect(requests).toHaveLength(0);
 async function measure(verse,term,latin){
  const start=performance.now();
  const word=await openWord(page,verse,term);
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:latin});
  await expect(gold).toHaveCount(1);
  const elapsed=Math.round(performance.now()-start);
  await gold.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
  return elapsed;
 }
 const coldMs=await measure(43,'drachms','drachmas');
 const warmMs=await measure(46,'loosed','solvantur');
 expect(requests.filter(url=>url.endsWith('/index.json'))).toHaveLength(1);
 expect(requests.filter(url=>url.includes('/2-maccabees/'))).toHaveLength(1);
 const resources=await page.evaluate(()=>performance.getEntriesByType('resource').filter(entry=>entry.name.includes('/chapter-packages/catholic/')).map(entry=>({
  name:new URL(entry.name).pathname,compressed:entry.encodedBodySize,decoded:entry.decodedBodySize
 })));
 await test.info().attach('chapter-interaction.json',{body:JSON.stringify({coldMs,warmMs,resources}),contentType:'application/json'});
});

test('1 Maccabees retains the split Ptolemais witness and reverse selection offline',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('dra')).ok)throw Error('Retain Catholic Bible');});
 const check=async()=>{
  await navigate(page,'1-maccabees',5,21);
  const word=await openWord(page,21,'ptolemais');
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'Ptolemaidis'});
  await expect(gold).toHaveCount(1);
  await expect(gold).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token Ptolemaidis/);
  await gold.press('Enter');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText('1MA 5 22');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
 };
 await check();
 await context.setOffline(true);
 try{await page.reload();await check();}finally{await context.setOffline(false);}
});

test('Sirach preserves remapped gold and explains a Reader omission without gold',async({page})=>{
 await page.goto('/');
 await navigate(page,'sirach',29,34);
 const word=await openWord(page,34,'lender');
 const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'fœneratoris'});
 await expect(gold).toHaveCount(1);
 await expect(gold).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token fœneratoris/);
 await gold.press('Enter');
 await expect(page.locator('#wordStudyOriginalDetails')).toContainText('SIR 29 35');
 await expect(word).toHaveAttribute('data-aligned','true');
 await page.keyboard.press('Escape');
 await expect(word).toBeFocused();
 await navigate(page,'sirach',32,6);
 await openWord(page,6,'pour');
 await expect(page.locator('#wordStudyDefinition')).toContainText('lacks the Latin negative');
 await expect(page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]')).toHaveCount(0);
});

test('Thessalonian verse shift keeps accessible reverse selection after offline reload',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('dra')).ok)throw Error('Retain Catholic Bible');});
 const check=async()=>{
  await navigate(page,'1-thessalonians',4,12);
  const word=await openWord(page,12,'asleep');
  await expect(page.locator('#wordStudyDefinition')).toContainText('believers who have died');
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'dormientibus'});
  await expect(gold).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token dormientibus/);
  await gold.press('Enter');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText('1TH 4 13');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
 };
 await check();
 await context.setOffline(true);
 try{await page.reload();await check();}finally{await context.setOffline(false);}
});

test('Ephesians repeated clause leaves the second occurrence without Latin gold',async({page})=>{
 await page.goto('/');
 await navigate(page,'ephesians',4,19);
 const first=await openWord(page,19,'uncleanness',0);
 const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]');
 await expect(gold.filter({hasText:'immunditiæ'})).toHaveCount(1);
 await page.keyboard.press('Escape');
 await expect(first).toBeFocused();
 const second=await openWord(page,19,'uncleanness',1);
 await expect(page.locator('#wordStudyDefinition')).toContainText('without a second Latin occurrence');
 await expect(gold).toHaveCount(0);
 await page.keyboard.press('Escape');
 await expect(second).toBeFocused();
});

test('Corinthian split witness keeps accessible reverse selection after offline reload',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('dra')).ok)throw Error('Retain Catholic Bible');});
 const check=async()=>{
  await navigate(page,'2-corinthians',1,24);
  const word=await openWord(page,24,'helpers');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Fellow workers');
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'adjutores'});
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(1);
  await expect(gold).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token adjutores/);
  await gold.press('Enter');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText('2CO 1 23');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
 };
 await check();
 await context.setOffline(true);
 try{await page.reload();await check();}finally{await context.setOffline(false);}
});

test('Hosea separates Bethaven from the unsupported royal reading',async({page})=>{
 await page.goto('/');
 await navigate(page,'hosea',10,5);
 const place=await openWord(page,5,'bethaven');
 const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]');
 await expect(gold).toHaveCount(1);
 await expect(gold).toContainText('Bethaven');
 await page.keyboard.press('Escape');
 await expect(place).toBeFocused();
 const king=await openWord(page,5,'king');
 await expect(page.locator('#wordStudyDefinition')).toContainText('witness has calves');
 await expect(gold).toHaveCount(0);
 await page.keyboard.press('Escape');
 await expect(king).toBeFocused();
});

test('Mark execution across a verse break keeps accessible reverse selection after offline reload',async({page,context})=>{
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('dra')).ok)throw Error('Retain Catholic Bible');});
 const check=async()=>{
  await navigate(page,'mark',6,28);
  const word=await openWord(page,28,'beheaded');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Execution by beheading');
  const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]').filter({hasText:'decollavit'});
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(1);
  await expect(gold).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token decollavit/);
  await gold.press('Enter');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText('MRK 6 27');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
 };
 await check();
 await context.setOffline(true);
 try{await page.reload();await check();}finally{await context.setOffline(false);}
});

test('Revelation distinguishes the altar from its disputed adjective',async({page})=>{
 await page.goto('/');
 await navigate(page,'revelation',9,13);
 const altar=await openWord(page,13,'altar');
 const gold=page.locator('#wordStudyOriginalTokens [lang="la"][data-aligned="true"]');
 await expect(gold).toHaveCount(1);
 await expect(gold).toContainText('altaris');
 await page.keyboard.press('Escape');
 await expect(altar).toBeFocused();
 const adjective=await openWord(page,13,'great');
 await expect(page.locator('#wordStudyDefinition')).toContainText('Latin specifies golden');
 await expect(gold).toHaveCount(0);
 await page.keyboard.press('Escape');
 await expect(adjective).toBeFocused();
});
