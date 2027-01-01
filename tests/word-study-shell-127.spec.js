'use strict';
const {test,expect}=require('@playwright/test');
for(const height of [300,844])test('startup retains unchanged JavaScript ceiling and zero eager alignment requests at height '+height,async({page})=>{
 await page.setViewportSize({width:390,height});await page.goto('/?study-packages=127');await page.waitForTimeout(1500);
 const r=await page.evaluate(()=>{const rows=performance.getEntriesByType('resource');return{decodedJavaScript:rows.filter(r=>r.initiatorType==='script').reduce((n,r)=>n+r.decodedBodySize,0),eagerAlignment:rows.filter(r=>/\/data\/word-study\/(?:alignment|chapter-packages)\//.test(r.name)).length};});
 expect(r.decodedJavaScript).toBeGreaterThan(0);expect(r.decodedJavaScript).toBeLessThanOrEqual(290914);expect(r.eagerAlignment).toBe(0);await test.info().attach('startup.json',{body:JSON.stringify(r),contentType:'application/json'});
});
test('new WEB definitions, suffix grammar and Greek grammar preserve exact native gold, keyboard and reverse selection',async({page})=>{
 await page.goto('/?study-packages=127');
 for(const[book,chapter,verse,term,position,meaning]of [['leviticus',13,6,'clothes',18,/clothing|clothes/],['2-kings',8,5,'her',19,/third-person singular/],['john',17,26,'be',16,/being|existence/]]){
  await page.evaluate(async c=>{await initializeBibleExperience();await changeTranslation('web');await navigateReaderToPassage(c.book,c.chapter,c.verse)},{book,chapter,verse});
  const w=page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').first();await w.press('Enter');
  const panel=page.locator('#wordStudyPanel'),gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');await expect(gold).toHaveCount(1);expect(await gold.getAttribute('data-original-language-token-index')).toBe(String(position));await expect(panel).toContainText(meaning);await expect(panel).toHaveAttribute('aria-labelledby','wordStudyHeading');await expect(page.locator('#wordStudyHeading')).toBeFocused();
  await gold.press('Enter');expect(await page.locator('#readerContent [data-aligned="true"]').count()).toBeGreaterThan(0);await page.keyboard.press('Escape');await expect(w).toBeFocused();
 }
});
