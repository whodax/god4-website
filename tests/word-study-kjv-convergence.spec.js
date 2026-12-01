'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow'});

test('3 John uses the alternate Scrivener conjunction and retains its Greek highlight offline',async({page,context})=>{
  const catalog='/data/word-study/alignment/kjv-convergence/';
  const routeIndex='/data/word-study/alignment/kjv-catalog-route/index.json';
  const requests=[];
  page.on('request',request=>requests.push(new URL(request.url()).pathname));
  await page.addInitScript(()=>{
    if(sessionStorage.getItem('shell91-reader')) return;
    sessionStorage.setItem('shell91-reader','set');
    localStorage.setItem('god4.translation','kjv');
    localStorage.setItem('god4.theme','dark');
    localStorage.setItem('god4.reader.position',JSON.stringify({bookId:'3-john',chapter:1,verse:11}));
  });
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok) throw Error('KJV could not be retained');});
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(requests.filter(url=>url===routeIndex||url.startsWith(catalog))).toEqual([]);
  const english=page.locator('#readerContent [data-verse-number="11"] [data-word-study-term="but"]').last();
  const greek=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await english.press('Enter');
  await expect(greek).toHaveText('δὲ');
  await expect(greek).toHaveAttribute('aria-label',/token 16, Scrivener 1894 alternate clause/);
  await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('Scrivener 1894');
  await greek.tap();
  await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText('but');
  expect(requests.filter(url=>url===routeIndex||url.startsWith(catalog))).toEqual([routeIndex,catalog+'3-john/1.json']);
  await page.keyboard.press('Escape');
  await expect(english).toBeFocused();
  await context.setOffline(true);
  try{
    await page.reload();
    expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
    await english.press('Enter');
    await expect(greek).toHaveText('δὲ');
  }finally{
    await context.setOffline(false);
  }
});

for(const viewport of [{width:320,height:844},{width:568,height:420}]){
  test('Close has a separate hit area with enlarged Word Study text at '+viewport.width+'px',async({page})=>{
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.evaluate(async()=>{
      await initializeBibleExperience();
      await changeTranslation('kjv');
      await navigateReaderToPassage('isaiah',1,1);
    });
    const word=page.locator('#readerContent [data-verse-number="1"] [data-word-study-term]').first();
    await word.press('Enter');
    const tokens=page.locator('#wordStudyOriginalTokens button');
    await expect(tokens.first()).toBeVisible();
    await page.addStyleTag({content:'#wordStudyPanel .word-study-original-token {font-size:36px !important} #wordStudyVerse{font-size:32px !important}'});
    await page.evaluate(async()=>{
      await document.fonts.ready;
      const first=document.querySelector('#wordStudyOriginalTokens button').getBoundingClientRect();
      window.scrollBy({top:first.top-readerVisibleTop()-12,behavior:'instant'});
    });
    const close=page.getByRole('button',{name:'Close Word Study panel',exact:true});
    await expect(close).toBeInViewport();
    await expect.poll(()=>page.evaluate(()=>{
      const button=document.querySelector('.word-study-floating-close').getBoundingClientRect();
      return [...document.querySelectorAll('#wordStudyOriginalTokens button,#wordStudyVerse [role="button"]')].every(token=>{
        const r=token.getBoundingClientRect();
        return r.right<=button.left||button.right<=r.left||r.bottom<=button.top||button.bottom<=r.top;
      });
    })).toBe(true);
    await tokens.first().tap();
    await expect(tokens.first()).toHaveAttribute('aria-pressed','true');
    await close.tap();
    await expect(word).toBeFocused();
  });
}
