'use strict';

const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

async function showKjv(page,book,chapter,verse){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(args=>navigateReaderToPassage(...args),[book,chapter,verse])).toBe(true);
  const row=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${book}"][data-chapter="${chapter}"][data-verse-number="${verse}"]`);
  await expect(row).toBeVisible();
  return row;
}

test('an implicit KJV rendering explains the English without introducing a gold owner',async({page})=>{
  const requests=[];
  page.on('request',request=>{if(request.url().includes('/alignment/'))requests.push(request.url());});
  await page.goto('/');
  const row=await showKjv(page,'philemon',1,9);
  expect(requests).toEqual([]);
  const yet=row.locator('[data-word-study-term="yet"]');
  const panel=page.locator('#wordStudyPanel');
  const tokens=panel.locator('#wordStudyOriginalTokens');
  const gold=tokens.locator('[data-aligned="true"]');
  await yet.tap();
  await expect(panel.locator('#wordStudyReference')).toHaveText('Philemon 1:9');
  await expect(panel.locator('#wordStudySource')).toHaveText('Scripture context · KJV implicit rendering');
  await expect(panel.locator('#wordStudyDefinition')).toContainText('Paul could give a command, but appeals');
  await expect(tokens.locator('button')).toHaveCount(16);
  await expect(gold).toHaveCount(0);
  await expect(panel.locator('#wordStudyVerse [data-aligned="true"]')).toHaveCount(0);
  await expect(row.locator('[data-aligned="true"]')).toHaveCount(0);
  await panel.locator('#wordStudyClose').tap();
  await expect(panel).toBeHidden();
  await expect(yet).toBeFocused();

  const rather=row.locator('[data-word-study-term="rather"]');
  await rather.press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Greek, token 4$/);
  await gold.tap();
  await expect(panel.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('rather');
  await page.keyboard.press('Escape');
  await expect(rather).toBeFocused();
});

test('the KJV comparative has its exact Greek owner and a passage-specific definition',async({page})=>{
  await page.goto('/');
  const row=await showKjv(page,'matthew',6,25);
  const more=row.locator('[data-word-study-term="more"]');
  const panel=page.locator('#wordStudyPanel');
  const gold=panel.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await more.press('Enter');
  await expect(panel.locator('#wordStudyReference')).toHaveText('Matthew 6:25');
  await expect(gold).toHaveAttribute('aria-label',/Greek, token 24$/);
  await expect(panel.locator('#wordStudyDefinition')).toContainText('Jesus puts life above food');
  await expect(panel.locator('#wordStudySource')).toHaveText('Scripture context · Greek comparative');
  await gold.tap();
  await expect(panel.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('more');
  await expect(row.locator('[data-aligned="true"]')).toHaveText('more');
  await panel.locator('#wordStudyClose').tap();
  await expect(more).toBeFocused();
});

test('both words in no more point to the same Greek negative adverb',async({page})=>{
  await page.goto('/');
  const row=await showKjv(page,'john',16,25);
  const more=row.locator('[data-word-study-term="more"]');
  const panel=page.locator('#wordStudyPanel');
  const gold=panel.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  for(const word of ['no','more']){
    const selected=row.locator(`[data-word-study-term="${word}"]`);
    await selected.press('Enter');
    await expect(gold).toHaveAttribute('aria-label',/Greek, token 10$/);
    await expect(panel.locator('#wordStudyDefinition')).toContainText('No longer.');
    await gold.tap();
    await expect(panel.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['no','more']);
    await expect(row.locator('[data-aligned="true"]')).toHaveText(['no','more']);
    await page.keyboard.press('Escape');
    await expect(selected).toBeFocused();
  }
  await expect(more).toBeFocused();
});

test('a two-token Greek comparison and an implied verb in the same verse stay distinct',async({page})=>{
  await page.goto('/');
  const row=await showKjv(page,'john',15,4);
  const panel=page.locator('#wordStudyPanel');
  const gold=panel.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  const more=row.locator('[data-word-study-term="more"]');
  const can=row.locator('[data-word-study-term="can"]');
  await more.press('Enter');
  await expect(gold).toHaveCount(2);
  await expect(gold.nth(0)).toHaveAttribute('aria-label',/Greek, token 22$/);
  await expect(gold.nth(1)).toHaveAttribute('aria-label',/Greek, token 23$/);
  await expect(panel.locator('#wordStudySource')).toHaveText('Scripture grammar · Greek');
  await gold.nth(0).tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['no','more']);
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
  await can.press('Enter');
  await expect(panel.locator('#wordStudySource')).toHaveText('Scripture context · KJV implicit rendering');
  await expect(panel.locator('#wordStudyDefinition')).toContainText('without repeating the verb');
  await expect(gold).toHaveCount(0);
  await panel.locator('#wordStudyClose').tap();
  await expect(can).toBeFocused();
});

