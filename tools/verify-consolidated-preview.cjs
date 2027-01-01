'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{hash}=require('./build-word-study-chapter-packages.cjs');
const [origin,output]=process.argv.slice(2);assert.match(origin||'',/^https:\/\/[a-f0-9]{8}\.god4-us\.pages\.dev$/);
const manifest=JSON.parse(fs.readFileSync('.shell-111/runtime-manifest.json')),entries=manifest.consolidation.entries,results=[],failures=[];let next=0;
async function check(e) {
 for(let attempt=0;attempt<3;attempt++)try {
  const redirect=await fetch(origin+e.source,{redirect:'manual',signal:AbortSignal.timeout(20000)});assert.equal(redirect.status,302);
  const target=new URL(redirect.headers.get('location'),origin);assert.equal(target.origin,origin);assert.equal(target.pathname,e.target);assert.equal(target.search,'');
  const response=await fetch(origin+e.source,{signal:AbortSignal.timeout(20000)}),body=Buffer.from(await response.arrayBuffer());assert.equal(response.status,200);assert.match(response.headers.get('content-type')||'',/^application\/json/);
  assert.equal(hash(body),e.mergedSha256);assert.equal(new URL(response.url).pathname,e.target);
  const data=JSON.parse(body);assert.equal(hash({senses:data.senses,verses:data.verses}),e.contextProjectionSha256);assert.equal(hash(Object.fromEntries(Object.entries(data).filter(([k])=>/^[1-9]\d*$/.test(k)))),e.reviewProjectionSha256);
  results.push({source:e.source,target:e.target,redirectStatus:302,actualBodySha256:hash(body),bothOriginalProjectionsVerified:true});return;
 }catch(error){if(attempt===2)failures.push({source:e.source,error:error.message});}
}
(async()=>{await Promise.all(Array.from({length:8},async()=>{while(next<entries.length)await check(entries[next++]);}));const report={origin,runtime:manifest.revision,redirectsExpected:entries.length,verified:results.length,failures,results:results.sort((a,b)=>a.source.localeCompare(b.source)),sourceFilesRetained:true};fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log({verified:results.length,failures:failures.length});assert.equal(failures.length,0);assert.equal(results.length,1023);})().catch(e=>{console.error(e);process.exitCode=1});
