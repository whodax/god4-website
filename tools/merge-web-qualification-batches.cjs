'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const canon=require('../js/bible/canon');
const {hash}=require('./build-word-study-chapter-packages.cjs');
const {safeOutput}=require('./generate-web-candidates.cjs');

function merge(output,inputs){
  const out=safeOutput(output), shards=inputs.map(directory=>{
    const bytes=fs.readFileSync(path.join(directory,'summary.json'));
    return {directory,digest:hash(bytes),summary:JSON.parse(bytes)};
  });
  assert.ok(shards.length>=2);
  const baselineRevision=shards[0].summary.baselineRevision,knowledgeSha256=shards[0].summary.knowledgeSha256;
  const summary={baselineRevision,knowledgeSha256,sourceCandidateSummarySha256:hash(shards.map(v=>v.summary.sourceCandidateSummarySha256)),
    sourcePins:shards.map(v=>v.summary.sourcePins),qualifiedManifests:shards.map(v=>v.digest),books:{},candidateFiles:{},
    accepted:0,withheld:0,implicit:0,reasons:{},channels:{},qualifiedFromAttachedGrammar:0,independentHumanApprovals:0};
  for(const {summary:s} of shards){
    assert.equal(s.baselineRevision,baselineRevision);
    assert.equal(s.knowledgeSha256,knowledgeSha256);
    assert.equal(s.controlsOnly,false);
    for(const key of ['accepted','withheld','implicit','qualifiedFromAttachedGrammar'])summary[key]+=s[key]||0;
    for(const key of ['reasons','channels'])for(const [name,count] of Object.entries(s[key]))summary[key][name]=(summary[key][name]||0)+count;
  }
  fs.mkdirSync(out,{recursive:true});
  for(const book of canon.order('web')){
    const matches=shards.filter(v=>Object.hasOwn(v.summary.books,book));
    assert.equal(matches.length,1,'Expected one qualifying batch for '+book);
    const {directory,summary:s}=matches[0],file=book+'.jsonl',bytes=fs.readFileSync(path.join(directory,file));
    assert.equal(hash(bytes),s.candidateFiles[file]);
    fs.writeFileSync(path.join(out,file),bytes);
    summary.books[book]=s.books[book];summary.candidateFiles[file]=s.candidateFiles[file];
  }
  assert.equal(Object.values(summary.books).reduce((n,b)=>n+b.accepted,0),summary.accepted);
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
  console.log({accepted:summary.accepted,withheld:summary.withheld,books:Object.keys(summary.books).length});
  return summary;
}

if(require.main===module)try{merge(process.argv[2],process.argv.slice(3));}catch(error){console.error(error);process.exitCode=1;}
module.exports={merge};
