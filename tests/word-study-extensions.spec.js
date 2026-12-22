'use strict';
const {test,expect}=require('@playwright/test');
test.use({serviceWorkers:'allow'});

async function navigate(page,edition,book,chapter,verse){
  await page.evaluate(async({edition,book,chapter,verse})=>{
    await initializeBibleExperience();await changeTranslation(edition);await navigateReaderToPassage(book,chapter,verse);
  },{edition,book,chapter,verse});
}
const word=(page,verse,term)=>page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').first();
const aligned=page=>page.locator('#wordStudyOriginalTokens [data-aligned="true"]');
const status=page=>page.locator('#wordStudyAlignmentStatus');

test('Shell 85 Philemon Greek and passage definition survive a full offline reload',async({page,context})=>{
  await page.setViewportSize({width:390,height:844});
  const paths=[];
  page.on('request',r=>{if(r.url().includes('/data/word-study/alignment/')) paths.push(new URL(r.url()).pathname);});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok)throw Error('KJV could not be retained');});
  const verify=async()=>{
    await navigate(page,'kjv','philemon',1,12);
    const target=word(page,12,'bowels');
    await target.press('Enter');
    await expect(status(page)).toContainText('Scrivener 1894 Textus Receptus');
    await expect(aligned(page)).toHaveText('σπλάγχνα');
    await expect(page.locator('#wordStudyDefinition')).toContainText('My own heart');
    await page.keyboard.press('Escape');
    await expect(target).toBeFocused();
  };
  await navigate(page,'kjv','philemon',1,12);
  expect(paths).toEqual([]);
  await verify();
  expect(paths).toContain('/data/word-study/alignment/extensions/philemon/1.json');
  await context.setOffline(true);
  try{await page.reload();await verify();}finally{await context.setOffline(false);}
});

test('Shell 85 Philemon aligns the future tense without absorbing also or leaking into WEB',async({page})=>{
  await page.goto('/');
  await navigate(page,'kjv','philemon',1,21);
  await word(page,21,'wilt').press('Enter');
  await expect(status(page)).toContainText('verified Greek person and tense');
  await expect(aligned(page)).toHaveCount(1);
  await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','12');
  const verse=page.locator('#readerContent [data-verse-number="21"]');
  await expect(verse.locator('[data-aligned="true"]')).toHaveText(['thou','wilt']);
  await page.keyboard.press('Escape');
  await word(page,21,'do').press('Enter');
  await expect(status(page)).toContainText('CrossWire KJV with Greek word tags');
  await page.keyboard.press('Escape');
  await navigate(page,'web','philemon',1,12);
  await word(page,12,'heart').press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
  await expect(page.locator('#wordStudyOriginalIntro')).not.toContainText('Scrivener');
});

test('Shell 85 distinguishes both occurrences of king’s in KJV Acts 12:20',async({page})=>{
  await page.goto('/');
  await navigate(page,'kjv','acts',12,20);
  const terms=page.locator('#readerContent [data-verse-number="20"] [data-word-study-term="king\'s"]');
  await expect(terms).toHaveCount(2);
  await terms.nth(0).press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Blastus served');
  const first=await aligned(page).evaluateAll(tokens=>tokens.map(row=>row.dataset.originalLanguageTokenIndex));
  expect(first).toHaveLength(2);
  await page.keyboard.press('Escape');
  await terms.nth(1).press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toContainText('depended on his territory');
  const second=await aligned(page).evaluateAll(tokens=>tokens.map(row=>row.dataset.originalLanguageTokenIndex));
  expect(second).toHaveLength(2);
  expect(second.some(index=>first.includes(index))).toBe(false);
  await expect(page.locator('#wordStudySource')).toContainText('Scripture context');
});

