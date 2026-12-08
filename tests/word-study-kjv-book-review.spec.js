'use strict';

const {test,expect}=require('@playwright/test');

test.use({viewport:{width:320,height:844},hasTouch:true,reducedMotion:'reduce'});
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('god4.translation','kjv'));
});

async function passage(page,book,chapter,verse,reference){
  expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
  expect(await page.evaluate(args=>navigateReaderToPassage(...args),[book,chapter,verse])).toBe(true);
  const row=page.locator(`#readerContent [data-translation-id="kjv"][data-book-id="${book}"][data-chapter="${chapter}"][data-verse-number="${verse}"]`);
  await expect(row).toBeVisible();
  return {row,reference,displayedReference:page.locator('#wordStudyReference'),definition:page.locator('#wordStudyDefinition'),
    source:page.locator('#wordStudySource'),native:page.locator('#wordStudyOriginalTokens'),close:page.locator('#wordStudyClose'),
    originalNotice:page.locator('#wordStudyOriginalIntro .word-study-original-note')};
}

const term=(row,word)=>row.locator(`[data-word-study-term="${word}"]`);

async function verifyGold(study,selected,offset,position,reverse,definition,action='press',source,language='Hebrew'){
  const activate=locator=>action==='tap'?locator.tap():locator.press('Enter');
  const gold=study.native.locator('[data-aligned="true"]');
  await activate(selected);
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(study.definition).toHaveText(definition);
  if(source)await expect(study.source).toHaveText(source);
  await expect(selected).toHaveAttribute('data-word-study-start',String(offset));
  await expect(gold).toHaveCount(1);
  await expect(gold).toHaveAttribute('data-original-language-token-index',String(position));
  await expect(gold).toHaveAttribute('aria-label',new RegExp(language+', token '+(position+1)+'$'));
  await expect(gold).toHaveCSS('outline-style','solid');
  await activate(gold);
  await expect(study.row.locator('[data-aligned="true"]')).toHaveText(reverse);
  await activate(study.close);
  await expect(selected).toBeFocused();
}

test('whole-book review distinguishes both occurrences of fields in Obadiah',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'obadiah',1,19,'Obadiah 1:19');
  const fields=term(study.row,'fields');
  await expect(fields).toHaveCount(2);
  await verifyGold(study,fields.first(),125,10,['fields'],/territory attached to Ephraim/,'tap');
  await verifyGold(study,fields.last(),152,13,['the','fields','of'],/territory attached to Samaria/,'tap');
});

test('whole-book review preserves distinct speech formulas in retained offline Haggai',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  async function compareFormulas(){
    const study=await passage(page,'haggai',2,9,'Haggai 2:9');
    const saith=term(study.row,'saith');
    await expect(saith).toHaveCount(2);
    await verifyGold(study,saith.first(),68,8,['saith'],/first statement about the temple’s glory/);
    await verifyGold(study,saith.last(),130,15,['saith'],/prophetic declaration closing the separate promise about peace/);
  }
  await compareFormulas();
  await context.setOffline(true);
  try{
    await page.reload();
    await compareFormulas();
  }finally{await context.setOffline(false);}
});

test('whole-book implicit grammar leaves the Hebrew panel available without a gold owner',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'obadiah',1,17,'Obadiah 1:17');
  const there=term(study.row,'there');
  await there.press('Enter');
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(study.source).toHaveText('Scripture context · KJV implicit rendering');
  await expect(there).toHaveAttribute('data-word-study-start','46');
  await expect(study.definition).toHaveText(/Hebrew clause has no separate word for there/);
  await expect(study.native.locator('button').first()).toBeVisible();
  await expect(study.native.locator('[data-aligned="true"]')).toHaveCount(0);
  await expect(study.row.locator('[data-aligned="true"]')).toHaveCount(0);
  await study.close.press('Enter');
  await expect(there).toBeFocused();
});

test('whole-book review distinguishes Nahum textual wording from historical identification',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'nahum',2,7,'Nahum 2:7');
  await verifyGold(study,term(study.row,'huzzab'),4,0,['And','Huzzab'],/passive verb meaning fixed or established/);
});

