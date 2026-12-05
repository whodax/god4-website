'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const baseline=require('../docs/shell-100-kjv-inventory.json');
const {inventoryFor}=require('./word-study-kjv-inventory');

const scopeMethods=['sequence-scope','sequence-tagged','sequence-repeated','sequence-compound','sequence-affix',
  'sequence-bound-morpheme','sequence-construct','sequence-historical','sequence-particle','sequence-untagged'];
const sources={step:1,berean:2,asv:4,ult:8,clear:16};
const baselineRuntime='566244ff4aebbca153157b6f3d6f0efd8e2a4cbb';

function records(audit, publication, evidence){
  const inventory=inventoryFor(audit,publication,baseline,baselineRuntime);
  const indexed={},comparison={accepted:0,conflicting:0};
  for(const stats of Object.values(evidence.books)){
    comparison.accepted+=stats.comparisons.accepted;
    comparison.conflicting+=stats.comparisons.conflicting;
  }
  for(const row of evidence.candidates){
    const ordinal=scopeMethods.indexOf(row.method)+1;
    const sourceBits=row.sources.reduce((n,name)=>n|sources[name],0);
    assert.ok(ordinal&&sourceBits,row.method);
    const chapter=(indexed[row.bookId]??={})[row.chapter]??={};
    (chapter[row.verse]??=[]).push([row.spans,row.positions,sourceBits,ordinal,row.basis==='independent-phrase'?3:row.basis==='anchored-recheck'?2:1]);
  }
  const proof={baseline:baselineRuntime,positions:'Zero-based installed Reader word offsets and native indexes.',
    fields:['English spans','native positions','source mask','method ordinal','review pass'],sources,
    methods:Object.fromEntries(scopeMethods.map((key,i)=>[key,i+1])),comparison,recheck:evidence.recheck,directAgreement:evidence.directAgreement,
    publication:publication.stats,books:indexed};
  return {inventory,proof};
}

if(require.main===module){
  const [audit,publication,evidence,mode]=process.argv.slice(2);
  if(!audit||!publication||!evidence||!['--write','--check'].includes(mode))throw Error('Expected live audit, publication, sequence evidence and --write or --check');
  const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
  const {inventory,proof}=records(read(audit),read(publication),read(evidence));
  for(const [name,data] of [['inventory',inventory],['ot-evidence',proof]]){
    const file=path.join(__dirname,'../docs/shell-101-kjv-'+name+'.json');
    const bytes=JSON.stringify(data)+'\n';
    if(mode==='--check')assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),bytes,name);
    else fs.writeFileSync(file,bytes);
  }
  console.log(JSON.stringify({corpus:inventory.corpus,definitions:inventory.definitionBaseline,byLanguage:proof.publication.languages,recheck:proof.recheck}));
}
