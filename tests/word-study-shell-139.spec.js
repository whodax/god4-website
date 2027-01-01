'use strict';
const {test,expect}=require('@playwright/test');
const {translations}=require('../tools/generate-translation-manifest');

test.use({viewport:{width:320,height:760},hasTouch:true});

test('Shell 139 retained Judges chapter preserves witness boundaries after offline reload',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('dra')).ok)).toBe(true);
  async function check(){
    await page.evaluate(async()=>{
      await initializeBibleExperience();
      await changeTranslation('dra');
      await navigateReaderToPassage('judges',7,18);
    });
    const word=page.locator('#readerContent [data-verse-number="18"] [data-word-study-term="blow"]').first();
    await word.press('Enter');
    const latin=page.getByRole('button',{name:/^Latin — Translation Witness · Clementine Vulgate, token clangite,/});
    await expect(latin).toHaveAttribute('data-aligned','true');
    await expect(page.getByRole('button',{name:/token conclamate,/})).toBeVisible();
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]')).toHaveText(['vos','quoque','per','castrorum','circuitum','clangite']);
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
  ['proverbs',6,20,'commandments','præcepta','Conserva','beep'],
  ['joshua',24,29,'servant','servus','Nun','null'],
  ['judges',7,18,'blow','clangite','conclamate'],
  ['job',12,3,'heart','cor','inferior'],
  ['job',31,40,'wheat','frumento','Finita'],
  ['job',37,22,'north','aquilone','aurum','cold'],
  ['job',42,11,'earring','inaurem','auream','fold']
])test('Shell 139 book '+book+' '+chapter+':'+verse+' keeps disputed readings outside gold',async({page,context})=>{
  await page.goto('/');
  await open(page,'dra',book,chapter,verse);
  // Hebrew can render while the Catholic index is still in flight.
  await expect(page.locator('#wordStudyOriginalTokens button[lang="la"]').first()).toBeVisible();
  await page.keyboard.press('Escape');
  const word=t=>page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+t+'"]').first();
  const source=t=>page.locator('#wordStudyOriginalTokens button[lang="la"]').filter({hasText:new RegExp('^'+t+'$')});
  await context.setOffline(true);
  await word(term).press('Enter');
  await expect(source(latin)).toHaveAccessibleName(/^Latin — Translation Witness · Clementine Vulgate, token /);
  await expect(source(latin)).toHaveAttribute('data-aligned','true');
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

for(const {id} of translations)test(id+' identifies Hebrew and Greek before each source word',async({page})=>{
  await page.goto('/');
  for(const [book,lang,dir,label] of [
    ['genesis','he','rtl',/^Hebrew — Original Language · Westminster Leningrad Codex/],
    ['john','grc','ltr',/^Greek — Original Language · (Robinson-Pierpont|Textus Receptus|Scrivener)/]
  ]){
    const word=await open(page,id,book,1,1);
    const group=page.locator('#wordStudyOriginalTokens [role=group]').first();
    await expect(group).toHaveAccessibleName(label);
    await expect(group).toHaveAttribute('dir',dir);
    const token=group.locator('button').first();
    await expect(token).toHaveAccessibleName(label);
    await expect(token).toHaveAttribute('lang',lang);
    await expect(token).toHaveAttribute('dir',dir);
    expect(await group.evaluate(g=>Array.from(g.querySelectorAll('button')).every(b=>
      b.getAttribute('aria-label').startsWith(g.getAttribute('aria-label')+', token '+b.textContent+',')
    ))).toBe(true);
    await token.press('Enter');
    const details=page.locator('#wordStudyOriginalDetails');
    await expect(details.locator('dd').first()).toHaveText(label);
    await expect(details.locator('dd[lang="'+lang+'"]').first()).toHaveAttribute('dir',dir);
    expect(await page.locator('#wordStudyPanel').evaluate(p=>p.scrollWidth<=p.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(word).toBeFocused();
  }
});

test('separate Greek witnesses retain explicit roles without inferring gold',async({page})=>{
  await page.goto('/');
  await open(page,'web','john',1,1);
  await page.keyboard.press('Escape');
  // Presentation fixtures only. No verse evidence or alignment is supplied.
  await page.evaluate(()=>{
    OriginalLanguageWordStudyProvider.lookupVerse=async()=>({status:'available',records:
      ['Robinson-Pierpont Byzantine Textform RP2018','Septuagint (LXX)','Unclassified fixture'].map((source,i)=>({
        source,language:'greek',surface:'fixture'+i,tokenIndex:i,bookId:'john',chapter:1,verse:1
      }))});
  });
  await open(page,'web','john',1,1);
  const rows=page.locator('#wordStudyOriginalTokens [role=group]');
  await expect(rows.locator('h5')).toHaveText([
    'Greek — Original Language · Robinson-Pierpont Byzantine Textform RP2018',
    'Greek — Translation Witness · Septuagint (LXX)',
    'Greek — Witness role unconfirmed · Unclassified fixture'
  ]);
  const lxx=rows.nth(1).locator('button');
  await expect(lxx).toHaveAccessibleName(/^Greek — Translation Witness · Septuagint \(LXX\), token fixture1/);
  await lxx.press('Enter');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText('Greek — Translation Witness · Septuagint');
  await expect(page.locator('#wordStudyOriginalTokens [data-aligned=true]')).toHaveCount(0);
});

test('Catholic context retains its witness when the Hebrew entry is inspected',async({page})=>{
  await page.goto('/');
  await open(page,'dra','obadiah',1,6);
  const latin='Latin — Translation Witness · Clementine Vulgate';
  const source=page.locator('#wordStudySource');
  const details=page.locator('#wordStudyOriginalDetails');
  const rows=page.locator('#wordStudyOriginalTokens [role=group]');
  await expect(rows.locator('h5')).toHaveText([/^Hebrew — Original Language/,latin]);
  await expect(source).toHaveText(latin);
  await rows.locator('button[lang=he]').first().press('Enter');
  await expect(details.locator('dd').first()).toHaveText(/^Hebrew — Original Language/);
  await expect(rows.locator('[lang=la][data-aligned=true]')).toHaveCount(0);
  await expect(source).toHaveText(latin);
  await rows.locator('button[lang=la]').first().press('Enter');
  await expect(details.locator('dd').first()).toHaveText(latin);
  await expect(rows.locator('[lang=he][data-aligned=true]')).toHaveCount(0);
});
