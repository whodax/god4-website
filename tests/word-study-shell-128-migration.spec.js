'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {execFileSync}=require('node:child_process');

test('127 retained WEB data survives 128 upgrade and the previous package is recoverable',async({browser})=>{
  test.setTimeout(180000);
  const root=path.resolve(__dirname,'..'),old=new Map(),projection=require('../tools/build-runtime.cjs').manifest();
  const revision='188a8406ce22c1b45ffee56b1c861a55fbbe6045';
  let current=false;
  const server=http.createServer((req,res)=>{
    try{
      const pathname=new URL(req.url,'http://localhost').pathname;
      const file=pathname==='/'?'index.html':pathname==='/offline'?'offline.html':pathname.slice(1);
      const local=path.resolve(root,file);
      if(!local.startsWith(root+path.sep)){res.writeHead(404).end();return;}
      if(!current&&!old.has(file))old.set(file,execFileSync('git',['show',revision+':'+file],
        {cwd:root,maxBuffer:32e6,stdio:['ignore','pipe','ignore']}));
      const body=current?(projection.rewritten.get(file)||fs.readFileSync(local)):old.get(file);
      const type=/\.js$/.test(file)?'application/javascript':/\.json$/.test(file)?'application/json':
        /\.css$/.test(file)?'text/css':/\.woff2$/.test(file)?'font/woff2':'text/html';
      res.writeHead(200,{'content-type':type,'cache-control':'no-store'}).end(body);
    }catch{res.writeHead(404).end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port,context=await browser.newContext(),page=await context.newPage();
  async function study(book,chapter,verse,term,gold){
    await page.evaluate(async p=>{await initializeBibleExperience();await changeTranslation('web');
      await navigateReaderToPassage(p.book,p.chapter,p.verse);},{book,chapter,verse});
    await page.locator('#readerContent [data-verse-number="'+verse+'"] [data-word-study-term="'+term+'"]').first().press('Enter');
    await expect(page.locator('#wordStudyPanel')).toBeVisible();
    await expect(page.locator('#wordStudyOriginalTokens [data-aligned="true"]')).toHaveCount(gold);
    await page.keyboard.press('Escape');
  }
  try{
    await page.goto(origin+'/?study-packages=127');
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
    await page.evaluate(async()=>{if(!(await BibleTranslationLoader.retain('web')).ok)throw Error('Retain WEB');});
    await study('philemon',1,10,'onesimus',1);
    await study('genesis',2,11,'havilah',0);
    current=true;
    await page.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration()).update();});
    await expect(page.locator('#pwaUpdateButton')).toBeVisible();
    await Promise.all([page.waitForEvent('load'),page.locator('#pwaUpdateButton').click()]);
    await context.setOffline(true);
    await page.goto(origin+'/?study-packages=128');
    await study('philemon',1,10,'onesimus',1);
    await study('genesis',2,11,'havilah',0);
    await context.setOffline(false);
    await page.reload();
    await study('genesis',2,11,'havilah',1);
    await context.setOffline(true);
    await page.goto(origin+'/?study-packages=128&study-recovery=previous');
    await study('genesis',2,11,'havilah',0);
    await study('philemon',1,10,'onesimus',1);
    await page.goto(origin+'/?study-packages=128');
    await study('genesis',2,11,'havilah',1);
  }finally{
    await context.setOffline(false);
    await context.close();
    await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
  }
});
