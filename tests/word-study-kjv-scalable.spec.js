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
const gold=page=>page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
const highlighted=row=>row.locator('[data-aligned="true"]');
const close=page=>page.locator('#wordStudyClose');

test('closed Hebrew phrase gives all three gold owners and returns the complete English scope',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'judges',6,22),selected=term(row,'face').first();
  await selected.tap();
  await expect(page.locator('#wordStudyReference')).toHaveText('Judges 6:22');
  await expect(gold(page)).toHaveCount(3);
  for(const [i,position] of [17,18,19].entries()){
    await expect(gold(page).nth(i)).toHaveAttribute('data-original-language-token-index',String(position));
    await expect(gold(page).nth(i)).toHaveCSS('outline-style','solid');
  }
  await gold(page).nth(1).press('Enter');
  await expect(highlighted(row)).toHaveText(['face','to','face']);
  await close(page).tap();
  await expect(selected).toBeFocused();
});

test('new Aramaic lexical ownership and its reverse highlight are keyboard reachable',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'daniel',2,44),selected=term(row,'destroyed');
  await selected.press('Enter');
  await expect(page.locator('#wordStudyReference')).toHaveText('Daniel 2:44');
  await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
  await expect(gold(page)).toHaveAttribute('aria-label',/Aramaic, token 12$/);
  await expect(gold(page)).toHaveAttribute('data-original-language-token-index','11');
  await expect(gold(page)).toHaveCSS('outline-style','solid');
  await gold(page).press('Enter');
  await expect(highlighted(row)).toHaveText(['shall','be','destroyed']);
  await close(page).press('Enter');
  await expect(selected).toBeFocused();
});

test('new implicit English article explains the construction without assigning a Hebrew gold owner',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'genesis',26,30),selected=term(row,'a');
  await selected.press('Enter');
  await expect(selected).toHaveAttribute('data-word-study-start','17');
  await expect(page.locator('#wordStudySource')).toHaveText('Scripture context · KJV implicit rendering');
  await expect(page.locator('#wordStudyDefinition')).toHaveText('“a feast” uses an indefinite article in English. The original has a singular noun without an article.');
  await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
  await expect(gold(page)).toHaveCount(0);
  await expect(highlighted(row)).toHaveCount(0);
  await close(page).press('Enter');
  await expect(selected).toBeFocused();
});

test('new contextual definition and exact gold survive a retained KJV offline reload',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  async function select(){
    const row=await passage(page,'proverbs',14,8),selected=term(row,'deceit');
    await selected.press('Enter');
    await expect(page.locator('#wordStudySource')).toHaveText('Scripture context · UBS semantic dictionary');
    await expect(page.locator('#wordStudyDefinition')).toHaveText('Words or actions used to mislead someone.');
    await expect(gold(page)).toHaveAttribute('data-original-language-token-index','6');
    await close(page).press('Enter');
    await expect(selected).toBeFocused();
  }
  await select();
  await context.setOffline(true);
  try{
    await page.reload();
    await select();
  }finally{await context.setOffline(false);}
});
