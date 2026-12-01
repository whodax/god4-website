'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

async function passage(page,book,chapter,verse){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(args=>navigateReaderToPassage(...args),[book,chapter,verse])).toBe(true);
  const row=page.locator('#readerContent [data-translation-id="kjv"][data-book-id="'+book+'"][data-chapter="'+chapter+'"][data-verse-number="'+verse+'"]');
  await expect(row).toBeVisible();
  return row;
}

const word=(row,term)=>row.locator('[data-word-study-term="'+term+'"]');
const panel=page=>page.locator('#wordStudyPanel');
const gold=page=>panel(page).locator('#wordStudyOriginalTokens [data-aligned="true"]');

test('compound ordinal in 1 Chronicles 24:14 links both Hebrew words and survives an offline reload',async({page,context})=>{
  const alignmentRequests=[];
  page.on('request',req=>{if(req.url().includes('/alignment/'))alignmentRequests.push(req.url());});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const row=await passage(page,'1-chronicles',24,14);
  const target=word(row,'sixteenth');
  expect(alignmentRequests).toEqual([]);
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  async function verify(){
    await target.tap();
    await expect(gold(page)).toHaveCount(2);
    await expect(gold(page).nth(0)).toHaveAttribute('aria-label',/Hebrew, token 5$/);
    await expect(gold(page).nth(1)).toHaveAttribute('aria-label',/Hebrew, token 6$/);
    await expect(panel(page).locator('#wordStudyAlignmentStatus')).toContainText('KJV with verified Hebrew or Aramaic sequence and morphology');
    await gold(page).nth(1).tap();
    await expect(row.locator('[data-aligned="true"]')).toHaveText('sixteenth');
    await panel(page).locator('#wordStudyClose').tap();
    await expect(target).toBeFocused();
  }
  await verify();
  await context.setOffline(true);
  try{
    await page.reload();
    await passage(page,'1-chronicles',24,14);
    await verify();
  }finally{
    await context.setOffline(false);
  }
});

test('Aramaic construct in Ezra isolates of and reverses to the attached king',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'ezra',7,12);
  const target=word(row,'of').first();
  await target.press('Enter');
  await expect(target).toHaveAttribute('data-word-study-start','17');
  await expect(gold(page)).toHaveAttribute('aria-label',/Aramaic, token 2$/);
  await expect(panel(page).locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
  await gold(page).tap();
  const highlighted=row.locator('[data-aligned="true"]');
  await expect(highlighted).toHaveText(['king','of']);
  await panel(page).locator('#wordStudyClose').tap();
  await expect(target).toBeFocused();
});

test('implicit temporal English in Numbers explains the clause without gold',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'numbers',20,16);
  const temporal=word(row,'when');
  await temporal.press('Enter');
  await expect(panel(page).locator('#wordStudySource')).toHaveText('Scripture context · KJV implicit rendering');
  await expect(panel(page).locator('#wordStudyDefinition')).toContainText('occasion for God to hear them');
  await expect(panel(page).locator('#wordStudyOriginalTokens button')).toHaveCount(15);
  await expect(gold(page)).toHaveCount(0);
  await expect(row.locator('[data-aligned="true"]')).toHaveCount(0);
  await panel(page).locator('#wordStudyClose').tap();
  await expect(temporal).toBeFocused();
  await word(row,'cried').press('Enter');
  await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 1$/);
});

test('named listener supplies a modern KJV definition at an existing position',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'genesis',25,30);
  const said=word(row,'said');
  await said.press('Enter');
  await expect(panel(page).locator('#wordStudyDefinition')).toHaveText('Spoke to Jacob. The account identifies this person as the listener.');
  await expect(panel(page).locator('#wordStudySource')).toHaveText('Scripture context · Hebrew amar (H559)');
  await expect(gold(page)).toHaveCount(1);
  await panel(page).locator('#wordStudyClose').tap();
  await expect(said).toBeFocused();
});
