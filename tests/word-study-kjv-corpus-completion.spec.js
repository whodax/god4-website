'use strict';

const {test,expect}=require('@playwright/test');
test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow'});

test('1 John 2:5 preserves both pronoun distinctions and the repair after offline reload',async({page,context})=>{
  const requests=[];
  page.on('request',request=>requests.push(new URL(request.url()).pathname));
  const base='/data/word-study/alignment/kjv-corpus-completion/';
  const routeIndex='/data/word-study/alignment/kjv-catalog-route/index.json';
  await page.addInitScript(()=>{
    if(sessionStorage.getItem('shell92-fixture')) return;
    sessionStorage.setItem('shell92-fixture','1');
    localStorage.setItem('god4.translation','kjv');
    localStorage.setItem('god4.theme','dark');
    localStorage.setItem('god4.reader.position',JSON.stringify({bookId:'1-john',chapter:2,verse:5}));
  });
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok) throw Error('KJV download failed');});
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(requests.filter(path=>path===routeIndex||path.startsWith(base))).toEqual([]);
  const verse=page.locator('#readerContent [data-verse-number="5"]');
  const english=term=>verse.locator('[data-word-study-term="'+term+'"]');
  const greek=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await english('him').first().press('Enter');
  await expect(greek).toHaveText('τουτω');
  await expect(greek).toHaveAttribute('data-original-language-token-index','9');
  await page.keyboard.press('Escape');
  await english('him').last().press('Enter');
  await expect(greek).toHaveText('αυτω');
  await expect(greek).toHaveAttribute('data-original-language-token-index','20');
  await greek.tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('him');
  await page.keyboard.press('Escape');
  await expect(english('him').last()).toBeFocused();
  await english('hereby').press('Enter');
  await expect(greek).toHaveCount(2);
  await expect(greek.last()).toHaveAttribute('data-original-language-token-index','16');
  await page.keyboard.press('Escape');
  await english('we').last().press('Enter');
  await expect(greek).toHaveText('εσμεν');
  expect(requests.filter(path=>path===routeIndex||path.startsWith(base))).toEqual([routeIndex,base+'1-john/2.json']);
  await context.setOffline(true);
  try{
    await page.reload();
    expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
    await english('him').last().press('Enter');
    await expect(greek).toHaveText('αυτω');
  }finally{
    await context.setOffline(false);
  }
});

test('Matthew 16:13 keeps the installed Caesarea spelling and highlights the positioned Greek',async({page})=>{
  await page.goto('/');
  await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('kjv');await navigateReaderToPassage('matthew',16,13);});
  const word=page.locator('#readerContent [data-verse-number="13"] [data-word-study-term="caesarea"]');
  await expect(word).toHaveText('Caesarea');
  await word.press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).not.toHaveCount(0);
  await expect(page.locator('#wordStudyVerse')).toContainText('Caesarea Philippi');
});
