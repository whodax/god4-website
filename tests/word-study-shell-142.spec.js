'use strict';
const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:760},hasTouch:true});

test('Shell 142 retained Luke chapter preserves witness boundaries after offline reload',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('dra')).ok)).toBe(true);
  async function check(){
    await page.evaluate(async()=>{
      await initializeBibleExperience();
      await changeTranslation('dra');
      await navigateReaderToPassage('luke',16,27);
    });
    const word=page.locator('#readerContent [data-verse-number="27"] [data-word-study-term="five"]').first();
    await word.press('Enter');
    const latin=page.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token quinque,/});
    await expect(latin).toHaveAttribute('data-aligned','true');
    await expect(page.getByRole('button',{name:/token patris,/})).toBeVisible();
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]')).toHaveText(['habeo','enim','quinque','fratres']);
    await expect(latin).toHaveAttribute('dir','ltr');
    await expect(page.locator('#wordStudyOriginalTokens button[lang=grc]').first()).toHaveAccessibleName(/^Greek — Original Language/);
    await latin.press('Enter');
    await expect(word).toHaveAttribute('data-aligned','true');
    await page.keyboard.press('Escape');
    await expect(word).toBeFocused();
  }
  await check();
  await context.setOffline(true);
  try{await page.reload();await check();}finally{await context.setOffline(false);}
});

test('Shell 142 Samuel distinguishes the royal address from the pursuit question',async({page})=>{
  await page.goto('/');
  await page.evaluate(async()=>{
    await initializeBibleExperience();
    await changeTranslation('dra');
    await navigateReaderToPassage('1-samuel',24,14);
  });
  const word=page.locator('#readerContent [data-verse-number="14"] [data-word-study-term="king"]').first();
  await word.press('Enter');
  const source=page.locator('#wordStudyOriginalTokens');
  const latin=source.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token rex,/});
  await expect(latin).toHaveAttribute('dir','ltr');
  await expect(source.locator('[data-aligned=true]')).toHaveText(['rex','Israël']);
  await expect(latin).toHaveAccessibleName(/token rex, token 3 at 1SA 24 15$/);
  await expect(source.locator('button:not([lang=la])')).toHaveCount(0);
  await latin.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
  await page.evaluate(()=>navigateReaderToPassage('1-samuel',3,14));
  const uncertain=page.locator('#readerContent [data-verse-number="14"] [data-word-study-term="hell"]').first();
  await uncertain.press('Enter');
  const hebrew=source.locator('button[dir=rtl]').first();
  await expect(hebrew).toHaveAccessibleName(/^Hebrew — Original Language/);
  const heli=source.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token Heli,/});
  await expect(heli).toBeVisible();
  await expect(source.locator('[data-aligned=true]')).toHaveCount(0);
  await heli.press('Enter');
  await expect(page.locator('#readerContent [data-aligned=true]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(uncertain).toBeFocused();
});

for (const [book,chapter,verse,term,token,expected,reference] of [
  ['2-chronicles',4,4,'cast','fusiles',['Boves','autem','erant','fusiles'],'2CH 4 3'],
  ['deuteronomy',32,52,'give','dabo',['quam','ego','dabo','filiis','Israël'],'DEU 32 52']
]) test('Shell 142 '+book+' isolates the Latin phrase and restores focus',async({page})=>{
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
  if(book==='deuteronomy'){
    const enter=row.locator('[data-word-study-term="enter"]').first();
    await expect(enter).not.toHaveAttribute('data-aligned','true');
    await source.getByRole('button',{name:/token ingredieris,/}).press('Enter');
    await expect(enter).toHaveAttribute('data-aligned','true');
    await expect(word).not.toHaveAttribute('data-aligned','true');
  }
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
});
