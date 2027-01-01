'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});

async function showKjv(page,book,chapter,verse){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(args=>navigateReaderToPassage(...args),[book,chapter,verse])).toBe(true);
  const row=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${book}"][data-chapter="${chapter}"][data-verse-number="${verse}"]`);
  await expect(row).toBeVisible();
  return row;
}

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

test('new Hebrew thanksgiving has one owner for two words and retains its scope offline',async({page,context})=>{
  const requests=[];
  page.on('request',request=>{if(request.url().includes('/alignment/'))requests.push(request.url());});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const row=await showKjv(page,'psalms',105,1);
  expect(requests).toEqual([]);
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  const give=row.locator('[data-word-study-term="give"]');
  const thanks=row.locator('[data-word-study-term="thanks"]');
  const panel=page.locator('#wordStudyPanel');
  const gold=panel.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await give.tap();
  await expect(gold).toHaveAttribute('aria-label',/Hebrew, token 1$/);
  await expect(panel.locator('#wordStudyAlignmentStatus')).toContainText('KJV with independently positioned Hebrew or Aramaic evidence');
  await expect(panel.locator('#wordStudyDefinition')).toContainText('The psalm calls on the people to speak of what he has done');
  await expect(panel.locator('#wordStudySource')).toHaveText('Scripture context · Hebrew yadah (H3034)');
  await gold.tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['give','thanks']);
  await expect(panel.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['give','thanks']);
  await panel.locator('#wordStudyClose').tap();
  await expect(panel).toBeHidden();
  await expect(give).toBeFocused();

  await context.setOffline(true);
  try{
    await page.reload();
    await showKjv(page,'psalms',105,1);
    await thanks.press('Enter');
    await expect(gold).toHaveAttribute('aria-label',/Hebrew, token 1$/);
    await gold.tap();
    await expect(row.locator('[data-aligned="true"]')).toHaveText(['give','thanks']);
    await page.keyboard.press('Escape');
    await expect(thanks).toBeFocused();
  }finally{
    await context.setOffline(false);
  }
});

test('new Aramaic position reads right to left and reverses to its exact English selection',async({page})=>{
  await page.goto('/');
  const row=await showKjv(page,'ezra',5,8);
  const went=row.locator('[data-word-study-term="went"]');
  const panel=page.locator('#wordStudyPanel');
  const gold=panel.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await went.press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Aramaic, token 5$/);
  await expect(panel.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
  await expect(panel.locator('#wordStudyAlignmentStatus')).toContainText('KJV with independently positioned Hebrew or Aramaic evidence');
  await gold.tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['we','went']);
  await panel.locator('#wordStudyClose').tap();
  await expect(panel).toBeHidden();
  await expect(went).toBeFocused();
  const subject=row.locator('[data-word-study-term="we"]');
  await subject.press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Aramaic, token 5$/);
  await panel.locator('#wordStudyClose').tap();
  await expect(subject).toBeFocused();
});
