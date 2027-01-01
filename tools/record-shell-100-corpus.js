'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const canon=require('../js/bible/canon');
const {tokens}=require('./audit-word-study-corpus');
const previous=require('../docs/shell-99-kjv-inventory.json');
const unchanged=require('../docs/shell-98-coverage.json');

const countFields=['eligibleWords','verifiedWords','suppliedWords','verses','fullyAlignedVerses','anyAlignedVerses','linkedContextDefinitions'];
const shape=row=>countFields.map(field=>row[field]);
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const empty=countFields.map(()=>0);
const sourceBit={step:1,berean:2,asv:4,ult:8};
const methodNumber={'lexical-core':1,'whole-scope':2,'resolved-multi-tag':3};
const acceptedCommit='d36479292499e08c58141fd6a94d0cdf18da4643';

function summarize(audit,evidence){
  for(const name of Object.keys(audit.editions).filter(id=>id!=='kjv')){
    assert.deepEqual(audit.editions[name],unchanged.editions[name],name);
    assert.deepEqual(audit.priority[name],unchanged.priority[name],name);
  }
  assert.deepEqual(audit.ethiopian,unchanged.ethiopian);
  assert.equal(audit.definitionPreservation.kjv,previous.corpus.at(-1));
  const priorGrammar=Object.values(previous.grammarExplanations).reduce((n,x)=>n+x,0);
  assert.equal(audit.kjvGrammarPreservation,priorGrammar);
  const kjv=audit.editions.kjv;
  assert.deepEqual([kjv.eligibleWords,kjv.suppliedWords],[previous.corpus[0],previous.corpus[2]]);
  const evidenceByBook=Map.groupBy(evidence.candidates,row=>row.bookId);
  assert.equal(evidenceByBook.size,39);
  const partition={old:empty.slice(),new:empty.slice()};
  const sourceAgreement={}, method={}, language={}, books={}, published={};
  const raise=(counter,key,words)=>{
    const row=counter[key]??=[0,0];
    row[0]++;
    row[1]+=words;
  };
  for(const id of canon.order('kjv')){
    const row=kjv.books[id], prior=previous.books[id];
    const {testament}=canon.book(id);
    const totals=shape(row);
    partition[testament]=add(partition[testament],totals);
    const chapters=Object.fromEntries(Object.entries(row.chapters).map(([chapter,data])=>{
      const next=shape(data), earlier=prior.chapters[chapter];
      assert.equal(next[0],earlier[0],id+' '+chapter);
      assert.equal(next[2],earlier[2],id+' '+chapter);
      assert.ok(next[1]>=earlier[1]&&next[6]>=earlier[6],id+' '+chapter);
      if(testament==='new')assert.equal(next[1],earlier[1],id+' '+chapter);
      return [chapter,next];
    }));
    const gains={aligned:totals[1]-prior.totals[1],lexicalDefinitions:totals[6]-prior.totals[6]};
    const rows=evidenceByBook.get(id)||[];
    const count=rows.reduce((n,c)=>n+tokens(c.english).length,0);
    assert.equal(gains.aligned,count,id+' source evidence by book');
    books[id]={totals,gains,chapters};
    if(!rows.length)continue;
    published[id]={};
    for(const row of rows){
      const words=tokens(row.english).length;
      raise(sourceAgreement,row.sources.join('+'),words);
      raise(method,row.method,words);
      raise(language,row.language,words);
      const source=row.sources.reduce((bits,name)=>bits|sourceBit[name],0);
      const chapter=published[id][row.chapter]??={};
      (chapter[row.verse]??=[]).push([row.start,row.end,row.position,source,methodNumber[row.method]]);
    }
  }
  assert.equal(Object.keys(books).length,66);
  assert.deepEqual(add(partition.old,partition.new),shape(kjv));
  const priorityTop500=Object.fromEntries(Object.entries(audit.kjvTop500).map(([id,row])=>[id,[row.eligible,row.verified,row.linkedContext]]));
  assert.deepEqual(Object.keys(priorityTop500),Object.keys(previous.priorityTop500));
  const grammarTotal=Object.values(audit.kjvGrammaticalExplanations).reduce((n,x)=>n+x,0);
  assert.equal(grammarTotal,priorGrammar);
  const releaseInventory={baseline:acceptedCommit,fields:countFields,corpus:shape(kjv),testaments:partition,books,
    fullyAlignedBooks:Object.keys(books).filter(id=>books[id].totals[0]===books[id].totals[1]),
    fullyAlignedChapterCount:Object.values(books).flatMap(book=>Object.values(book.chapters)).filter(row=>row[0]&&row[0]===row[1]).length,
    priorityFields:['eligible','verified','linkedContextDefinitions'],priorityTop500,
    definitionBaseline:{preserved:audit.definitionPreservation,gains:audit.kjvDefinitionGains,preservedGrammar:audit.kjvGrammarPreservation},
    grammarExplanations:audit.kjvGrammaticalExplanations,
    verifiedUnchanged:{editions:Object.keys(audit.editions).filter(id=>id!=='kjv'),ethiopian:Object.keys(audit.ethiopian.books)}};
  return {releaseInventory,scopeEvidence:{baseline:acceptedCommit,positions:'Zero-based offsets and native indexes in the installed KJV Reader.',
    fields:['start','end','native position','source mask','method'],sourceBit,methodNumber,comparisons:evidence.comparisons,
    groups:evidence.candidates.length,byMethod:method,byLanguage:language,bySourceAgreement:sourceAgreement,books:published}};
}

if(require.main===module){
  const [audit,evidence,mode]=process.argv.slice(2);
  if(!audit||!evidence||!['--write','--check'].includes(mode))throw Error('Expected corpus audit, correspondence audit and --write or --check');
  const load=file=>JSON.parse(fs.readFileSync(file,'utf8'));
  const {releaseInventory,scopeEvidence}=summarize(load(audit),load(evidence));
  for(const [name,data] of [['inventory',releaseInventory],['ot-evidence',scopeEvidence]]){
    const file=path.join(__dirname,'../docs/shell-100-kjv-'+name+'.json');
    const output=JSON.stringify(data)+'\n';
    if(mode==='--check')assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),output,file);
    else fs.writeFileSync(file,output);
  }
  console.log(JSON.stringify({testaments:releaseInventory.testaments,groups:scopeEvidence.groups,byLanguage:scopeEvidence.byLanguage}));
}
