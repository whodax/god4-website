'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

async function passage(page,book,chapter,verse){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(reference=>navigateReaderToPassage(...reference),[book,chapter,verse])).toBe(true);
  const row=page.locator('#readerContent [data-translation-id="kjv"][data-book-id="'+book+'"][data-chapter="'+chapter+'"][data-verse-number="'+verse+'"]');
  await expect(row).toBeVisible();
  return row;
}

const word=(row,term)=>row.locator('[data-word-study-term="'+term+'"]');
const panel=page=>page.locator('#wordStudyPanel');
const gold=page=>panel(page).locator('#wordStudyOriginalTokens [data-aligned="true"]');
const close=page=>panel(page).locator('#wordStudyClose');

test('repeated waters resolve independently from opening and closing position evidence',async({page,context})=>{
  const alignmentRequests=[];
  page.on('request',request=>{if(request.url().includes('/alignment/'))alignmentRequests.push(request.url());});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  await passage(page,'genesis',1,6);
  expect(alignmentRequests).toEqual([]);
  async function check(){
    const row=await passage(page,'genesis',1,6);
    const first=word(row,'waters').nth(0);
    const last=word(row,'waters').nth(2);
    await first.tap();
    await expect(first).toHaveAttribute('data-word-study-start','59');
    await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 6$/);
    await close(page).tap();
    await expect(first).toBeFocused();
    await last.tap();
    await expect(last).toHaveAttribute('data-word-study-start','105');
    await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 11$/);
    await gold(page).tap();
    // The final waters may share the same position with its own preposition.
    // Neither earlier occurrence of waters is part of that reverse scope.
    await expect(row.locator('[data-word-study-term="waters"][data-aligned="true"]')).toHaveCount(1);
    await expect(last).toHaveAttribute('data-aligned','true');
    await close(page).tap();
    await expect(last).toBeFocused();
  }
  await check();
  await context.setOffline(true);
  try{
    await page.reload();
    await check();
  }finally{
    await context.setOffline(false);
  }
});

test('a complete jussive phrase retains its verb and reverse English scope',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'genesis',1,3);
  const target=word(row,'be');
  await target.press('Enter');
  await expect(target).toHaveAttribute('data-word-study-start','24');
  await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 3$/);
  await expect(panel(page).locator('#wordStudyAlignmentStatus')).toContainText('KJV with verified Hebrew or Aramaic clause scope and morphology');
  await gold(page).press('Enter');
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['Let','there','be']);
  await close(page).tap();
  await expect(target).toBeFocused();
});

test('Aramaic conjunction in Ezra belongs to the following walls, with exact reverse scope',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'ezra',4,13);
  const target=word(row,'and').first();
  await target.press('Enter');
  await expect(target).toHaveAttribute('data-word-study-start','62');
  await expect(panel(page).locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
  await expect(gold(page)).toHaveAttribute('aria-label',/Aramaic, token 10$/);
  await gold(page).press('Enter');
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['and','the','walls']);
  await close(page).tap();
  await expect(target).toBeFocused();
});

test('a construct supplies the English definite article without manufacturing a gold owner',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'genesis',4,16);
  const article=word(row,'the').nth(2);
  await article.press('Enter');
  await expect(article).toHaveAttribute('data-word-study-start','62');
  await expect(panel(page).locator('#wordStudySource')).toHaveText('Scripture context · KJV implicit rendering');
  await expect(panel(page).locator('#wordStudyDefinition')).toContainText('“land of Nod” as definite');
  await expect(panel(page).locator('#wordStudyOriginalTokens button')).toHaveCount(9);
  await expect(gold(page)).toHaveCount(0);
  await expect(row.locator('[data-aligned="true"]')).toHaveCount(0);
  await close(page).tap();
  await expect(article).toBeFocused();
  await word(row,'land').press('Enter');
  await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 6$/);
});

test('an independently aligned count identifies the measured items in the passage',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'genesis',1,16);
  const target=word(row,'two');
  await target.press('Enter');
  await expect(panel(page).locator('#wordStudySource')).toHaveText('Scripture context · Hebrew numeral (H8147)');
  await expect(panel(page).locator('#wordStudyDefinition')).toContainText('two great lights');
  await expect(gold(page)).toHaveCount(1);
  await close(page).tap();
  await expect(target).toBeFocused();
});