test('whole-book explanation uses the complete phrase from Nahum',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'nahum',3,12,'Nahum 3:12');
  await verifyGold(study,term(study.row,'all'),0,0,['All'],'Includes every fortress belonging to the city.',
    'press','Scripture grammar · Hebrew book review');
});

test('Shell 107 distinguishes the three occurrences of Tarshish in Jonah',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'jonah',1,3,'Jonah 1:3');
  const names=term(study.row,'tarshish');
  await expect(names).toHaveCount(3);
  await verifyGold(study,names.nth(0),31,3,['unto','Tarshish'],/Jonah chose as his destination/,'tap');
  await verifyGold(study,names.nth(1),124,11,['to','Tarshish'],/ship’s destination/,'tap');
  await verifyGold(study,names.nth(2),207,18,['unto','Tarshish'],/Jonah’s chosen destination/,'tap');
});

test('Shell 107 explains the implicit troops in Habakkuk without a gold owner',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'habakkuk',3,16,'Habakkuk 3:16');
  const troops=term(study.row,'troops');
  await troops.press('Enter');
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(study.definition).toHaveText(/Hebrew verb means to raid, with no separate word for troops/);
  await expect(study.source).toHaveText('Scripture context · KJV implicit rendering');
  await expect(study.native.locator('button').first()).toBeVisible();
  await expect(study.native.locator('[data-aligned="true"]')).toHaveCount(0);
  await expect(study.row.locator('[data-aligned="true"]')).toHaveCount(0);
  await study.close.press('Enter');
  await expect(troops).toBeFocused();
});

test('Shell 107 attributes Zephaniah’s see to the alternate Hebrew witness',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'zephaniah',3,15,'Zephaniah 3:15');
  const see=term(study.row,'see');
  const gold=study.native.locator('[data-aligned="true"]');
  await see.press('Enter');
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(see).toHaveAttribute('data-word-study-start','149');
  await expect(study.definition).toHaveText(/Experience or encounter the disaster.*Second Rabbinic Bible/);
  await expect(gold).toHaveCount(1);
  await expect(gold).toHaveText('תִרְאִי');
  await expect(gold).toHaveAttribute('data-original-language-token-index','13');
  await expect(gold).toHaveAttribute('aria-label',/Hebrew, token 11, alternate reading from the Second Rabbinic Bible/);
  await expect(study.native.locator('[data-original-language-token-index="10"]')).toHaveText('תִֽירְאִ֥י');
  await expect(page.locator('#wordStudyOriginalIntro .word-study-original-note')).toHaveText(/alternate Hebrew reading from the Second Rabbinic Bible/);
  await expect(gold).toHaveCSS('outline-style','solid');
  await gold.press('Enter');
  await expect(study.row.locator('[data-aligned="true"]')).toHaveText(['thou','shalt','see']);
  await study.close.press('Enter');
  await expect(see).toBeFocused();
});

test('Shell 107 retains the KJV Malachi chapter 4 witness and explanation offline',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  const compare=async()=>{
    const study=await passage(page,'malachi',4,2,'Malachi 4:2');
    await verifyGold(study,term(study.row,'sun'),41,4,['the','Sun'],/light arriving to bring relief/);
  };
  await compare();
  await context.setOffline(true);
  try{
    await page.reload();
    await compare();
  }finally{await context.setOffline(false);}
});

async function verifyAlternate(study,selected,{offset,index,sourceIndex,surface,authority,definition,reverse,anchor,language='Hebrew'}){
  const gold=study.native.locator('[data-aligned="true"]');
  await selected.press('Enter');
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(selected).toHaveAttribute('data-word-study-start',String(offset));
  await expect(study.definition).toHaveText(definition);
  await expect(gold).toHaveCount(1);
  await expect(gold).toHaveText(surface);
  await expect(gold).toHaveAttribute('data-original-language-token-index',String(index));
  await expect(gold).toHaveAttribute('aria-label',new RegExp(language+', token '+(sourceIndex+1)+', alternate reading from the '+authority));
  if(language==='Aramaic')await expect(study.originalNotice).toHaveText(/alternate Aramaic reading/);
  await expect(study.native.locator('[data-original-language-token-index="'+sourceIndex+'"]')).toHaveText(anchor);
  await expect(gold).toHaveCSS('outline-style','solid');
  await gold.press('Enter');
  await expect(study.row.locator('[data-aligned="true"]')).toHaveText(reverse);
  await study.close.press('Enter');
  await expect(selected).toBeFocused();
}

