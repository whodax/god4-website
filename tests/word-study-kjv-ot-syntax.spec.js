'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,serviceWorkers:'allow',contextOptions:{reducedMotion:'reduce'}});

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
  await page.goto('/');
});

async function passage(page,book,chapter,verse){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(reference=>navigateReaderToPassage(...reference),[book,chapter,verse])).toBe(true);
  const row=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${book}"][data-chapter="${chapter}"][data-verse-number="${verse}"]`);
  await expect(row).toBeVisible();
  return row;
}

const word=(row,term)=>row.locator(`[data-word-study-term="${term}"]`);
const panel=page=>page.locator('#wordStudyPanel');
const original=page=>panel(page).locator('#wordStudyOriginalTokens');
const gold=page=>original(page).locator('[data-aligned="true"]');
const close=page=>panel(page).locator('#wordStudyClose');

for(const [name,book,chapter,verse,term,occurrence,offset,language,positions,phrase] of [
  ['Hebrew','psalms',24,10,'glory',0,'20','Hebrew',[4,5],['King','of','glory']],
  ['Aramaic','ezra',6,5,'of',-1,'293','Aramaic',[24,25],['house','of','God']]
])test(`${name} whole-phrase ownership preserves exact forward and reverse scope`,async({page})=>{
  const row=await passage(page,book,chapter,verse), selected=word(row,term).nth(occurrence);
  await selected.tap();
  await expect(selected).toHaveAttribute('data-word-study-start',offset);
  await expect(original(page)).toHaveAttribute('dir','rtl');
  await expect(gold(page)).toHaveCount(2);
  for(const [i,token] of positions.entries()){
    await expect(gold(page).nth(i)).toHaveAttribute('aria-label',new RegExp(`${language}, token ${token}$`));
    const goldColor=await gold(page).nth(i).evaluate(element=>{
      const style=getComputedStyle(element);
      return style.backgroundColor===style.outlineColor&&style.outlineStyle==='solid';
    });
    expect(goldColor).toBe(true);
  }
  await expect(panel(page).locator('#wordStudyAlignmentStatus')).toContainText('verified correspondence for the whole phrase');
  await gold(page).first().press('Enter');
  await expect(row.locator('[data-aligned="true"]')).toHaveText(phrase);
  await close(page).tap();
  await expect(selected).toBeFocused();
});

test('Job’s presentational there has a contextual explanation with no gold owner',async({page})=>{
  const row=await passage(page,'job',1,14), selected=word(row,'there');
  await selected.press('Enter');
  await expect(selected).toHaveText('there');
  await expect(selected).toHaveAttribute('data-word-study-start','4');
  await expect(panel(page).locator('#wordStudySource')).toHaveText('Scripture context · KJV implicit rendering');
  await expect(panel(page).locator('#wordStudyDefinition')).toContainText('introduces the subject that follows the verb');
  await expect(original(page).locator('button')).toHaveCount(12);
  await expect(gold(page)).toHaveCount(0);
  await expect(row.locator('[data-aligned="true"]')).toHaveCount(0);
  await close(page).tap();
  await expect(selected).toBeFocused();
  await word(row,'came').press('Enter');
  await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 2$/);
});

test('a finite English auxiliary shares the exact original verb and retains a grammar label',async({page})=>{
  const row=await passage(page,'genesis',3,16),selected=word(row,'shall').last();
  await selected.press('Enter');
  await expect(selected).toHaveAttribute('data-word-study-start','171');
  await expect(gold(page)).toHaveAttribute('aria-label',/Hebrew, token 15$/);
  await expect(panel(page).locator('#wordStudySource')).toHaveText('Scripture grammar · Hebrew');
  await expect(panel(page).locator('#wordStudyDefinition')).toContainText('the highlighted verb');
  await gold(page).press('Enter');
  await expect(row.locator('[data-aligned="true"]')).toHaveText(['shall','rule']);
  await close(page).tap();
  await expect(selected).toBeFocused();
});
