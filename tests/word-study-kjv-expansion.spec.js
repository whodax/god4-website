'use strict';

const {test,expect}=require('@playwright/test');

const base='/data/word-study/alignment/kjv-expansion/';
const options={viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow'};
test.use(options);

async function selectKjv(page,book,chapter,verse){
  await page.evaluate(async({book,chapter,verse})=>{
    await initializeBibleExperience();
    await changeTranslation('kjv');
    await navigateReaderToPassage(book,chapter,verse);
  },{book,chapter,verse});
}

test('Shell 89 KJV uses a lazy Hebrew chapter, preserves dark-mode focus and works offline',async({page,context})=>{
  const requests=[];
  page.on('request',request=>requests.push(new URL(request.url()).pathname));
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok) throw Error('KJV could not be retained');});
  await selectKjv(page,'genesis',1,4);
  expect(requests.filter(url=>url.startsWith(base))).toEqual([]);
  if(await page.locator('html').getAttribute('data-theme')!=='dark') await page.locator('[data-theme-toggle]').click();
  const word=page.locator('#readerContent [data-verse-number="4"] [data-word-study-term="darkness"]');
  await word.press('Enter');
  const aligned=page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
  await expect(aligned).toHaveText(/חֹ/);
  expect(requests.filter(url=>url.startsWith(base))).toEqual([base+'index.json',base+'genesis/1.json']);
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
  await context.setOffline(true);
  try{
    await page.reload();
    await selectKjv(page,'genesis',1,4);
    await word.press('Enter');
    await expect(aligned).toHaveText(/חֹ/);
  }finally{
    await context.setOffline(false);
  }
});

test('Shell 89 shows shared Greek scope for the second that in 2 John',async({page})=>{
  await page.goto('/');
  await selectKjv(page,'2-john',1,8);
  const row=page.locator('#readerContent [data-verse-number="8"]');
  await row.locator('[data-word-study-term="that"]').last().press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveText('ινα');
  await page.keyboard.press('Escape');
  await selectKjv(page,'2-john',1,5);
  await page.locator('#readerContent [data-verse-number="5"] [data-word-study-term="wrote"]').press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveText('γραφων');
});

test('Shell 89 links tabernacle to its KJV passage definition without leaking evidence into WEB',async({page})=>{
  const requests=[];
  page.on('request',request=>requests.push(new URL(request.url()).pathname));
  await page.goto('/');
  await selectKjv(page,'leviticus',8,10);
  const verse=page.locator('#readerContent [data-verse-number="10"]');
  await verse.locator('[data-word-study-term="tabernacle"]').press('Enter');
  const definition=page.locator('#wordStudyDefinition');
  await expect(definition).toContainText('The portable sanctuary');
  await expect(page.locator('#wordStudyAlignmentStatus')).toContainText('CrossWire KJV English and Berean phrase agreement');
  await page.keyboard.press('Escape');
  const kjvRequests=requests.filter(url=>url.startsWith(base));
  expect(kjvRequests).toEqual([base+'index.json',base+'leviticus/8.json']);
  await page.evaluate(async()=>{
    await changeTranslation('web');
    await navigateReaderToPassage('leviticus',8,10);
  });
  await verse.locator('[data-word-study-term="tabernacle"]').press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
  await expect(page.locator('#wordStudyAlignmentStatus')).not.toContainText('CrossWire KJV English');
  await expect(definition).not.toContainText('The portable sanctuary');
  expect(requests.filter(url=>url.startsWith(base))).toEqual(kjvRequests);
});
