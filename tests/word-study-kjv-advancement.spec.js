'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow'});
const path='/data/word-study/alignment/kjv-advancement/';
const routeIndex='/data/word-study/alignment/kjv-catalog-route/index.json';

test('Shell 90 alternate clause is lazy, bidirectional and available after an offline reload',async({page,context})=>{
  const requests=[];
  page.on('request',request=>requests.push(new URL(request.url()).pathname));
  await page.addInitScript(()=>{
    if(sessionStorage.getItem('shell90-reader-fixture')) return;
    sessionStorage.setItem('shell90-reader-fixture','ready');
    localStorage.setItem('god4.translation','kjv');
    localStorage.setItem('god4.theme','dark');
    localStorage.setItem('god4.reader.position',JSON.stringify({bookId:'1-john',chapter:2,verse:23}));
  });
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok) throw Error('KJV could not be retained');});
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  await expect(page.locator('#readerTranslation')).toHaveValue('kjv');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  expect(requests.filter(url=>url===routeIndex||url.startsWith(path))).toEqual([]);
  const word=page.locator('#readerContent [data-verse-number="23"] [data-word-study-term="acknowledgeth"]');
  const aligned=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await word.press('Enter');
  await expect(aligned).toHaveText(['ὁ','ὁμολογῶν']);
  await expect(page.locator('#wordStudyDefinition')).toContainText('Openly acknowledges the Son');
  await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('Scrivener 1894');
  await aligned.last().click();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['he that','acknowledgeth']);
  await expect(page.locator('#readerContent [data-verse-number="23"] [data-aligned="true"]')).toHaveText(['he','that','acknowledgeth']);
  expect(requests.filter(url=>url===routeIndex||url.startsWith(path))).toEqual([routeIndex,path+'1-john/2.json']);
  const cached=await page.evaluate(async()=> (await (await caches.open('god4-word-study-data-v1')).keys()).map(request=>new URL(request.url).pathname));
  expect(cached).toContain(path+'1-john/2.json');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
  await context.setOffline(true);
  try{
    await page.reload();
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
    await word.press('Enter');
    await expect(aligned).toHaveText(['ὁ','ὁμολογῶν']);
  }finally{
    await context.setOffline(false);
  }
});

test('Shell 90 keeps a KJV Hebrew phrase together in a right-to-left witness',async({page})=>{
  await page.goto('/');
  await page.evaluate(async()=>{
    await initializeBibleExperience();
    await changeTranslation('kjv');
    await navigateReaderToPassage('numbers',1,20);
  });
  const verse=page.locator('#readerContent [data-verse-number="20"]');
  const word=verse.locator('[data-word-study-term="upward"]');
  await word.press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveText('וָ/מַ֔עְלָ/ה');
  await expect(verse.locator('[data-aligned="true"]')).toHaveText(['and','upward']);
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
});
