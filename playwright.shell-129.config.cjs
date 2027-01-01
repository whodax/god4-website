'use strict';
process.env.GOD4_TEST_CONSOLIDATED='1';
const path=require('node:path');
const base=require('./playwright.config');
module.exports={...base,testDir:path.resolve(__dirname,'tests'),
  outputDir:path.resolve(__dirname,'.shell-111/shell129/browser-results'),workers:1,retries:0,
  use:{...base.use,baseURL:process.env.SHELL129_PREVIEW||base.use.baseURL,trace:'retain-on-failure'},
  projects:[
    {name:'scope',testMatch:/word-study-shell-129(?:-migration)?\.spec\.js$/},
    {name:'controls',testMatch:/word-study-shell-(?:124|125|126|127|128)(?:-migration)?\.spec\.js$/},
    {name:'upgrade',testMatch:/mobile-translation-upgrade\.spec\.js$/,grep:/installed cache 125/},
    {name:'preservation',testMatch:/(?:offline-translation-management|ethiopian-reader-controls|android-offline-narration|reader-voice-command-isolation)\.spec\.js$/,
      grep:/dialog lists fresh translations|Ethiopian Read Aloud|pickers use the page theme|going offline keeps the cloud preference|manual Play waits for microphone end/}
  ],
  reporter:[['json',{outputFile:__dirname+'/.shell-111/shell129/browser.json'}],['line']]};
