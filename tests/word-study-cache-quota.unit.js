'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
test('persistent cache quota failure preserves an old offline copy and returns successful network data',async()=>{
  const text=fs.readFileSync('sw.js','utf8');
  const region=text.split('// Word Study runtime cache begins')[1].split('// Word Study runtime cache ends')[0];
  const retained={id:'retained'},network={ok:true,headers:{get:()=> 'application/json'},clone:()=>network};
  let online=true,puts=0;
  const realm=vm.createContext({URL,Promise,caches:{open:async()=>({match:async()=>retained,put:async()=>{puts++;throw Error('QuotaExceededError');}})},
    fetch:async()=>{if(!online)throw Error('offline');return network;}});
  vm.runInContext(region+';globalThis.read=wordStudyData;',realm);
  assert.equal(await realm.read('chapter'),network);assert.equal(puts,1);
  online=false;assert.equal(await realm.read('chapter'),retained);
});
