'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const [origin,output]=process.argv.slice(2);
if(!/^https:\/\/[a-f0-9]{8}\.god4-us\.pages\.dev$/.test(origin)||!output)throw Error('Expected immutable development preview and report path');
const manifest=JSON.parse(fs.readFileSync('.shell-111/runtime-manifest.json','utf8'));
const files=Object.keys(manifest.sha256).filter(file=>!['_headers','_routes.json','_redirects'].includes(file));
let next=0,matched=0;const failures=[];
async function request(file){
  const route=file==='index.html'?'':file.endsWith('/index.html')?file.slice(0,-10):file.endsWith('.html')?file.slice(0,-5):file;
  for(let attempt=0;attempt<3;attempt++){
    try{
      const response=await fetch(origin+'/'+route,{signal:AbortSignal.timeout(20000)});
      const body=Buffer.from(await response.arrayBuffer());
      const hash=createHash('sha256').update(body).digest('hex');
      if(response.ok&&hash===manifest.sha256[file])return;
      if(attempt===2)throw Error('HTTP '+response.status+' / body mismatch');
    }catch(error){if(attempt===2)throw error;}
  }
}
async function main(){
  await Promise.all(Array.from({length:12},async()=>{
    while(next<files.length){const file=files[next++];try{await request(file);matched++;}catch(error){failures.push({file,error:error.message});}}
  }));
  const exposure=[];
  for(const route of ['/tools/web-repeated-positions.cjs','/tools/audit-web-positional-increment.cjs','/docs/shell-129-engineering.md','/docs/shell-129-positional-evaluation.json','/tools/build-passage-knowledge.cjs','/tools/qualify-web-passage-increment.cjs','/docs/shell-128-unresolved-population.json','/docs/linguistic-review/shell-128-web/index.json','/tools/enrich-web-candidates.cjs','/tools/web-source-grammar.cjs','/docs/linguistic-review/shell-127-web.csv','/_redirects','/_headers','/_routes.json','/tools/build-web-philemon-reviewed.cjs','/tools/word-study-web-philemon-decisions.cjs','/tools/build-word-study-chapter-packages-v2.cjs','/tools/report-shell-124-philemon.cjs','/tests/word-study-shell-124.spec.js','/docs/shell-124-engineering.md','/docs/shell-124-productivity.json','/tools/build-word-study-chapter-packages.cjs','/tools/verify-word-study-chapter-packages.cjs','/tools/word-study-chapter-pilot.json','/tests/word-study-shell-123.spec.js','/docs/shell-123-engineering.md','/docs/shell-123-production-gates.json','/tools/build-runtime.cjs','/tools/build-kjv-catalog-route.js','/tools/word-study-book-reviews/genesis.json','/tests/word-study-alignment.unit.js','/docs/shell-110-word-study.md','/docs/shell-119-word-study.md','/docs/shell-120-word-study.md','/tools/word-study-book-reviews/ezekiel.json','/docs/shell-121-word-study.md','/docs/shell-121-research-checkpoint.json','/tools/word-study-book-reviews/psalms.json','/tests/word-study-shell-121.spec.js','/docs/shell-122-word-study.md','/docs/shell-122-research-checkpoint.json','/tools/word-study-book-reviews/jeremiah.json','/tests/word-study-shell-122.spec.js','/docs/shell-122-kjv-66-book-reconciliation.json','/AGENTS.md','/_worker.js','/workers/tts-rate-limit/worker.js','/functions/api/tts.js','/package.json','/wrangler.toml','/.git/config','/does-not-exist','/api/tts']){
    const response=await fetch(origin+route),body=await response.text();
    exposure.push({route,status:response.status,bytes:Buffer.byteLength(body),custom404:body.includes('Page not found — GOD4.us'),json:response.headers.get('content-type')?.includes('application/json')});
    if(route==='/api/tts'?response.status!==405:response.status!==404)failures.push({file:route,error:'Unexpected public route status '+response.status});
    if(route==='/api/tts'){
      try{JSON.parse(body);if(!response.headers.get('content-type')?.includes('application/json'))throw Error();}
      catch{failures.push({file:route,error:'Expected a JSON API response body'});}
    }else if(!body.includes('Page not found — GOD4.us'))failures.push({file:route,error:'Expected the actual custom 404 response body'});
  }
  const response=await fetch(origin+'/');
  const report={preview:origin,runtime:manifest.revision,checked:files.length,matched,failures,
    manifestSha256:createHash('sha256').update(JSON.stringify(manifest.sha256)).digest('hex'),robots:response.headers.get('x-robots-tag'),exposure};
  if(!/noindex/i.test(report.robots||''))failures.push({file:'/',error:'Preview noindex missing'});
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));if(failures.length)process.exitCode=1;
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
