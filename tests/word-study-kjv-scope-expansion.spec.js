'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});

async function verse(page,chapter,number,book='1-corinthians'){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(args=>navigateReaderToPassage(...args),[book,chapter,number])).toBe(true);
  const row=page.locator('#readerContent [data-translation-id="kjv"][data-verse-number="'+number+'"]');
  await expect(row).toHaveAttribute('data-book-id',book);
  await expect(row).toHaveAttribute('data-chapter',String(chapter));
  return row;
}

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

test('the proper gift has one Greek owner, a KJV context definition and a warm offline replay',async({page,context})=>{
  const alignmentRequests=[];
  page.on('request',request=>{if(request.url().includes('/alignment/'))alignmentRequests.push(request.url());});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const row=await verse(page,7,7);
  const proper=row.locator('[data-word-study-term="proper"]');
  const panel=page.locator('#wordStudyPanel');
  const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  expect(alignmentRequests).toEqual([]);
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  await proper.tap();
  await expect(gold).toHaveAttribute('aria-label',/Greek, token 11$/);
  await expect(page.locator('#wordStudyDefinition')).toContainText('belonging particularly');
  await expect(page.locator('#wordStudySource')).toContainText(/^Scripture context/);
  await gold.tap();
  await expect(panel.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['his','proper']);
  await panel.locator('#wordStudyClose').tap();
  await expect(panel).toBeHidden();
  await expect(proper).toBeFocused();

  await context.setOffline(true);
  try{
    await page.reload();
    await verse(page,7,7);
    await proper.press('Enter');
    await expect(gold).toHaveAttribute('aria-label',/Greek, token 11$/);
    await expect(page.locator('#wordStudyDefinition')).toContainText('belonging particularly');
  }finally{
    await context.setOffline(false);
  }
});

test('the revealed message identifies to as part of the Greek indirect object',async({page})=>{
  await page.goto('/');
  const row=await verse(page,14,30);
  const to=row.locator('[data-word-study-term="to"]');
  await to.press('Enter');
  const greek=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await expect(greek).toHaveAttribute('aria-label',/Greek, token 3$/);
  await expect(page.locator('#wordStudyDefinition')).toContainText('receives what is revealed');
  await expect(page.locator('#wordStudySource')).toHaveText('Scripture grammar · Greek');
  await greek.tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['to','another']);
  await page.keyboard.press('Escape');
  await expect(to).toBeFocused();
});

test('the divine name retains scoped Hebrew gold highlighting on a constrained connection',async({page,context})=>{
  const alignmentRequests=[];
  page.on('request',request=>{if(request.url().includes('/alignment/'))alignmentRequests.push(request.url());});
  await page.goto('/');
  const row=await verse(page,7,1,'exodus');
  const lord=row.locator('[data-word-study-term="lord"]').filter({hasText:/^LORD$/});
  const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',{
    offline:false,latency:120,downloadThroughput:800000,uploadThroughput:400000
  });
  try{
    expect(alignmentRequests).toEqual([]);
    for(const run of ['cold','warm']){
      const start=await page.evaluate(()=>performance.now());
      await lord.press('Enter');
      await expect(gold).toHaveAttribute('aria-label',/Hebrew, token 2$/);
      await expect(page.locator('#wordStudyDefinition')).toContainText('YHWH');
      const sample=await page.evaluate(start=>{
        const data=performance.getEntriesByType('resource').filter(row=>row.name.includes('/alignment/'));
        return {ms:performance.now()-start,requests:data.length,decoded:data.reduce((n,row)=>n+row.decodedBodySize,0)};
      },start);
      console.log('Shell 98 constrained '+run,JSON.stringify(sample));
      await gold.tap();
      await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('LORD');
      await page.keyboard.press('Escape');
      await expect(lord).toBeFocused();
    }
  }finally{
    await cdp.detach();
  }
});

test('Corinthians direct address keeps supplied ye outside the Greek group',async({page})=>{
  await page.goto('/');
  const row=await verse(page,6,11,'2-corinthians');
  const address=row.locator('[data-word-study-term="o"]');
  await address.press('Enter');
  const greek=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await expect(greek).toHaveAttribute('aria-label',/Greek, token 7$/);
  await expect(page.locator('#wordStudySource')).toHaveText('Scripture grammar · Greek');
  await expect(page.locator('#wordStudyDefinition')).toContainText('marks direct address');
  await greek.tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['O','Corinthians']);
});

test.describe('delayed alignment script',()=>{
  test.use({serviceWorkers:'block'});

  test('a cold Aramaic selection still aligns when the native chapter arrives first',async({page})=>{
    let releaseAlignment;
    const alignmentGate=new Promise(resolve=>{releaseAlignment=resolve;});
    await page.route('**/js/word-study/alignment.js',async route=>{
      await alignmentGate;
      await route.continue();
    });
    try{
      await page.goto('/');
      const row=await verse(page,2,8,'daniel');
      const native=page.waitForResponse('**/data/word-study/original-language/daniel/2.json');
      await row.locator('[data-word-study-term="know"]').press('Enter');
      const response=await native;
      expect(response.ok()).toBe(true);
      await response.finished();
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      await expect(page.locator('#wordStudyWord')).toHaveText('know');
      expect(await page.evaluate(()=>typeof window.WordStudyAlignment)).toBe('undefined');
    }finally{
      releaseAlignment();
    }
    const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
    await expect(gold).toHaveAttribute('aria-label',/Aramaic, token 6$/);
    await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
    await gold.tap();
    await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toContainText('know');
    await page.keyboard.press('Escape');
    await expect(page.locator('#readerContent [data-verse-number="8"] [data-word-study-term="know"]')).toBeFocused();
  });
});
