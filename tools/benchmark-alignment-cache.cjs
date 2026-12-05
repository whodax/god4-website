'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const {performance}=require('node:perf_hooks');
const before=require('node:child_process').execFileSync('git',['show','0d69bbbc8bfb2592c5a1a41b4fcd0a076100a982:js/word-study/alignment.js'],{encoding:'utf8'});
const change=code=>code.replace('    return chapterRequests.get(url);',`    var cached = chapterRequests.get(url);
    chapterRequests.delete(url);
    chapterRequests.set(url,cached);
    return cached;`);
async function sample(code,pattern){
  let fetches=0;
  const realm=vm.createContext({AbortController,setTimeout,clearTimeout,fetch:async()=>{fetches++;return {ok:true,json:async()=>({})};}});
  vm.runInContext(code.replace('return {createProvider:createProvider,','return {loadChapter:loadChapter,createProvider:createProvider,'),realm);
  const start=performance.now();
  for(const url of pattern)await realm.WordStudyAlignment.loadChapter(url);
  return {accesses:pattern.length,fetches,hits:pattern.length-fetches,milliseconds:Math.round((performance.now()-start)*100)/100};
}
async function main(){
  const patterns={repeated: Array.from({length:80},(_,i)=>['hot','warm','other'][i%3]),
    scanWithHotPassage:Array.from({length:100},(_,i)=>['chapter-'+i,'hot']).flat(),
    sequential:Array.from({length:80},(_,i)=>'chapter-'+i)};
  const report={};
  for(const [name,pattern]of Object.entries(patterns))report[name]={fifo:await sample(before,pattern),lru:await sample(change(before),pattern)};
  fs.writeFileSync('docs/shell-111-memory-cache.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}
if(require.main===module)main();
module.exports={change,sample};
