const {toggleReaderFullscreen}=require('./reader-navigation-test-helper');
const {test, expect} = require('@playwright/test');

async function geometry(page){
  return page.evaluate(()=>{
    const rect=el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width};};
    const panel=document.getElementById('wordStudyPanel'),header=panel.querySelector('.word-study-header');
    const close=document.getElementById('wordStudyClose'),reader=document.getElementById('view-reader');
    const fullscreen=reader.classList.contains('reader-fullscreen');
    const toolbar=rect(reader.querySelector('.reader-toolbar'));
    const layers=fullscreen?[toolbar]:[toolbar,...['nav','#bibleApp .bs-nav'].map(s=>document.querySelector(s)).filter(e=>getComputedStyle(e).position==='sticky').map(rect)];
    const c=rect(close),hit=document.elementFromPoint((c.left+c.right)/2,(c.top+c.bottom)/2);
    return {panel:rect(panel),header:rect(header),verse:rect(document.getElementById('wordStudyVerse')),close:c,
      stack:Math.max(...layers.map(r=>r.bottom)),hit:!!hit && close.contains(hit),panelScroll:panel.scrollTop,
      overflow:getComputedStyle(panel).overflowY,docWidth:document.documentElement.scrollWidth,
      background:getComputedStyle(header).backgroundColor,surface:getComputedStyle(panel).backgroundColor,
      headerPosition:getComputedStyle(header).position,
      active:document.activeElement.id,y:scrollY,readerScroll:reader.scrollTop};
  });
}
async function scrollPanel(page, mode){
  await page.evaluate(mode=>{
    const panel=document.getElementById('wordStudyPanel'),reader=document.getElementById('view-reader');
    const header=panel.querySelector('.word-study-header'),r=panel.getBoundingClientRect();
    const travel=Math.min(600,r.height-header.getBoundingClientRect().height-80);
    const target=mode==='start'?r.top-readerVisibleTop()-16:mode==='within'?r.top-readerVisibleTop()+travel:
      mode==='boundary'?r.bottom-readerVisibleTop()-header.getBoundingClientRect().height/2:
      r.bottom-readerVisibleTop()+30;
    (reader.classList.contains('reader-fullscreen')?reader:window).scrollBy({top:target,behavior:'instant'});
  },mode);
}
async function openResult(page, state){
  await page.evaluate(()=>WordStudyLoader.ensure());
  await page.evaluate(state=>{
    if(state==='english') OriginalLanguageWordStudyProvider.lookupVerse=()=>Promise.resolve({status:'unavailable'});
    if(state==='loading') WordStudyProvider.lookup=()=>new Promise(resolve=>{window.finishStudy=resolve;});
    if(state==='unavailable') WordStudyProvider.lookup=()=>Promise.resolve({status:'unavailable',message:'Definition not available yet.'});
    if(state==='error') WordStudyProvider.lookup=()=>Promise.reject(new Error('Controlled lookup failure'));
  },state);
  const word=page.locator(`[data-word-study-term="${state==='long'?'upon':'beginning'}"]`).first();
  await word.click();
  if(state!=='loading') await expect(page.locator('#wordStudyPanel')).not.toHaveAttribute('data-word-study-state','loading');
  if(['original','long'].includes(state)){
    await expect(page.locator('#wordStudyOriginalLanguage')).toBeVisible();
    await page.locator('.word-study-original-token').first().click();
  }
  return word;
}

for(const [width, fullscreen] of [[1280,false],[430,false],[390,false],[390,true],[320,false],[320,true]]){
  test('floating Word Study Close works after scrolling at '+width+' fullscreen='+fullscreen,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('/');
    await page.evaluate(async()=>{
      await initializeBibleExperience();
      await navigateReaderToPassage('john',1);
      await WordStudyLoader.ensure();
    });
    if(fullscreen)await toggleReaderFullscreen(page);
    const word=page.locator('#readerContent [data-word-study-term="beginning"]').first();
    await word.press('Enter');
    await expect(page.locator('#wordStudyOriginalTokens button').first()).toBeVisible();
    const inline=await geometry(page);
    expect(inline.verse.right).toBeLessThan(inline.close.left);
    expect(inline.verse.top).toBeCloseTo(inline.close.top,0);
    await scrollPanel(page,'within');
    const close=page.getByRole('button',{name:'Close Word Study panel',exact:true});
    await expect(close).toBeInViewport();
    const position=await close.evaluate(button=>({top:button.getBoundingClientRect().top,readerTop:readerVisibleTop()}));
    expect(position.top).toBeCloseTo(position.readerTop+8,0);
    await close.click();
    await expect(page.locator('#wordStudyPanel')).toBeHidden();
    await expect(word).toBeFocused();
  });
}

