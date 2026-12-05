'use strict';

const {test,expect}=require('@playwright/test');
test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>{if(!localStorage.getItem('god4.translation'))localStorage.setItem('god4.translation','kjv');});
});

const aligned=page=>page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
const word=(row,term)=>row.locator('[data-word-study-term="'+term+'"]');

async function passage(page,book,chapter,verse){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(p=>navigateReaderToPassage(...p),[book,chapter,verse])).toBe(true);
  const row=page.locator('#readerContent [data-verse-number="'+verse+'"]');
  await expect(row).toHaveAttribute('data-book-id',book);
  await expect(row).toHaveAttribute('data-chapter',String(chapter));
  return row;
}

test('Romans forbearance identifies the RP2018 token in the next verse and works offline',async({page,context})=>{
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/alignment/'))requests.push(r.url());});
  await page.addInitScript(()=>{
    const json=Response.prototype.json;
    window.alignmentJsonReads=[];
    Response.prototype.json=function(...args){
      if(!this.url.includes('/alignment/'))return json.apply(this,args);
      const start=performance.now(),url=this.url;
      return json.apply(this,args).then(value=>{
        window.alignmentJsonReads.push({url,ms:performance.now()-start});
        return value;
      });
    };
  });
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const row=await passage(page,'romans',3,25),forbearance=word(row,'forbearance');
  expect(requests).toEqual([]);
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  const cdp=await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const heap=async()=>(await cdp.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize')?.value;
  const heapBefore=await heap();
  const started=await page.evaluate(()=>performance.now());
  await forbearance.press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/token 3 at Romans 3:26$/);
  const measurement=await page.evaluate(start=>{
    const entries=performance.getEntriesByType('resource').filter(entry=>entry.name.includes('/alignment/'));
    return {selectionMs:performance.now()-start,alignmentRequests:entries.length,
      decodedAlignmentBytes:entries.reduce((n,entry)=>n+entry.decodedBodySize,0),
      indexes:entries.filter(entry=>entry.name.endsWith('/index.json')).length,
      jsonReads:window.alignmentJsonReads.length,
      jsonReadMs:window.alignmentJsonReads.reduce((n,read)=>n+read.ms,0)};
  },started);
  measurement.heapChange=(await heap())-heapBefore;
  await cdp.detach();
  expect(measurement.indexes).toBeGreaterThan(0);
  console.log('Romans cold selection',JSON.stringify(measurement));
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('forbearance');
  await page.keyboard.press('Escape');
  await expect(forbearance).toBeFocused();
  await context.setOffline(true);
  try{
    await page.reload();
    await passage(page,'romans',3,25);
    await forbearance.press('Enter');
    await expect(aligned(page)).toHaveAttribute('aria-label',/token 3 at Romans 3:26$/);
  }finally{await context.setOffline(false);}
});

test('Acts 4:7 separates the Greek object from the subject in the verb',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'acts',4,7);
  await word(row,'them').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Greek, token 3$/);
  await page.keyboard.press('Escape');
  await word(row,'they').first().press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Greek, token 2$/);
});

test('Revelation hour identifies an exact Scrivener token beside the installed verse',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'revelation',11,13);
  await word(row,'hour').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/token 5, Scrivener 1894 alternate clause$/);
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('hour');
});

test('Hebrew compound scope, repeated dream positions and an independent Aramaic gloss',async({page})=>{
  await page.goto('/');
  const genesis=await passage(page,'genesis',1,5);
  await word(genesis,'darkness').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Hebrew, token 5$/);
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['and the','darkness']);
  await page.keyboard.press('Escape');
  const daniel=await passage(page,'daniel',2,3);
  await word(daniel,'dream').first().press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Hebrew, token 4$/);
  await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
  await page.keyboard.press('Escape');
  await word(daniel,'dream').last().press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Hebrew, token 10$/);
  await page.keyboard.press('Escape');
  const aramaic=await passage(page,'daniel',2,27);
  await word(aramaic,'magicians').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Aramaic, token 13$/);
  await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
});

test('new KJV definitions follow the verified ritual and duration phrases',async({page})=>{
  await page.goto('/');
  let row=await passage(page,'leviticus',7,11);
  await word(row,'peace').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Hebrew, token 4$/);
  await expect(page.locator('#wordStudyDefinition')).toContainText(/sacrificial offering.*well-being/i);
  await page.keyboard.press('Escape');
  row=await passage(page,'ephesians',3,21);
  await word(row,'world').press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toContainText(/age or duration.*forever/i);
});
