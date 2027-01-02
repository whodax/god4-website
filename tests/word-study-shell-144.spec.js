'use strict';
const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:760},hasTouch:true});

test('Shell 144 retained Isaiah chapter preserves witness boundaries after offline reload',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('dra')).ok)).toBe(true);
  async function check(){
    await page.evaluate(async()=>{
      await initializeBibleExperience();
      await changeTranslation('dra');
      await navigateReaderToPassage('isaiah',45,26);
    });
    const word=page.locator('#readerContent [data-verse-number="26"] [data-word-study-term="justified"]').first();
    await word.press('Enter');
    const latin=page.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token justificabitur, token [0-9]+ at ISA 45 25$/});
    await expect(latin).toHaveAttribute('data-aligned','true');
    await expect(page.getByRole('button',{name:/token laudabitur,/})).toBeVisible();
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]')).toHaveText(['justificabitur']);
    await expect(latin).toHaveAttribute('dir','ltr');
    // The Hebrew provider has no verified address for Reader Isaiah 45:26.
    await expect(page.locator('#wordStudyOriginalTokens button[dir=rtl]')).toHaveCount(0);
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
  ['ezekiel',36,26,'stony','lapideum',['cor','lapideum'],'EZK 36 26'],
  ['ezekiel',37,9,'winds','ventis',['A','quatuor','ventis'],'EZK 37 9']
]) test('Shell 144 '+book+' '+chapter+':'+verse+' isolates the Latin phrase and restores focus',async({page})=>{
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
  const hebrew=source.locator('button[dir=rtl]').first();
  await expect(hebrew).toHaveAccessibleName(/^Hebrew — Original Language/);
  await expect(hebrew).toHaveAttribute('lang','he');
  const latin=source.getByRole('button',{name:new RegExp('^Latin — Translation Witness · Clementine Vulgate, token '+token+', token [0-9]+ at '+reference+'$')});
  await expect(latin).toHaveAttribute('dir','ltr');
  await latin.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
});
