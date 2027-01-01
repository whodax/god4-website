'use strict';
const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:760},hasTouch:true});

test('Shell 143 retained Genesis chapter preserves witness boundaries after offline reload',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('dra')).ok)).toBe(true);
  async function check(){
    await page.evaluate(async()=>{
      await initializeBibleExperience();
      await changeTranslation('dra');
      await navigateReaderToPassage('genesis',5,32);
    });
    const word=page.locator('#readerContent [data-verse-number="32"] [data-word-study-term="sem"]').first();
    await word.press('Enter');
    const latin=page.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token Sem, token [0-9]+ at GEN 5 31$/});
    await expect(latin).toHaveAttribute('data-aligned','true');
    await expect(page.getByRole('button',{name:/token Cham,/})).toBeVisible();
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]')).toHaveText(['Sem']);
    await expect(latin).toHaveAttribute('dir','ltr');
    await expect(page.locator('#wordStudyOriginalTokens button[dir=rtl]').first()).toHaveAccessibleName(/^Hebrew — Original Language/);
    await latin.press('Enter');
    await expect(word).toHaveAttribute('data-aligned','true');
    await page.keyboard.press('Escape');
    await expect(word).toBeFocused();
  }
  await check();
  await context.setOffline(true);
  try{await page.reload();await check();}finally{await context.setOffline(false);}
});

for (const [book,chapter,verse,term,token,expected,reference] of [
  ['numbers',4,5,'tabernacle','tabernaculum',['tabernaculum','fœderis'],'NUM 4 4'],
  ['exodus',14,20,'behind','tergum',['post','tergum'],'EXO 14 19']
]) test('Shell 143 '+book+' isolates the Latin phrase and restores focus',async({page})=>{
  await page.goto('/');
  await page.evaluate(async([book,chapter,verse])=>{
    await initializeBibleExperience();
    await changeTranslation('dra');
    await navigateReaderToPassage(book,chapter,verse);
  },[book,chapter,verse]);
  const row=page.locator('#readerContent [data-verse-number="'+verse+'"]');
  const word=row.locator('[data-word-study-term="'+term+'"]').first();
  await word.press('Enter');
  const source=page.locator('#wordStudyOriginalTokens');
  await expect(source.locator('[data-aligned=true]')).toHaveText(expected);
  const latin=source.getByRole('button',{name:new RegExp('^Latin — Translation Witness · Clementine Vulgate, token '+token+', token [0-9]+ at '+reference+'$')});
  await expect(latin).toHaveAttribute('dir','ltr');
  await latin.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
});
