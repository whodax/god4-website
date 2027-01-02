'use strict';
process.env.GOD4_TEST_CONSOLIDATED='1';
const path=require('node:path');
const base=require('./playwright.config');
module.exports={...base,outputDir:path.join(__dirname,'.shell-111/shell144/browser-results'),workers:1,retries:0,
  globalSetup:process.env.SHELL144_PREVIEW?undefined:base.globalSetup,
  use:{...base.use,baseURL:process.env.SHELL144_PREVIEW||base.use.baseURL,trace:'retain-on-failure'},
  projects:[
    {name:'catholic',testMatch:/word-study-(?:shell-132|shell-139|shell-140|shell-141|shell-142|shell-143|shell-144|original-language-provider)\.spec\.js$/},
    {name:'preservation',testMatch:/(?:word-study-shell-129|word-study-shell-128|catholic-bible|ethiopian-reader-controls|android-offline-narration)\.spec\.js$/,
      grep:/startup|positional WEB additions|WEB Hebrew and Greek additions|retained WEB compact packages|Ethiopian Read Aloud|going offline keeps the cloud preference|original language|original-language/i},
    {name:'upgrade',testMatch:/mobile-translation-upgrade\.spec\.js$/,grep:/installed cache 125.*waits for acceptance.*390px/}
  ],
  reporter:[['json',{outputFile:__dirname+'/.shell-111/shell144/browser.json'}],['line']]};
