'use strict';
const {test,expect}=require('@playwright/test');
test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

async function passage(page,book,chapter,verse){
 expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
 expect(await page.evaluate(({book,chapter,verse})=>navigateReaderToPassage(book,chapter,verse),{book,chapter,verse})).toBe(true);
 const row=page.locator('#readerContent [data-verse-number="'+verse+'"]');
 await expect(row).toHaveAttribute('data-book-id',book);
 await expect(row).toHaveAttribute('data-chapter',String(chapter));
 return row;
}
const english=(row,term)=>row.locator('[data-word-study-term="'+term+'"]');
const aligned=page=>page.locator('#wordStudyOriginalTokens [data-aligned="true"]');

test('Revelation has three distinct labeled participles, bidirectional selection and offline focus recovery',async({page,context})=>{
 const requests=[];
 page.on('request',request=>{if(request.url().includes('/alignment/'))requests.push(request.url());});
 await page.goto('/');
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
 await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
 const verse=await passage(page,'revelation',7,6);
 expect(requests).toEqual([]);
 expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
 const sealed=english(verse,'sealed');
 for(const [i,p] of [6,12,18].entries()){
  const word=sealed.nth(i);
  await word.press('Enter');
  const native=aligned(page);
  await expect(native).toHaveAttribute('aria-label',new RegExp('token '+p+', Scrivener 1894 alternate clause$'));
  await native.tap();
  const selections=await page.locator('#wordStudyVerse').getByText('sealed',{exact:true}).evaluateAll(nodes=>nodes.map(node=>node.dataset.aligned==='true'));
  expect(selections).toEqual([0,1,2].map(n=>n===i));
  await expect(page.locator('#wordStudyDefinition')).toContainText('God’s servants');
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
 }
 await expect(verse.locator('i')).toHaveText(['were','were','were']);
 await context.setOffline(true);
 try{
  await page.reload();
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  await sealed.nth(1).press('Enter');
  await expect(aligned(page)).toHaveAttribute('aria-label',/token 12, Scrivener 1894 alternate clause$/);
 }finally{await context.setOffline(false);}
});

test('Colossians distinguishes the two clauses and Titus shares its article for the English copula',async({page})=>{
 await page.goto('/');
 const col=await passage(page,'colossians',2,14);
 await english(col,'was').first().press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','1');
 await aligned(page).tap();
 await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['that','was']);
 await page.keyboard.press('Escape');
 await english(col,'was').last().press('Enter');
 await expect(aligned(page)).toHaveCount(2);
 await expect(aligned(page).first()).toHaveAttribute('data-original-language-token-index','7');
 await expect(aligned(page).last()).toHaveAttribute('data-original-language-token-index','8');
 await page.keyboard.press('Escape');
 const titus=await passage(page,'titus',1,1);
 await english(titus,'is').press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','14');
 await aligned(page).tap();
 await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['which','is']);
});

test('Hebrew pastureland points to the positioned noun and its contextual definition in a right-to-left panel',async({page})=>{
 await page.goto('/');
 const verse=await passage(page,'numbers',35,2);
 const word=english(verse,'suburbs');
 await word.press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','10');
 await expect(page.locator('#wordStudyOriginalTokens')).toHaveAttribute('dir','rtl');
 await expect(page.locator('#wordStudyDefinition')).toHaveText('Open land around the town, set aside for pasture and livestock.');
 await aligned(page).tap();
 // The completed review now includes the conjunction on וּ/מִגְרָשׁ.
 await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['and','suburbs']);
 await page.keyboard.press('Escape');
 await expect(word).toBeFocused();
});
