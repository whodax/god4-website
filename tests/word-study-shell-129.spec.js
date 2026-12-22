'use strict';
const {test,expect}=require('@playwright/test');

const repeated={book:'1-kings',chapter:7,verse:15,term:'cubits',occurrence:0,start:53,position:'7',definition:/unit of length/i};
const article={book:'matthew',chapter:3,verse:10,term:'the',occurrence:1,start:24,position:'6',definition:/marks the following expression as definite/i};

async function study(page,passage) {
  await page.evaluate(async p=>{
    await initializeBibleExperience();
    await changeTranslation('web');
    await navigateReaderToPassage(p.book,p.chapter,p.verse);
  },passage);
  const verse=page.locator('#readerContent [data-verse-number="'+passage.verse+'"]');
  const word=verse.locator('[data-word-study-term="'+passage.term+'"]').nth(passage.occurrence);
  await word.press('Enter');
  await expect(word).toHaveAttribute('data-word-study-start',String(passage.start));
  const panel=page.locator('#wordStudyPanel'), gold=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await expect(panel).toHaveAttribute('aria-labelledby','wordStudyHeading');
  await expect(page.locator('#wordStudyHeading')).toBeFocused();
  await expect(panel).toContainText(passage.definition);
  await expect(gold).toHaveCount(1);
  await expect(gold).toHaveAttribute('data-original-language-token-index',passage.position);
  await gold.press('Enter');
  await expect(word).toHaveAttribute('data-aligned','true');
  await expect(verse.locator('[data-word-study-term="'+passage.term+'"][data-aligned="true"]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
}

for(const height of [300,844]) test('Shell 129 startup stays within budget at '+height+'px',async({page})=>{
  await page.setViewportSize({width:390,height});
  await page.goto('/?study-packages=129');
  await page.waitForTimeout(1500);
  const perf=await page.evaluate(()=>{
    const resources=performance.getEntriesByType('resource');
    return {decoded:resources.filter(r=>r.initiatorType==='script').reduce((n,r)=>n+r.decodedBodySize,0),
      eager:resources.filter(r=>/\/data\/word-study\/(?:alignment|chapter-packages)\//.test(r.name)).length};
  });
  expect(perf.decoded).toBeGreaterThan(0);
  expect(perf.decoded).toBeLessThanOrEqual(290914);
  expect(perf.eager).toBe(0);
  await test.info().attach('startup.json',{body:JSON.stringify(perf),contentType:'application/json'});
});

test('positional WEB additions bind only the selected repeated occurrence with accessible reverse selection',async({page})=>{
  await page.goto('/?study-packages=129');
  await study(page,repeated);
  await study(page,article);
});

test('retained positional WEB additions retain exact definitions, keyboard focus and reverse gold offline',async({page,context})=>{
  await page.goto('/?study-packages=129');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('web')).ok)throw Error('Retain WEB');});
  await study(page,repeated);
  await study(page,article);
  await context.setOffline(true);
  try{
    await page.reload();
    await study(page,repeated);
    await study(page,article);
  }finally{await context.setOffline(false);}
});