test('the combined catalog route preserves the accepted adjacent Greek owner offline',async({page,context})=>{
  const requests=[];
  page.on('request',request=>{if(request.url().includes('/alignment/'))requests.push(new URL(request.url()).pathname);});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const row=await showKjv(page,'2-corinthians',8,14);
  const now=row.locator('[data-word-study-term="now"]');
  const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  expect(requests).toEqual([]);
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  await now.press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Greek, token 14 at 2 Corinthians 8:13$/);
  const route='/data/word-study/alignment/kjv-catalog-route/index.json';
  expect(requests.filter(path=>path===route)).toHaveLength(1);
  expect(requests.filter(path=>/\/kjv-(?:completion|expansion|advancement|convergence|corpus-completion|anchored|morphology|phrases|residual|scopes|scope-expansion)\/index\.json$/.test(path))).toEqual([]);
  expect(await page.evaluate(async path=>Boolean(await (await caches.open('god4-word-study-data-v1')).match(path)),route)).toBe(true);
  await context.setOffline(true);
  try{
    await page.reload();
    await showKjv(page,'2-corinthians',8,14);
    await now.press('Enter');
    await expect(gold).toHaveAttribute('aria-label',/Greek, token 14 at 2 Corinthians 8:13$/);
    await gold.tap();
    await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('now');
    await page.keyboard.press('Escape');
    await expect(now).toBeFocused();
  }finally{
    await context.setOffline(false);
  }
});

test.describe('legacy catalog routing',()=>{
  test.use({serviceWorkers:'block'});
  test('a slow combined route does not start a burst of legacy indexes',async({page})=>{
    const alignmentRequests=[];
    const combined='/data/word-study/alignment/kjv-catalog-route/index.json';
    const body=fs.readFileSync(path.resolve(__dirname,'..',combined.slice(1)));
    page.on('request',request=>{
      const pathname=new URL(request.url()).pathname;
      if(pathname.includes('/alignment/'))alignmentRequests.push(pathname);
    });
    await page.route('**'+combined,async route=>{
      await new Promise(resolve=>setTimeout(resolve,1250));
      await route.fulfill({contentType:'application/json',body});
    });
    await page.goto('/');
    const row=await showKjv(page,'1-corinthians',7,7);
    const proper=row.locator('[data-word-study-term="proper"]');
    await proper.press('Enter');
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveAttribute('aria-label',/Greek, token 11$/);
    await expect(page.locator('#wordStudyDefinition')).toContainText('belonging particularly');
    expect(alignmentRequests.filter(path=>/\/kjv-(?!(?:tr|scrivener)\/)[^/]+\/index\.json$/.test(path))).toEqual([combined]);
    await page.locator('#wordStudyClose').tap();
    await expect(proper).toBeFocused();
  });

  test('the original indexes recover an unavailable combined route',async({page})=>{
    const fallback=page.waitForResponse(response=>response.url().endsWith('/kjv-scope-expansion/index.json')&&response.ok());
    await page.route('**/kjv-catalog-route/index.json',route=>route.fulfill({status:404}));
    await page.goto('/');
    const row=await showKjv(page,'1-corinthians',7,7);
    await row.locator('[data-word-study-term="proper"]').press('Enter');
    await fallback;
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveAttribute('aria-label',/Greek, token 11$/);
    await expect(page.locator('#wordStudyDefinition')).toContainText('belonging particularly');
  });
});

test('received-text variants and adjacent Greek retain their exact witness labels',async({page})=>{
  await page.goto('/');
  let row=await showKjv(page,'matthew',5,47);
  const panel=page.locator('#wordStudyPanel');
  const gold=panel.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  const brethren=row.locator('[data-word-study-term="brethren"]');
  await brethren.press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Greek, token 5, Scrivener 1894 alternate clause$/);
  await expect(panel.locator('#wordStudyDefinition')).toContainText('members of one’s own group');
  await gold.tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText('brethren');
  await page.keyboard.press('Escape');
  await expect(brethren).toBeFocused();

  row=await showKjv(page,'acts',13,32);
  const how=row.locator('[data-word-study-term="how"]');
  await how.press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Greek, token 1 at Acts 13:33$/);
  await expect(panel.locator('#wordStudySource')).toHaveText('Scripture context · Scrivener 1894 adjacent Greek');
  await gold.tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['how','that']);
  await panel.locator('#wordStudyClose').tap();
  await expect(how).toBeFocused();
});

test('reviewed Hebrew and Aramaic groups preserve their full English scope',async({page})=>{
  await page.goto('/');
  let row=await showKjv(page,'genesis',1,6);
  const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await row.locator('[data-word-study-term="firmament"]').press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Hebrew, token 4$/);
  await gold.tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['a','firmament']);
  await page.keyboard.press('Escape');

  row=await showKjv(page,'daniel',2,25);
  const found=row.locator('[data-word-study-term="found"]');
  await found.press('Enter');
  await expect(gold).toHaveAttribute('aria-label',/Aramaic, token 12$/);
  await gold.tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['I','have','found']);
  await page.keyboard.press('Escape');
  await expect(found).toBeFocused();
});

test('three positioned witnesses establish the exact Hebrew ownership and context of a man',async({page})=>{
  await page.goto('/');
  const row=await showKjv(page,'genesis',2,24);
  const selected=row.locator('[data-word-study-term="man"]');
  await selected.press('Enter');
  const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await expect(gold).toHaveAttribute('aria-label',/Hebrew, token 4$/);
  await expect(page.locator('#wordStudyDefinition')).toContainText('forming a new household');
  await gold.tap();
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['a','man']);
  await page.locator('#wordStudyClose').tap();
  await expect(selected).toBeFocused();
});