test('Shell 85 Ephesians keeps its accepted manuscript label and Shell 86 links the adjacent phrase',async({page,context})=>{
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/data/word-study/alignment/')) requests.push(r.url());});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok)throw Error('KJV retention failed');});
  await navigate(page,'kjv','ephesians',6,17);
  expect(requests).toEqual([]);
  await word(page,17,'helmet').press('Enter');
  await expect(status(page)).toContainText('Scrivener 1894 Textus Receptus');
  await expect(aligned(page)).toHaveCount(2);
  await page.keyboard.press('Escape');
  await navigate(page,'kjv','ephesians',1,10);
  await word(page,10,'him').press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
  await expect(status(page)).toContainText('Greek at Ephesians 1:11');
  await expect(aligned(page)).toHaveCount(2);
  await expect(page.locator('#wordStudyOriginalIntro')).toContainText('from Ephesians 1:11');
  await expect(aligned(page).first()).toHaveAttribute('aria-label',/token 1 at Ephesians 1:11/);
  await aligned(page).first().press('Enter');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText('Ephesians 1:11');
  await page.keyboard.press('Escape');
  await expect(word(page,10,'him')).toBeFocused();
  await navigate(page,'kjv','ephesians',1,11);
  await word(page,11,'whom').press('Enter');
  await expect(status(page)).toContainText('CrossWire KJV');
  await expect(aligned(page)).toHaveCount(1);
  await expect(page.locator('#wordStudyOriginalIntro')).not.toContainText('Includes corresponding');
  await context.setOffline(true);
  try{
    await page.reload();
    await navigate(page,'kjv','ephesians',1,10);
    await word(page,10,'him').press('Enter');
    await expect(status(page)).toContainText('Greek at Ephesians 1:11');
    await expect(aligned(page)).toHaveCount(2);
  }finally{await context.setOffline(false);}
});

test('Shell 86 Matthew indirect question maps all three selected words to one local Greek token',async({page})=>{
  await page.goto('/');
  await navigate(page,'kjv','matthew',2,4);
  await word(page,4,'born').press('Enter');
  await expect(status(page)).toContainText('verified Greek person and tense');
  await expect(aligned(page)).toHaveCount(1);
  await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','15');
  const verse=page.locator('#readerContent [data-verse-number="4"]');
  await expect(verse.locator('[data-aligned="true"]')).toHaveText(['should','be','born']);
  await expect(page.locator('#wordStudyOriginalIntro')).not.toContainText('Includes corresponding');
});

test('Shell 87 anchors Greek across a manuscript difference and excludes KJV supplied words',async({page})=>{
  await page.goto('/');
  await navigate(page,'kjv','mark',10,14);
  await word(page,14,'jesus').press('Enter');
  await expect(status(page)).toContainText('CrossWire positions and ordered Greek witness');
  await expect(aligned(page)).toHaveCount(2);
  await expect(aligned(page).nth(0)).toHaveAttribute('data-original-language-token-index','2');
  await expect(aligned(page).nth(1)).toHaveAttribute('data-original-language-token-index','3');
  await page.keyboard.press('Escape');
  await expect(word(page,14,'jesus')).toBeFocused();
  await page.locator('#readerContent [data-verse-number="14"] i [data-word-study-term="it"]').press('Enter');
  await expect(status(page)).toContainText('Exact word alignment is unavailable');
  await expect(aligned(page)).toHaveCount(0);
});

