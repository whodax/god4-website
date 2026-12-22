'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {manifest}=require('../tools/build-runtime.cjs');
test('runtime allowlist retains Ethiopian offline download and excludes development source',()=>{
  const {selected}=manifest();
  assert.ok(selected.includes('downloads/god4-ethiopian-readings.zip'));
  assert.ok(selected.includes('js/vendor/README.md'));
  assert.ok(selected.includes('auth/callback/index.html'));
  assert.ok(selected.includes('data/word-study/alignment/kjv-reviewed/NOTICE.md'));
  assert.ok(!selected.some(file=>/^(?:tools|tests|docs|workers|functions|\.github)\//.test(file)));
});
test('LRU retains a repeatedly read chapter while scans evict cold entries',async()=>{
  const calls=[];const realm=vm.createContext({AbortController,setTimeout,clearTimeout,
    fetch:async url=>{calls.push(url);return {ok:true,json:async()=>({url})};}});
  vm.runInContext(fs.readFileSync('js/word-study/alignment.js','utf8').replace('return {createProvider:createProvider,','return {loadChapter:loadChapter,createProvider:createProvider,'),realm);
  for(let i=0;i<30;i++){await realm.WordStudyAlignment.loadChapter('cold-'+i);await realm.WordStudyAlignment.loadChapter('hot');}
  assert.equal(calls.filter(url=>url==='hot').length,1);
  await realm.WordStudyAlignment.loadChapter('cold-0');assert.equal(calls.filter(url=>url==='cold-0').length,2);
});
test('LRU still retries rejected chapter requests',async()=>{
  let attempts=0;const realm=vm.createContext({AbortController,setTimeout,clearTimeout,
    fetch:async()=>{if(++attempts===1)throw Error('offline');return {ok:true,json:async()=>({})};}});
  vm.runInContext(fs.readFileSync('js/word-study/alignment.js','utf8').replace('return {createProvider:createProvider,','return {loadChapter:loadChapter,createProvider:createProvider,'),realm);
  assert.equal(await realm.WordStudyAlignment.loadChapter('retry'),null);
  assert.ok(await realm.WordStudyAlignment.loadChapter('retry'));assert.equal(attempts,2);
});