test('Shell 108 attributes Joel’s restoration to the traditional causative reading',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'joel',3,1,'Joel 3:1');
  await verifyAlternate(study,term(study.row,'bring'),{
    offset:59,index:12,sourceIndex:7,surface:'אָשִׁ֛יב',anchor:'אשוב',authority:'Westminster Leningrad Codex',
    definition:/restore their fortunes, following the traditional causative Hebrew reading/,
    reverse:['I','shall','bring','again']
  });
});

test('Shell 108 keeps all four calls to return distinct in the Song of Solomon',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'song-of-solomon',6,13,'Song of Solomon 6:13');
  const calls=term(study.row,'return');
  await expect(calls).toHaveCount(4);
  await verifyGold(study,calls.nth(0),0,0,['Return'],/first call for the woman to turn back/,'tap');
  await verifyGold(study,calls.nth(1),8,1,['return'],/Repeats the first appeal/,'tap');
  await verifyGold(study,calls.nth(2),29,3,['return'],/Renews the call/,'tap');
  await verifyGold(study,calls.nth(3),37,4,['return'],/a fourth time/,'tap');
});

test('Shell 108 separates the two Ruth purchase verbs in retained KJV offline',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  const compare=async()=>{
    const study=await passage(page,'ruth',4,5,'Ruth 4:5');
    await verifyGold(study,term(study.row,'buyest'),30,3,['thou','buyest'],/take ownership of the property/);
    await verifyAlternate(study,term(study.row,'buy'),{
      offset:79,index:18,sourceIndex:12,surface:'קָנִ֔יתָה',anchor:'קניתי',authority:'Westminster Leningrad Codex',
      definition:/obliged to acquire what the agreement provides/,reverse:['thou','must','buy']
    });
  };
  await compare();
  await context.setOffline(true);
  try{
    await page.reload();
    await compare();
  }finally{await context.setOffline(false);}
});

test('Shell 108 attributes she went in Ruth to the feminine Hebrew witness',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'ruth',3,15,'Ruth 3:15');
  await verifyAlternate(study,term(study.row,'went'),{
    offset:160,index:16,sourceIndex:14,surface:'וַ/תָּבֹא',anchor:'וַ/יָּבֹ֖א',authority:'Hebrew manuscripts',
    definition:/Ruth went, following the feminine reading/,reverse:['and','she','went']
  });
});

test('Shell 108 separates Micah’s alternate command from the dust wordplay',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'micah',1,10,'Micah 1:10');
  await verifyAlternate(study,term(study.row,'roll'),{
    offset:72,index:10,sourceIndex:9,surface:'הִתְפַּלָּֽשִׁי',anchor:'התפלשתי',authority:'Westminster Leningrad Codex',
    definition:/Roll your own body on the ground as a sign of mourning/,reverse:['roll','thyself']
  });
  await verifyGold(study,term(study.row,'dust'),92,8,['in','the','dust'],/echoing the place name Aphrah/);
});

test('Shell 109 attributes the Lamentations denial to the traditional Hebrew reading',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'lamentations',2,2,'Lamentations 2:2');
  await verifyAlternate(study,term(study.row,'not'),{
    offset:66,index:18,sourceIndex:2,surface:'וְ/לֹ֣א',anchor:'לא',authority:'Westminster Leningrad Codex',
    definition:/denial of mercy through the traditional Hebrew reading/,reverse:['and','not']
  });
});

test('Shell 109 distinguishes the two kinds of gold in Lamentations',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'lamentations',4,1,'Lamentations 4:1');
  const gold=term(study.row,'gold');
  await expect(gold).toHaveCount(2);
  await verifyGold(study,gold.first(),11,2,['the','gold'],/loss of brightness opens the poem/,'tap');
  await verifyGold(study,gold.last(),51,4,['the','gold'],/gold described in the second line/,'tap');
});

test('Shell 109 distinguishes the towns seeking water from their destination in Amos',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'amos',4,8,'Amos 4:8');
  await verifyGold(study,term(study.row,'cities'),18,3,['cities'],/people who lived in them/);
  await verifyGold(study,term(study.row,'city'),43,5,['city'],/thirsty people traveled/);
});

