'use strict';
const {test,expect}=require('@playwright/test');
test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});
async function navigate(page,book,chapter,verse){
 expect(await page.evaluate(async({book,chapter,verse})=>{await initializeBibleExperience();await changeTranslation('kjv');return await navigateReaderToPassage(book,chapter,verse);},{book,chapter,verse})).toBe(true);
 const row=page.locator('#readerContent [data-verse-number="'+verse+'"]');
 await expect(row).toHaveAttribute('data-book-id',book);
 await expect(row).toHaveAttribute('data-chapter',String(chapter));
 return row;
}
const aligned=page=>page.locator('#wordStudyOriginalTokens [data-aligned="true"]');

test('1 Thessalonians 5:3 distinguishes the woman from the plural subject and retains the repair offline',async({page,context})=>{
 const requests=[];page.on('request',r=>requests.push(new URL(r.url()).pathname));
 await page.addInitScript(()=>{if(sessionStorage.getItem('shell93'))return;sessionStorage.setItem('shell93','1');localStorage.setItem('god4.translation','kjv');localStorage.setItem('god4.theme','dark');localStorage.setItem('god4.reader.position',JSON.stringify({bookId:'1-thessalonians',chapter:5,verse:3}));});
 await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok)throw Error('KJV retention failed');});
 expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
 expect(requests.filter(url=>url.startsWith('/data/word-study/alignment/kjv-anchored/'))).toEqual([]);
 const verse=page.locator('#readerContent [data-verse-number="3"]');
 const woman=verse.locator('[data-word-study-term="woman"]');
 await woman.press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','17');
 await aligned(page).tap();
 await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['a','woman']);
 await page.keyboard.press('Escape');await expect(woman).toBeFocused();
 await verse.locator('[data-word-study-term="they"]').last().press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','21');
 await aligned(page).tap();
 await expect(page.locator('#wordStudyVerse [data-aligned="true"]')).toHaveText(['they','shall','escape']);
 await page.keyboard.press('Escape');
 await context.setOffline(true);
 try{await page.reload();expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);await woman.press('Enter');await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','17');}
 finally{await context.setOffline(false);}
});

test('Acts 8:37 preserves the dedicated manuscript variant and both grammatical correspondences',async({page})=>{
 await page.goto('/');const verse=await navigate(page,'acts',8,37);
 await verse.locator('[data-word-study-term="and"]').last().press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','11');
 await page.keyboard.press('Escape');
 await verse.locator('[data-word-study-term="that"]').press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','19');
 await expect(page.locator('#wordStudyVerse')).toContainText('I believe that Jesus Christ is the Son of God.');
});

test('Revelation 7:6 recovers the numeral and tribal name while withholding the absent participle',async({page})=>{
 await page.goto('/');const verse=await navigate(page,'revelation',7,6);
 await verse.locator('[data-word-study-term="aser"]').press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','2');
 await page.keyboard.press('Escape');
 await verse.locator('[data-word-study-term="twelve"]').first().press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','3');
 await page.keyboard.press('Escape');
 await verse.locator('[data-word-study-term="sealed"]').first().press('Enter');
 await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('Exact word alignment is unavailable');
 await expect(aligned(page)).toHaveCount(0);
 await page.keyboard.press('Escape');
 await expect(verse.locator('i')).toContainText(['were','were','were']);
});

test('new Hebrew local scope preserves negation and the new letter-specific definition requires the Greek verb',async({page})=>{
 await page.goto('/');const verse=await navigate(page,'genesis',3,19);
 await verse.locator('[data-word-study-term="bread"]').press('Enter');
 await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','3');
 await page.keyboard.press('Escape');
 const letter=await navigate(page,'1-thessalonians',4,18);
 await letter.locator('[data-word-study-term="comfort"]').press('Enter');
 await expect(page.locator('#wordStudyDefinition')).toHaveText('To encourage and strengthen one another with the hope described in this passage.');
 await expect(aligned(page)).toHaveCount(1);
});
