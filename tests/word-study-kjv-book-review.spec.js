'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,reducedMotion:'reduce'});
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

async function passage(page,book,chapter,verse,reference){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(args=>navigateReaderToPassage(...args),[book,chapter,verse])).toBe(true);
  const row=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${book}"][data-chapter="${chapter}"][data-verse-number="${verse}"]`);
  await expect(row).toBeVisible();
  return {row,reference,displayedReference:page.locator('#wordStudyReference'),definition:page.locator('#wordStudyDefinition'),
    source:page.locator('#wordStudySource'),native:page.locator('#wordStudyOriginalTokens'),close:page.locator('#wordStudyClose')};
}

const term=(row,word)=>row.locator(`[data-word-study-term="${word}"]`);

async function verifyGold(study,selected,offset,position,reverse,definition,action='press',source){
  const activate=locator=>action==='tap'?locator.tap():locator.press('Enter');
  const gold=study.native.locator('[data-aligned="true"]');
  await activate(selected);
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(study.definition).toHaveText(definition);
  if(source)await expect(study.source).toHaveText(source);
  await expect(selected).toHaveAttribute('data-word-study-start',String(offset));
  await expect(gold).toHaveCount(1);
  await expect(gold).toHaveAttribute('data-original-language-token-index',String(position));
  await expect(gold).toHaveAttribute('aria-label',new RegExp('Hebrew, token '+(position+1)+'$'));
  await expect(gold).toHaveCSS('outline-style','solid');
  await activate(gold);
  await expect(study.row.locator('[data-aligned="true"]')).toHaveText(reverse);
  await activate(study.close);
  await expect(selected).toBeFocused();
}

test('whole-book review distinguishes both occurrences of fields in Obadiah',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'obadiah',1,19,'Obadiah 1:19');
  const fields=term(study.row,'fields');
  await expect(fields).toHaveCount(2);
  await verifyGold(study,fields.first(),125,10,['fields'],/territory attached to Ephraim/,'tap');
  await verifyGold(study,fields.last(),152,13,['the','fields','of'],/territory attached to Samaria/,'tap');
});

test('whole-book review preserves distinct speech formulas in retained offline Haggai',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  async function compareFormulas(){
    const study=await passage(page,'haggai',2,9,'Haggai 2:9');
    const saith=term(study.row,'saith');
    await expect(saith).toHaveCount(2);
    await verifyGold(study,saith.first(),68,8,['saith'],/first statement about the temple’s glory/);
    await verifyGold(study,saith.last(),130,15,['saith'],/prophetic declaration closing the separate promise about peace/);
  }
  await compareFormulas();
  await context.setOffline(true);
  try{
    await page.reload();
    await compareFormulas();
  }finally{await context.setOffline(false);}
});

test('whole-book implicit grammar leaves the Hebrew panel available without a gold owner',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'obadiah',1,17,'Obadiah 1:17');
  const there=term(study.row,'there');
  await there.press('Enter');
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(study.source).toHaveText('Scripture context · KJV implicit rendering');
  await expect(there).toHaveAttribute('data-word-study-start','46');
  await expect(study.definition).toHaveText(/Hebrew clause has no separate word for there/);
  await expect(study.native.locator('button').first()).toBeVisible();
  await expect(study.native.locator('[data-aligned="true"]')).toHaveCount(0);
  await expect(study.row.locator('[data-aligned="true"]')).toHaveCount(0);
  await study.close.press('Enter');
  await expect(there).toBeFocused();
});

test('whole-book review distinguishes Nahum textual wording from historical identification',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'nahum',2,7,'Nahum 2:7');
  await verifyGold(study,term(study.row,'huzzab'),4,0,['And','Huzzab'],/passive verb meaning fixed or established/);
});

test('whole-book explanation uses the complete phrase from Nahum',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'nahum',3,12,'Nahum 3:12');
  await verifyGold(study,term(study.row,'all'),0,0,['All'],'Includes every fortress belonging to the city.',
    'press','Scripture grammar · Hebrew book review');
});