test('Shell 109 preserves the Amos flood readings in retained KJV offline',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  const compare=async()=>{
    const study=await passage(page,'amos',8,8,'Amos 8:8');
    await verifyAlternate(study,term(study.row,'drowned'),{
      offset:149,index:16,sourceIndex:13,surface:'וְ/נִשְׁקְעָ֖ה',anchor:'ו/נשקה',authority:'Westminster Leningrad Codex',
      definition:/sink back like floodwater, the traditional Hebrew reading/,reverse:['and','drowned']
    });
    const [first,second]=await term(study.row,'flood').all();
    await expect(first).toHaveAttribute('data-word-study-start','113');
    await first.press('Enter');
    await expect(study.displayedReference).toHaveText(study.reference);
    await expect(study.source).toHaveText('Scripture context · KJV implicit rendering');
    await expect(study.definition).toHaveText(/the installed form reads light/);
    await expect(study.native.locator('button').first()).toBeVisible();
    await expect(study.native.locator('[data-aligned="true"]')).toHaveCount(0);
    await expect(study.row.locator('[data-aligned="true"]')).toHaveCount(0);
    await study.close.press('Enter');
    await expect(first).toBeFocused();
    await verifyGold(study,second,170,14,['as','the','flood','of'],/Nile.s floodwater at the end of the comparison/);
  };
  await compare();
  const chapter='/data/word-study/alignment/kjv-reviewed/amos/8.json';
  await expect.poll(()=>page.evaluate(async path=>Boolean(await caches.match(path)),chapter)).toBe(true);
  await context.setOffline(true);
  try{
    await page.reload();
    await compare();
  }finally{await context.setOffline(false);}
});

test('Shell 109 keeps both Hosea Israel references and the shifted marriage title distinct',async({page})=>{
  await page.goto('/');
  const judgment=await passage(page,'hosea',5,5,'Hosea 5:5');
  const names=term(judgment.row,'israel');
  await expect(names).toHaveCount(2);
  await verifyGold(judgment,names.first(),17,2,['Israel'],/people whose pride bears witness/);
  await verifyGold(judgment,names.last(),66,4,['therefore','Israel'],/people who will consequently stumble/);
  const restoration=await passage(page,'hosea',2,16,'Hosea 2:16');
  await verifyGold(restoration,term(restoration.row,'ishi'),71,6,['Ishi'],/means My Husband/);
  await verifyGold(restoration,term(restoration.row,'baali'),103,11,['Baali'],/means My Lord or My Master/);
});

test('Shell 110 uses the traditional reading for joined in Ecclesiastes',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'ecclesiastes',9,4,'Ecclesiastes 9:4');
  await verifyAlternate(study,term(study.row,'joined'),{
    offset:19,index:17,sourceIndex:3,surface:'יְחֻבַּ֔ר',anchor:'יבחר',authority:'Westminster Leningrad Codex',
    definition:/associated with those who are alive/,reverse:['is','joined']
  });
});

test('Shell 110 preserves an accepted definition and leaves an implicit article without gold',async({page})=>{
  await page.goto('/');
  const earlier=await passage(page,'ecclesiastes',4,15,'Ecclesiastes 4:15');
  await verifyGold(earlier,term(earlier.row,'second'),63,9,['second'],/second in a range/,'press','Scripture context · UBS semantic dictionary');

  const study=await passage(page,'daniel',12,7,'Daniel 12:7');
  const article=term(study.row,'an');
  await article.press('Enter');
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(study.source).toHaveText('Scripture context · KJV implicit rendering');
  await expect(study.definition).toHaveText('“an half” uses an indefinite article in English. The original has the singular noun without a separate word for the article.');
  await expect(study.native.locator('button').first()).toBeVisible();
  await expect(study.native.locator('[data-aligned="true"]')).toHaveCount(0);
  await expect(study.row.locator('[data-aligned="true"]')).toHaveCount(0);
  await study.close.press('Enter');
  await expect(article).toBeFocused();
});

