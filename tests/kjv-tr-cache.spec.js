'use strict';

const {test,expect}=require('@playwright/test');

test('Word Study keeps all nineteen catalog indexes and forty chapter or witness entries',async({page})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  const state=await page.evaluate(async()=>{
    const web='/data/word-study/alignment/web/',tr='/data/word-study/alignment/kjv-tr/';
    const editions='/data/word-study/alignment/editions/',corpus='/data/word-study/alignment/corpus/';
    const scrivener='/data/word-study/alignment/kjv-scrivener/';
    const extensions='/data/word-study/alignment/extensions/';
    const load=async path=>(await fetch(path)).json();
    await load(tr+'index.json');
    await load(editions+'index.json');
    await load(corpus+'index.json');
    await load(scrivener+'index.json');
    await load(extensions+'index.json');
    const continuations='/data/word-study/alignment/continuations/';
    await load(continuations+'index.json');
    const growth='/data/word-study/alignment/growth/';
    await load(growth+'index.json');
    const completion='/data/word-study/alignment/kjv-completion/';
    await load(completion+'index.json');
    const expansion='/data/word-study/alignment/kjv-expansion/';
    await load(expansion+'index.json');
    const advancement='/data/word-study/alignment/kjv-advancement/';
    await load(advancement+'index.json');
    const convergence='/data/word-study/alignment/kjv-convergence/';
    await load(convergence+'index.json');
    const completion92='/data/word-study/alignment/kjv-corpus-completion/';
    await load(completion92+'index.json');
    const anchored='/data/word-study/alignment/kjv-anchored/';
    await load(anchored+'index.json');
    const morphology='/data/word-study/alignment/kjv-morphology/';
    await load(morphology+'index.json');
    const phrases='/data/word-study/alignment/kjv-phrases/';
    await load(phrases+'index.json');
    const residual='/data/word-study/alignment/kjv-residual/';
    await load(residual+'index.json');
    const scopes='/data/word-study/alignment/kjv-scopes/';
    await load(scopes+'index.json');
    const scopeExpansion='/data/word-study/alignment/kjv-scope-expansion/';
    await load(scopeExpansion+'index.json');
    const catalog=await load(web+'index.json');
    const urls=Object.entries(catalog).flatMap(([book,chapters])=>chapters.map(chapter=>web+book+'/'+chapter+'.json')).slice(0,50);
    for(const url of urls) await load(url);
    const cache=await caches.open('god4-word-study-data-v1');
    const paths=(await cache.keys()).map(request=>new URL(request.url).pathname);
    return {count:paths.length,scopeExpansion:paths.includes(scopeExpansion+'index.json'),scopes:paths.includes(scopes+'index.json'),residual:paths.includes(residual+'index.json'),phrases:paths.includes(phrases+'index.json'),morphology:paths.includes(morphology+'index.json'),anchored:paths.includes(anchored+'index.json'),web:paths.includes(web+'index.json'),tr:paths.includes(tr+'index.json'),
      editions:paths.includes(editions+'index.json'),corpus:paths.includes(corpus+'index.json'),
      scrivener:paths.includes(scrivener+'index.json'),extensions:paths.includes(extensions+'index.json'),continuations:paths.includes(continuations+'index.json'),growth:paths.includes(growth+'index.json'),completion:paths.includes(completion+'index.json'),expansion:paths.includes(expansion+'index.json'),advancement:paths.includes(advancement+'index.json'),convergence:paths.includes(convergence+'index.json'),completion92:paths.includes(completion92+'index.json'),evicted:!paths.includes(urls[0])};
  });
  expect(state).toEqual({count:59,scopeExpansion:true,scopes:true,residual:true,phrases:true,morphology:true,anchored:true,web:true,tr:true,editions:true,corpus:true,scrivener:true,extensions:true,continuations:true,growth:true,completion:true,expansion:true,advancement:true,convergence:true,completion92:true,evicted:true});
});

test.use({serviceWorkers:'allow'});


test('KJV supplied words remain outside Textus Receptus groups and contextual definitions follow the verified verb',async({page})=>{
  await page.goto('/');
  await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('kjv');await navigateReaderToPassage('matthew',1,6);});
  const verse=page.locator('#readerContent [data-verse-number="6"]');
  const wife=verse.locator('i [data-word-study-term="wife"]');
  await wife.press('Enter');
  await expect(page.locator('#wordStudyOriginalIntro')).toContainText('Greek words from the Textus Receptus.');
  await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('Exact word alignment is unavailable');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(wife).toBeFocused();
  await verse.locator('[data-word-study-term="begat"]').first().press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toHaveText('Became the father of the person named next in this genealogy.');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveText('εγεννησεν');
});
