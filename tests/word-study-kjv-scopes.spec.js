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

test('adjacent Corinthians time phrase keeps its RP2018 position offline without startup alignment requests',async({page,context})=>{
  const requests=[];
  page.on('request',request=>{if(request.url().includes('/alignment/'))requests.push(request.url());});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const row=await passage(page,'2-corinthians',8,14),now=word(row,'now');
  expect(requests).toEqual([]);
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  const start=await page.evaluate(()=>performance.now());
  await now.press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/token 14 at 2 Corinthians 8:13$/);
  console.log('Shell 97 cold selection',await page.evaluate(start=>{
    const rows=performance.getEntriesByType('resource').filter(e=>e.name.includes('/alignment/'));
    return {ms:performance.now()-start,indexes:rows.filter(e=>e.name.endsWith('/index.json')).length,
      requests:rows.length,decoded:rows.reduce((total,e)=>total+e.decodedBodySize,0)};
  },start));
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('now');
  await page.keyboard.press('Escape');
  await expect(now).toBeFocused();
  await context.setOffline(true);
  try{
    await page.reload();
    await passage(page,'2-corinthians',8,14);
    await now.press('Enter');
    await expect(aligned(page)).toHaveAttribute('aria-label',/token 14 at 2 Corinthians 8:13$/);
  }finally{await context.setOffline(false);}
});

test('STEP suffix scope highlights his brother and Aramaic wisdom retains its own position',async({page})=>{
  await page.goto('/');
  let row=await passage(page,'genesis',4,2);
  await word(row,'brother').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Hebrew, token 4$/);
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['his','brother']);
  await page.keyboard.press('Escape');
  row=await passage(page,'daniel',2,23);
  await word(row,'wisdom').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Aramaic, token 8$/);
  await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
});

test('a second imperative gives a labeled grammar explanation separate from contextual senses',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'1-corinthians',14,28);
  await word(row,'let').last().press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Greek, token 11$/);
  await expect(page.locator('#wordStudyDefinition')).toContainText('gives a command about someone else');
  await expect(page.locator('#wordStudySource')).toContainText('Scripture grammar');
});

test('established Greek and Hebrew alignments receive distinct new contextual definitions',async({page})=>{
  await page.goto('/');
  let row=await passage(page,'john',4,42);
  await word(row,'world').press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Humanity collectively');
  await expect(page.locator('#wordStudySource')).toContainText('Scripture context');
  await page.keyboard.press('Escape');
  row=await passage(page,'1-chronicles',6,48);
  await word(row,'house').press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toContainText('God’s presence or worship');
  await expect(page.locator('#wordStudySource')).toContainText('Scripture context');
});