test('Shell 110 shows the separately sourced plural reading in Esther',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'esther',9,27,'Esther 9:27');
  await verifyAlternate(study,term(study.row,'took'),{
    offset:23,index:23,sourceIndex:1,surface:'וְ/קִבְּל֣וּ',anchor:'ו/קבל',authority:'Westminster Leningrad Codex',
    definition:/accepted or assumed the responsibility as a community/,reverse:['and','took']
  });
});

test('Shell 110 crosses from Hebrew to Aramaic within Daniel 2:4',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'daniel',2,4,'Daniel 2:4');
  const king=term(study.row,'king');
  await expect(king).toHaveCount(2);
  await verifyGold(study,term(study.row,'syriack'),40,3,['in','Syriack'],/language called Syriack/,'tap');
  await verifyGold(study,king.last(),51,4,['O','king'],/address beginning the Aramaic dialogue/,'tap',undefined,'Aramaic');
});

test('Shell 110 labels the traditional reading in Daniel 5:8 as Aramaic',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'daniel',5,8,'Daniel 5:8');
  await verifyAlternate(study,term(study.row,'interpretation'),{
    offset:108,index:12,sourceIndex:9,surface:'וּ/פִשְׁרֵ֖/הּ',anchor:'ו/פשר/א',authority:'Westminster Leningrad Codex',
    language:'Aramaic',definition:/traditional reading explicitly marking/,reverse:['the','interpretation','thereof']
  });
});

test('Shell 110 distinguishes three alternate readings in Daniel 11:10 offline',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  const authority='Westminster Leningrad Codex';
  const compare=async()=>{
    const study=await passage(page,'daniel',11,10,'Daniel 11:10');
    await verifyAlternate(study,term(study.row,'sons'),{
      offset:8,index:14,sourceIndex:0,surface:'וּ/בָנָ֣י/ו',anchor:'ו/בנ/ו',authority,
      definition:/plural in the traditional Hebrew reading/,reverse:['But','his','sons']
    });
    await verifyAlternate(study,term(study.row,'stirred').last(),{
      offset:175,index:15,sourceIndex:11,surface:'וְ/יִתְגָּרֶ֖ה',anchor:'ו/יתגרו',authority,
      definition:/singular in the traditional reading/,reverse:['and','be','stirred','up']
    });
    await verifyAlternate(study,term(study.row,'fortress'),{
      offset:201,index:16,sourceIndex:13,surface:'מָעֻזּֽ/וֹ',anchor:'מעז/ה',authority,
      definition:/masculine possessive in the traditional Hebrew reading/,reverse:['his','fortress']
    });
  };
  await compare();
  const chapter='/data/word-study/alignment/kjv-reviewed/daniel/11.json';
  await expect.poll(()=>page.evaluate(async path=>Boolean(await caches.match(path)),chapter)).toBe(true);
  await context.setOffline(true);
  try{
    await page.reload();
    await compare();
  }finally{await context.setOffline(false);}
});

test('Shell 112 identifies vintage in the traditional Hebrew reading of Zechariah',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'zechariah',11,2,'Zechariah 11:2');
  await verifyAlternate(study,term(study.row,'vintage'),{
    offset:122,index:15,sourceIndex:14,surface:'הַ/בָּצִֽיר',anchor:'ה/בצור',authority:'Westminster Leningrad Codex',
    definition:/grape harvest/,reverse:['the','vintage']
  });
});

test('Shell 112 gives Ezra’s three Aramaic payments distinct ownership',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'ezra',4,20,'Ezra 4:20');
  await verifyGold(study,term(study.row,'toll'),110,9,['and','toll'],/tax or levy/,'tap',undefined,'Aramaic');
  await verifyGold(study,term(study.row,'custom'),129,11,['and','custom'],/customs charge or toll/,'tap',undefined,'Aramaic');
});

test('Shell 112 explains Nehemiah’s washing clause without a Hebrew highlight',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'nehemiah',4,23,'Nehemiah 4:23'),washing=term(study.row,'washing');
  await washing.press('Enter');
  await expect(study.displayedReference).toHaveText(study.reference);
  await expect(washing).toHaveAttribute('data-word-study-start','165');
  await expect(study.definition).toHaveText(/Latin Vulgate.*Hebrew reads water without a verb for washing/);
  await expect(study.source).toHaveText('Scripture context · KJV implicit rendering');
  await expect(study.native.locator('button').first()).toBeVisible();
  await expect(study.native.locator('[data-aligned="true"]')).toHaveCount(0);
  await expect(study.row.locator('[data-aligned="true"]')).toHaveCount(0);
  await study.close.press('Enter');
  await expect(washing).toBeFocused();
});

