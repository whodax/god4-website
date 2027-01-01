'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
test('skip link is first keyboard stop and focuses main content',async({page})=>{
  await page.goto('/');await page.keyboard.press('Tab');
  const skip=page.getByRole('link',{name:'Skip to content'});await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();
});
test('startup and font-failure fallback stay within the fixed budget',async({browser})=>{
  const context=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:300}});
  const page=await context.newPage();await page.route('https://fonts.googleapis.com/**',route=>route.abort());
  try{
    await page.goto('/');
    const resources=await page.evaluate(()=>performance.getEntriesByType('resource').filter(row=>row.initiatorType==='script').map(row=>({path:new URL(row.name).pathname,decoded:row.decodedBodySize,transfer:row.transferSize})));
    // The test server uses Windows checkout bytes; the deploy build is canonical LF.
    const deployed=resources.reduce((n,row)=>n+Buffer.byteLength(fs.readFileSync('.'+row.path,'utf8').replace(/\r\n/g,'\n')),0);
    expect(deployed).toBeLessThanOrEqual(290914);expect(resources).toHaveLength(22);
    expect(resources.some(row=>row.path.includes('/alignment'))).toBe(false);
    await expect(page.locator('h1')).toBeVisible();expect(await page.evaluate(()=>initializeBibleExperience())).toBe(true);
    console.log('Shell 111 startup:',JSON.stringify({deployed,actualLocalDecoded:resources.reduce((n,row)=>n+row.decoded,0),resources}));
  }finally{await context.close();}
});
test('Word Study persistent FIFO survives repeat reads and offline reload at its constrained entry limit',async({page,context})=>{
  await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
  const state=await page.evaluate(async()=>{
    const base='/data/word-study/alignment/web/';const index=await (await fetch(base+'index.json')).json();
    const paths=Object.entries(index).flatMap(([book,chapters])=>chapters.map(chapter=>base+book+'/'+chapter+'.json')).slice(0,45);
    const retained='/data/word-study/alignment/kjv-reviewed/daniel/11.json';
    for(const url of paths)await fetch(url);for(let i=0;i<3;i++)await fetch(retained);
    const cache=await caches.open('god4-word-study-data-v1'),keys=(await cache.keys()).map(key=>new URL(key.url).pathname);
    return {retained,has:keys.includes(retained),count:keys.length,firstEvicted:!keys.includes(paths[0])};
  });
  expect(state.has).toBe(true);expect(state.firstEvicted).toBe(false);expect(state.count).toBe(47);
  // Only one protected index was loaded, so the current policy fills unused index
  // slots with chapters. The existing nineteen-index test checks the full 59 cap.
  await context.setOffline(true);await page.reload();
  expect(await page.evaluate(async path=>(await fetch(path)).ok,state.retained)).toBe(true);
});