test('Shell 87 Old Testament chapters load on demand and preserve contextual Moab offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:844});
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/data/word-study/alignment/')) requests.push(new URL(r.url()).pathname);});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.evaluate(async()=>{
    document.documentElement.dataset.theme='dark';
    if(!(await BibleTranslationLoader.retain('kjv')).ok) throw Error('KJV retention failed');
  });
  await navigate(page,'kjv','numbers',31,12);
  expect(requests).toEqual([]);
  const verify=async()=>{
    const target=word(page,12,'moab');
    await target.press('Enter');
    await expect(status(page)).toContainText('corroborated Hebrew positions');
    await expect(aligned(page)).toHaveCount(1);
    await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','20');
    await expect(page.locator('#wordStudyDefinition')).toContainText('the land east of the Jordan');
    await expect(page.getByRole('button',{name:'Close Word Study'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(target).toBeFocused();
  };
  await verify();
  expect(requests).toContain('/data/word-study/alignment/growth/numbers/31.json');
  await context.setOffline(true);
  try{await page.reload();await navigate(page,'kjv','numbers',31,12);await verify();}
  finally{await context.setOffline(false);}
});

test('Shell 87 scopes the WEB negative command to both Greek words',async({page})=>{
  await page.goto('/');
  await navigate(page,'web','mark',5,36);
  const target=word(page,36,"don't");
  await target.press('Enter');
  await expect(status(page)).toContainText('Greek and English clause evidence');
  await expect(aligned(page)).toHaveCount(2);
  await expect(page.locator('#readerContent [data-verse-number="36"] [data-aligned="true"]')).toHaveText(['Don\u2019t','be','afraid']);
  await aligned(page).last().press('Enter');
  await expect(page.locator('#wordStudyOriginalDetails')).toContainText('G5399');
  await page.keyboard.press('Escape');
  await expect(target).toBeFocused();
  await navigate(page,'web','hebrews',3,7);
  await word(page,7,'today').press('Enter');
  await expect(aligned(page)).toHaveCount(1);
  await expect(page.locator('#wordStudyDefinition')).toContainText('a response now');
});

test('Shell 88 keeps the Jude article attached to its verified Greek phrase after offline reload',async({page,context})=>{
  await page.setViewportSize({width:320,height:844});
  const requests=[];
  page.on('request',r=>{if(r.url().includes('/data/word-study/alignment/')) requests.push(new URL(r.url()).pathname);});
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)) await page.reload();
  await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('kjv')).ok) throw Error('KJV retention failed');});
  await navigate(page,'kjv','jude',1,13);
  expect(requests).toEqual([]);
  const verify=async()=>{
    const verse=page.locator('#readerContent [data-verse-number="13"]');
    const article=verse.locator('[data-word-study-term="the"]').last();
    await article.press('Enter');
    await expect(status(page)).toContainText('verified KJV clause');
    await expect(aligned(page)).toHaveCount(1);
    await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','10');
    await aligned(page).press('Enter');
    await expect(verse.locator('[data-aligned="true"]')).toHaveText(['the','blackness']);
    await page.getByRole('button',{name:'Close Word Study'}).press('Enter');
    await expect(article).toBeFocused();
  };
  await verify();
  expect(requests).toContain('/data/word-study/alignment/kjv-completion/jude/1.json');
  await context.setOffline(true);
  try{await page.reload();await navigate(page,'kjv','jude',1,13);await verify();}
  finally{await context.setOffline(false);}
});

test('Shell 88 keeps both Greek prohibitions separate in James and does not fetch KJV data for WEB',async({page})=>{
  const completionRequests=[];
  page.on('request',r=>{if(r.url().includes('/alignment/kjv-completion/')) completionRequests.push(r.url());});
  await page.goto('/');
  await navigate(page,'web','james',2,11);
  await word(page,11,'commit').press('Enter');
  await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
  expect(completionRequests).toEqual([]);
  await page.keyboard.press('Escape');
  await navigate(page,'kjv','james',2,11);
  await word(page,11,'commit').press('Enter');
  await expect(aligned(page)).toHaveCount(2);
  await expect(aligned(page).nth(0)).toHaveAttribute('data-original-language-token-index','3');
  await expect(aligned(page).nth(1)).toHaveAttribute('data-original-language-token-index','4');
  await page.keyboard.press('Escape');
  const kill=page.locator('#readerContent [data-verse-number="11"] [data-word-study-term="kill"]').first();
  await kill.press('Enter');
  await expect(aligned(page)).toHaveCount(2);
  await expect(aligned(page).nth(0)).toHaveAttribute('data-original-language-token-index','7');
  await expect(aligned(page).nth(1)).toHaveAttribute('data-original-language-token-index','8');
});

test('Shell 88 explains KJV prevent and conversation as passage meanings',async({page})=>{
  await page.goto('/');
  await navigate(page,'kjv','1-thessalonians',4,15);
  await word(page,15,'prevent').press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Go before or precede');
  await expect(page.locator('#wordStudySource')).toContainText('Scripture context');
  await page.keyboard.press('Escape');
  await navigate(page,'kjv','philippians',3,20);
  await word(page,20,'conversation').press('Enter');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Citizenship');
});

test('Shell 88 verifies distinct Hebrew noun phrases for hosts and families',async({page})=>{
  await page.goto('/');
  await navigate(page,'kjv','isaiah',6,3);
  await word(page,3,'hosts').press('Enter');
  await expect(aligned(page)).toHaveCount(1);
  await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','9');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Armies');
  await page.keyboard.press('Escape');
  await navigate(page,'kjv','numbers',1,2);
  await word(page,2,'families').press('Enter');
  await expect(aligned(page)).toHaveCount(1);
  await expect(aligned(page)).toHaveAttribute('data-original-language-token-index','7');
  await expect(page.locator('#wordStudyDefinition')).toContainText('Clans or extended family groups');
});
