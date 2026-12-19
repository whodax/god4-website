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
  expect(await page.evaluate(({book,chapter,verse})=>navigateReaderToPassage(book,chapter,verse),{book,chapter,verse})).toBe(true);
  const row=page.locator('#readerContent [data-verse-number="'+verse+'"]');
  await expect(row).toHaveAttribute('data-book-id',book);
  await expect(row).toHaveAttribute('data-chapter',String(chapter));
  return row;
}

test('Elect points to its installed 1 Peter 1:1 token and works bidirectionally after offline reload',async({page,context})=>{
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/alignment/'))requests.push(r.url());});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const row=await passage(page,'1-peter',1,2),elect=word(row,'elect');
  expect(requests).toEqual([]);
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  await elect.press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/token 5 at 1 Peter 1:1$/);
  await expect(page.locator('#wordStudyOriginalIntro')).toContainText('1 Peter 1:1');
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('Elect');
  await page.keyboard.press('Escape');
  await expect(elect).toBeFocused();
  await context.setOffline(true);
  try{
    await page.reload();
    expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
    await elect.press('Enter');
    await expect(aligned(page)).toHaveAttribute('aria-label',/token 5 at 1 Peter 1:1$/);
  }finally{await context.setOffline(false);}
});

test('1 Peter distinguishes the Scrivener pronoun from a locally positioned reordered participle',async({page})=>{
  await page.goto('/');
  let row=await passage(page,'1-peter',3,18);
  await word(row,'us').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/token 12, Scrivener 1894 alternate clause$/);
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('us');
  await page.keyboard.press('Escape');
  row=await passage(page,'1-peter',2,12);
  await word(row,'having').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/token 4$/);
});

test('its own accord uses the whole Hebrew noun phrase, and news is verified in KJV',async({page})=>{
  await page.goto('/');
  let row=await passage(page,'leviticus',25,5);
  await word(row,'its').press('Enter');
  await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','1');
  await expect(page.locator('#wordStudyDefinition')).toContainText('without being sown');
  await aligned(page).tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['That which groweth of','its','own accord']);
  await page.keyboard.press('Escape');
  row=await passage(page,'proverbs',25,25);
  await word(row,'news').press('Enter');
  await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','5');
  await expect(page.locator('#wordStudyDefinition')).toContainText('A report from far away');
});

test('Aramaic personal pronoun and participle keep distinct positioned native owners',async({page})=>{
  await page.goto('/');
  const row=await passage(page,'daniel',2,8);
  await word(row,'know').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Aramaic, token 6$/);
  await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
  await page.keyboard.press('Escape');
  await word(row,'i').press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/Aramaic, token 7$/);
});
