'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,reducedMotion:'reduce'});
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

async function passage(page,book,chapter,verse){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(args=>navigateReaderToPassage(...args),[book,chapter,verse])).toBe(true);
  const row=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${book}"][data-chapter="${chapter}"][data-verse-number="${verse}"]`);
  await expect(row).toBeVisible();
  return row;
}

const term=(row,word)=>row.locator(`[data-word-study-term="${word}"]`);
const panel=page=>page.locator('#wordStudyPanel');
const source=page=>panel(page).locator('#wordStudySource');
const definition=page=>panel(page).locator('#wordStudyDefinition');
const native=page=>panel(page).locator('#wordStudyOriginalTokens');
const gold=page=>native(page).locator('[data-aligned="true"]');
const close=page=>panel(page).locator('#wordStudyClose');

test.describe('independent definition delivery',()=>{
  test.use({serviceWorkers:'block'});
  test('a delayed contextual definition preserves exact Hebrew gold, reverse scope and focus',async({page})=>{
    const requests=[];
    page.on('request',request=>{if(request.url().includes('/alignment/'))requests.push(request.url());});
    let release;
    const held=new Promise(resolve=>{release=resolve;});
    await page.route('**/kjv-context/genesis/38.json',async route=>{
      await held;
      await route.continue();
    });
    try{
      await page.goto('/');
      const row=await passage(page,'genesis',38,12), selected=term(row,'wife');
      expect(requests).toEqual([]);
      await selected.tap();
      await expect(panel(page).locator('#wordStudyReference')).toHaveText('Genesis 38:12');
      await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 6$/);
      await expect(gold(page)).toHaveAttribute('data-original-language-token-index','5');
      await expect(gold(page)).toHaveText('אֵֽשֶׁת');
      await expect(gold(page)).toHaveCSS('outline-style','solid');
      await expect.poll(()=>requests.filter(url=>url.endsWith('/kjv-context/genesis/38.json')).length).toBe(1);
      await gold(page).press('Enter');
      await expect(row.locator('[data-aligned="true"]')).toHaveText('wife');
      release();
      await expect(source(page)).toHaveText('Scripture context · UBS semantic dictionary');
      await expect(definition(page)).toHaveText('A woman identified in this passage as a spouse.');
      await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 6$/);
      await close(page).tap();
      await expect(selected).toBeFocused();
    }finally{release();}
  });

  test('a contextual result from a closed selection cannot replace a later Greek selection',async({page})=>{
    let release;
    const held=new Promise(resolve=>{release=resolve;});
    await page.route('**/kjv-context/genesis/38.json',async route=>{
      await held;
      await route.continue();
    });
    try{
      await page.goto('/');
      const first=await passage(page,'genesis',38,12),wife=term(first,'wife');
      await wife.press('Enter');
      await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 6$/);
      await close(page).tap();
      await expect(wife).toBeFocused();
      const second=await passage(page,'1-peter',3,19),prison=term(second,'prison');
      await prison.press('Enter');
      await expect(source(page)).toHaveText('Scripture context · UBS semantic dictionary');
      await expect(definition(page)).toHaveText('A place of detention.');
      const response=page.waitForResponse('**/kjv-context/genesis/38.json');
      release();
      expect(await (await response).finished()).toBeNull();
      await expect(panel(page).locator('#wordStudyReference')).toHaveText('1 Peter 3:19');
      await expect(definition(page)).toHaveText('A place of detention.');
      await expect(gold(page)).toHaveAttribute('aria-label',/Greek, token 6$/);
      await expect(gold(page)).toHaveAttribute('data-original-language-token-index','5');
      await gold(page).press('Enter');
      await expect(second.locator('[data-aligned="true"]')).toHaveText('prison');
      await close(page).tap();
      await expect(prison).toBeFocused();
    }finally{release();}
  });
});

test('Aramaic named correspondence identifies Asnappar at the exact native position',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'ezra',4,10), selected=term(row,'asnappar');
  await selected.tap();
  await expect(selected).toHaveAttribute('data-word-study-start','53');
  await expect(native(page)).toHaveAttribute('dir','rtl');
  await expect(gold(page)).toHaveAttribute('aria-label',/Aramaic, token 5$/);
  await expect(gold(page)).toHaveAttribute('data-original-language-token-index','4');
  await gold(page).press('Enter');
  await expect(row.locator('[data-aligned="true"]')).toHaveText('Asnappar');
  await close(page).tap();
  await expect(selected).toBeFocused();
});

test('the new English infinitive explanation has no individual gold owner',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'job',33,32), selected=term(row,'to').last();
  await selected.press('Enter');
  await expect(selected).toHaveAttribute('data-word-study-start','62');
  await expect(source(page)).toHaveText('Scripture context · KJV implicit rendering');
  await expect(definition(page)).toContainText('introduces the infinitive');
  await expect(native(page).locator('button').first()).toBeVisible();
  await expect(gold(page)).toHaveCount(0);
  await expect(row.locator('[data-aligned="true"]')).toHaveCount(0);
  await close(page).tap();
  await expect(selected).toBeFocused();
});
