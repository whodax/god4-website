'use strict';
const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:760},hasTouch:true});

test('Shell 140 retained John chapter preserves witness boundaries after offline reload',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('dra')).ok)).toBe(true);
  async function check(){
    await page.evaluate(async()=>{
      await initializeBibleExperience();
      await changeTranslation('dra');
      await navigateReaderToPassage('john',11,57);
    });
    const word=page.locator('#readerContent [data-verse-number="57"] [data-word-study-term="tell"]').first();
    await word.press('Enter');
    const latin=page.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token indicet,/});
    await expect(latin).toHaveAttribute('data-aligned','true');
    await expect(page.getByRole('button',{name:/token apprehendant,/})).toBeVisible();
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]')).toHaveText(['indicet']);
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

for(const [book,chapter,verse,term,latin,unlinked,uncertain] of [
  ['john',15,6,'branch','palmes','mittent','case'],
  ['1-chronicles',15,28,'trumpets','tubis','buccinæ','comet'],
  ['2-samuel',8,18,'sons','filii','sacerdotes','princes'],
  ['leviticus',23,11,'lift','elevabit','fasciculum','shed']
])test('Shell 140 book '+book+' '+chapter+':'+verse+' keeps disputed readings outside gold',async({page,context})=>{
  await page.goto('/');
  await open(page,'dra',book,chapter,verse);
  // Original-language records can render while the Catholic index is still in flight.
  await expect(page.locator('#wordStudyOriginalTokens button[lang="la"]').first()).toBeVisible();
  await page.keyboard.press('Escape');
  const word=t=>page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+t+'"]').first();
  const source=t=>page.locator('#wordStudyOriginalTokens button[lang="la"]').filter({hasText:new RegExp('^'+t+'$')});
  await context.setOffline(true);
  await word(term).press('Enter');
  await expect(source(latin)).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token /);
  await expect(source(latin)).toHaveAttribute('data-aligned','true');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]:not([lang=la])')).toHaveCount(0);
  await source(latin).press('Enter');
  await expect(word(term)).toHaveAttribute('data-aligned','true');
  await expect(source(unlinked)).toBeVisible();
  await expect(source(unlinked)).not.toHaveAttribute('data-aligned','true');
  await source(unlinked).press('Enter');
  await expect(page.locator('#readerContent [data-aligned=true]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(word(term)).toBeFocused();
  if(uncertain){
    await word(uncertain).press('Enter');
    await expect(source(unlinked)).toBeVisible();
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]')).toHaveCount(0);
  }
});

async function open(page,edition,book,chapter,verse){
  await page.evaluate(async p=>{
    await initializeBibleExperience();
    await changeTranslation(p.edition);
    await navigateReaderToPassage(p.book,p.chapter,p.verse);
  },{edition,book,chapter,verse});
  const word=page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term]').first();
  await word.press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
  return word;
}