test('Shell 112 retains Nehemiah’s separately sourced horses and mules reading offline',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);

  async function checkReading(){
    const study=await passage(page,'nehemiah',7,68,'Nehemiah 7:68'),mules=term(study.row,'mules');
    await mules.press('Enter');
    await expect(study.displayedReference).toHaveText(study.reference);
    await expect(mules).toHaveAttribute('data-word-study-start','50');
    await expect(study.definition).toHaveText('The mules belonging to the returning community.');
    const gold=study.native.locator('[data-aligned="true"]');
    await expect(gold).toHaveCount(1);
    await expect(gold).toHaveText('פִּרְדֵי/הֶ֕ם');
    await expect(gold).toHaveAttribute('data-original-language-token-index','5');
    await expect(gold).toHaveAttribute('aria-label',/Hebrew, token 6, alternate reading from the Hebrew witness published by Chabad\.org for Nehemiah 7:68/);
    await expect(study.originalNotice).toHaveText(/alternate Hebrew reading from the Hebrew witness published by Chabad\.org for Nehemiah 7:68/);
    await expect(gold).toHaveCSS('outline-style','solid');
    await gold.press('Enter');
    await expect(study.row.locator('[data-aligned="true"]')).toHaveText(['their','mules']);
    await study.close.press('Enter');
    await expect(mules).toBeFocused();
  }

  await checkReading();
  for(const path of ['/data/word-study/original-language-variants/nehemiah-7-68.json','/data/word-study/alignment/kjv-reviewed/nehemiah/7.json']){
    await expect.poll(()=>page.evaluate(async url=>Boolean(await caches.match(url)),path)).toBe(true);
  }
  await context.setOffline(true);
  try{
    await page.reload();
    await checkReading();
  }finally{await context.setOffline(false);}
});

test('Shell 113 identifies earth in the separately labeled Hebrew reading of Proverbs 8:16',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'proverbs',8,16,'Proverbs 8:16');
  await verifyAlternate(study,term(study.row,'earth'),{
    offset:61,index:7,sourceIndex:6,surface:'אָרֶץ',anchor:'צֶֽדֶק',authority:'Second Rabbinic Bible',
    definition:/inhabited world/,reverse:['earth']
  });
});

test('Shell 113 retains the written Hebrew negative in Job 41:12',async({page})=>{
  await page.goto('/');
  const study=await passage(page,'job',41,12,'Job 41:12');
  await verifyGold(study,term(study.row,'not'),7,0,['not'],/Denies keeping silent in the written Hebrew/);
});

test('Shell 113 distinguishes the two Shechem occurrences and implicit silver after offline reload',async({page,context})=>{
  await page.goto('/');
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>Boolean(navigator.serviceWorker.controller)))await page.reload();
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  expect(await page.evaluate(async()=>(await BibleTranslationLoader.retain('kjv')).ok)).toBe(true);
  async function reviewBurial(){
    const study=await passage(page,'joshua',24,32,'Joshua 24:32');
    const names=term(study.row,'shechem');
    await expect(names).toHaveCount(2);
    await verifyGold(study,names.first(),94,9,['in','Shechem'],/location where Joseph was buried/);
    await verifyGold(study,names.last(),179,19,['Shechem'],/person who was the son of Hamor/);
    const silver=term(study.row,'silver');
    await silver.press('Enter');
    await expect(study.definition).toHaveText(/without explicitly naming its metal/);
    await expect(study.source).toHaveText('Scripture context · KJV implicit rendering');
    await expect(study.native.locator('button').first()).toBeVisible();
    await expect(study.native.locator('[data-aligned="true"]')).toHaveCount(0);
    await expect(study.row.locator('[data-aligned="true"]')).toHaveCount(0);
    await study.close.press('Enter');
    await expect(silver).toBeFocused();
  }
  await reviewBurial();
  await context.setOffline(true);
  try{
    await page.reload();
    await reviewBurial();
  }finally{await context.setOffline(false);}
});
