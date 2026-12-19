'use strict';
const {test,expect}=require('@playwright/test');

for(const height of [300,844])test('startup JavaScript and lazy alignment at '+height+'px',async({page})=>{
  await page.setViewportSize({width:390,height});
  await page.goto('/?study-packages=128');
  await page.waitForTimeout(1500);
  const report=await page.evaluate(()=>{
    const rows=performance.getEntriesByType('resource');
    return {decodedJavaScript:rows.filter(r=>r.initiatorType==='script').reduce((n,r)=>n+r.decodedBodySize,0),
      eager:rows.filter(r=>/\/data\/word-study\/(?:alignment|chapter-packages)\//.test(r.name)).length};
  });
  expect(report.decodedJavaScript).toBeGreaterThan(0);
  expect(report.decodedJavaScript).toBeLessThanOrEqual(290914);
  expect(report.eager).toBe(0);
  await test.info().attach('startup.json',{body:JSON.stringify(report),contentType:'application/json'});
});

async function navigate(page,passage){
  await page.evaluate(async ({book,chapter,verse,edition})=>{
    await initializeBibleExperience();
    await changeTranslation(edition);
    await navigateReaderToPassage(book,chapter,verse);
  },passage);
}

const havilah={book:'genesis',chapter:2,verse:11,edition:'web',word:'havilah',position:'8',definition:/Pishon River/};
const fear={book:'hebrews',chapter:2,verse:15,edition:'web',word:'fear',position:'4',definition:/Dread or apprehension/};
async function openWord(page,p){
  await navigate(page,p);
  const word=page.locator('#readerContent [data-verse-number="'+p.verse+'"] [data-word-study-term="'+p.word+'"]').first();
  await word.press('Enter');
  await expect(page.locator('#wordStudyPanel')).toBeVisible();
  return word;
}
async function confirm(page,p,reverse=false) {
  const word=await openWord(page,p),panel=page.locator('#wordStudyPanel');
  const gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await expect(gold).toHaveCount(1);
  await expect(gold).toHaveAttribute('data-original-language-token-index',p.position);
  await expect(panel).toContainText(p.definition);
  await expect(panel).toHaveAttribute('aria-labelledby','wordStudyHeading');
  await expect(page.locator('#wordStudyHeading')).toBeFocused();
  if(reverse){
    await gold.press('Enter');
    await expect(word).toHaveAttribute('data-aligned','true');
  }
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
}

test('WEB Hebrew and Greek additions provide definitions, exact gold and accessible reverse selection',async({page})=>{
  await page.goto('/?study-packages=128');
  await confirm(page,havilah,true);
  await confirm(page,fear,true);
  await openWord(page,{...fear,edition:'asv'});
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(0);
});

test('retained WEB compact packages provide both new explanations after an offline reload',async({page,context})=>{
  await page.goto('/?study-packages=128');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('web')).ok)throw Error('Retain WEB');});
  await confirm(page,havilah);
  await confirm(page,fear);
  await context.setOffline(true);
  try{
    await page.reload();
    await confirm(page,havilah);
    await confirm(page,fear);
  }finally{await context.setOffline(false);}
});