for(const [name,width,fullscreen] of [['desktop',1280,false],['mobile',390,false],['reflow',320,false],['fullscreen desktop',1280,true],['fullscreen mobile',390,true],['fullscreen reflow',320,true]]){
  test.describe(name,()=>{
    test.use({viewport:{width,height:width===1280?900:844},hasTouch:width!==1280,contextOptions:{reducedMotion:'reduce'}});
    test.beforeEach(async({page})=>{
      page.errors=[];page.on('pageerror',e=>page.errors.push(e.message));
      await page.goto('/');
      await page.evaluate(async()=>{await initializeBibleExperience();await changeTranslation('web');await navigateReaderToPassage('john',1);await document.fonts.ready;});
      if(fullscreen) await toggleReaderFullscreen(page);
    });
    test.afterEach(async({page})=>expect(page.errors).toEqual([]));
    for(const state of ['english','original','long','loading','unavailable','error']){
      test(`${state} keeps the single Close reachable within the panel`,async({page},testInfo)=>{
        const word=await openResult(page,state);
        await page.locator('#wordStudyHeading').focus();
        await expect(page.locator('#wordStudyHeading')).toBeFocused();
        await scrollPanel(page,'start');
        const before=await geometry(page);
        await scrollPanel(page,'within');
        const g=await geometry(page);
        expect(g.headerPosition).toBe('static');
        const travel=fullscreen?g.readerScroll-before.readerScroll:g.y-before.y;
        expect(g.header.top-before.header.top).toBe(-travel);
        expect(g.close.height).toBeGreaterThanOrEqual(44);expect(g.close.width).toBeGreaterThanOrEqual(44);
        expect(g.header.bottom).toBeLessThan(g.panel.bottom);
        expect(g.panelScroll).toBe(0);expect(g.overflow).toBe('visible');
        expect(g.docWidth).toBeLessThanOrEqual(width);expect(g.background).toBe(g.surface);
        expect(g.active).toBe(before.active);
        if(fullscreen){expect(g.y).toBe(before.y);expect(g.readerScroll).toBeGreaterThan(before.readerScroll);}
        else expect(g.y).toBeGreaterThan(before.y);
        const close=page.getByRole('button',{name:'Close Word Study',exact:true});
        await expect(close).toHaveCount(1);
        await page.keyboard.press('Tab');await expect(close).toBeFocused();
        expect(await close.evaluate(e=>e.matches(':focus-visible'))).toBe(true);
        await expect(close).toHaveCSS('outline-style','solid');
        await expect.poll(async()=>{
          const focused=await geometry(page);
          const extent=await close.evaluate(element=>{const style=getComputedStyle(element);return parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset);});
          return focused.hit&&focused.close.top-extent>=focused.stack&&focused.close.bottom+extent<=(width===1280?900:844);
        }).toBe(true);
        const focused=await geometry(page);
        console.log('Close focus geometry',JSON.stringify({name,state,...focused}));
        expect(focused.verse.right).toBeLessThan(focused.close.left);
        if(state==='long') expect(await page.locator('#wordStudyDefinition').textContent()).toHaveLength(1425);
        if(state==='long') await page.screenshot({path:testInfo.outputPath('word-study.png')});
        if(width===1280) await close.click();else await close.tap();
        await expect(page.locator('#wordStudyPanel')).toBeHidden();await expect(word).toBeFocused();
        if(fullscreen) await expect(page.locator('#view-reader')).toHaveClass(/reader-fullscreen/);
      });
    }
    test('pointer scroll-back and reverse keyboard navigation preserve Close access',async({page})=>{
      const word=await openResult(page,'long');
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});
      await scrollPanel(page,'start');await scrollPanel(page,'within');await scrollPanel(page,'start');
      const returned=await geometry(page);
      expect(returned.hit).toBe(true);
      expect(returned.close.top).toBeGreaterThanOrEqual(returned.stack+4);
      expect(returned.close.bottom).toBeLessThanOrEqual(width===1280?900:844);
      const close=page.getByRole('button',{name:'Close Word Study',exact:true});
      if(width===1280)await close.click();else await close.tap();
      await expect(page.locator('#wordStudyPanel')).toBeHidden();await expect(word).toBeFocused();
      await word.click();
      const first=page.locator('#wordStudyOriginalTokens button').first();await expect(first).toBeVisible();
      await first.focus();await page.keyboard.press('Shift+Tab');await expect(close).toBeFocused();
      await expect.poll(async()=>{
        const focused=await geometry(page);
        const extent=await close.evaluate(element=>{const style=getComputedStyle(element);return parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset);});
        return focused.hit&&focused.close.top-extent>=focused.stack&&focused.close.bottom+extent<=(width===1280?900:844);
      }).toBe(true);
      await page.keyboard.press('Enter');
      await expect(page.locator('#wordStudyPanel')).toBeHidden();await expect(word).toBeFocused();
      if(fullscreen)await expect(page.locator('#view-reader')).toHaveClass(/reader-fullscreen/);
    });
    test('long result honors Reader clearance and scrolls beyond the panel boundary',async({page})=>{
      await openResult(page,'long');
      await scrollPanel(page,'within');
      const token=page.locator('.word-study-original-token').last();
      await token.evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
      const g=await geometry(page);
      const tokenTop=await token.evaluate(e=>e.getBoundingClientRect().top);
      expect(tokenTop).toBeGreaterThanOrEqual(g.stack+4);
      await scrollPanel(page,'boundary');
      const boundary=await geometry(page);
      expect(boundary.header.top).toBeLessThan(boundary.stack);
      expect(boundary.header.bottom).toBeLessThanOrEqual(boundary.panel.bottom+1);
      await scrollPanel(page,'beyond');
      const beyond=await geometry(page);
      expect(beyond.panel.bottom).toBeLessThan(beyond.stack);
      expect(beyond.header.bottom).toBeLessThan(beyond.stack);
      expect(beyond.hit).toBe(false);
    });
    test('Escape and disconnected activating words remain safe',async({page})=>{
      const word=await openResult(page,'long');await scrollPanel(page,'within');
      await page.keyboard.press('Escape');await expect(page.locator('#wordStudyPanel')).toBeHidden();await expect(word).toBeFocused();
      await word.click();await expect(page.locator('#wordStudyPanel')).not.toHaveAttribute('data-word-study-state','loading');
      await word.evaluate(e=>{window.detachedStudyWord=e;e.remove();e.focus=()=>{throw new Error('Detached word focused');};});
      await page.locator('#wordStudyHeading').press('Escape');await expect(page.locator('#wordStudyPanel')).toBeHidden();
    });
  });
}

test('late Word Study fonts cannot scroll back after the reader passes the panel',async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await page.evaluate(async()=>{
    await initializeBibleExperience();
    await changeTranslation('web');
    await navigateReaderToPassage('john',1);
    await document.fonts.ready;
    await WordStudyLoader.ensure();
  });
  await page.locator('[data-word-study-term="upon"]').first().click();
  const token=page.locator('.word-study-original-token').first();
  await expect(token).toBeVisible();
  await page.evaluate(()=>{
    const gate=new Promise(resolve=>{window.releaseStudyFonts=resolve;});
    Object.defineProperty(document.fonts,'ready',{configurable:true,get:()=>gate});
  });
  await token.click();
  await expect(token).toBeFocused();
  await scrollPanel(page,'beyond');
  const before=await geometry(page);
  expect(before.panel.bottom).toBeLessThan(before.stack);
  await page.evaluate(async()=>{
    releaseStudyFonts();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  const after=await geometry(page);
  expect(after.y).toBe(before.y);
  expect(after.panel.bottom).toBeLessThan(after.stack);
  await expect(token).toBeFocused();
});
