'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const canon=require('../js/bible/canon');
const baseline=require('../docs/shell-100-kjv-inventory.json');
const unaffected=require('../docs/shell-98-coverage.json');

const floor=()=>baseline.fields.map(()=>0);
const totals=(left,right)=>left.map((value,i)=>value+right[i]);
const grid=row=>baseline.fields.map(field=>row[field]);
const priority=row=>[row.eligible,row.verified,row.linkedContext];
const scopeMethods=['sequence-scope','sequence-tagged','sequence-repeated','sequence-compound','sequence-affix',
  'sequence-bound-morpheme','sequence-construct','sequence-historical','sequence-particle','sequence-untagged'];
const sources={step:1,berean:2,asv:4,ult:8,clear:16};
const baselineRuntime='566244ff4aebbca153157b6f3d6f0efd8e2a4cbb';

function records(audit, publication, evidence){
  assert.equal(audit.definitionPreservation.kjv,baseline.corpus[6]);
  const originalGrammar=Object.values(baseline.grammarExplanations).reduce((n,value)=>n+value,0);
  assert.equal(audit.kjvGrammarPreservation,originalGrammar);
  const grammar=Object.values(audit.kjvGrammaticalExplanations).reduce((n,value)=>n+value,0);
  assert.ok(grammar>=originalGrammar);
  for(const name of Object.keys(audit.editions).filter(name=>name!=='kjv')){
    assert.deepEqual(audit.editions[name],unaffected.editions[name],name);
    assert.deepEqual(audit.priority[name],unaffected.priority[name],name);
  }
  assert.deepEqual(audit.ethiopian,unaffected.ethiopian);
  const kjv=audit.editions.kjv, out=grid(kjv);
  assert.equal(out[0],baseline.corpus[0]);
  assert.equal(out[2],baseline.corpus[2]);
  assert.equal(out[6]-baseline.corpus[6],audit.kjvDefinitionGains.previouslyAligned+audit.kjvDefinitionGains.newlyAligned);
  const books={},testaments={old:floor(),new:floor()},wordForms={};
  for(const id of canon.order('kjv')){
    const {testament}=canon.book(id),previous=baseline.books[id];
    const current=kjv.books[id],summary=grid(current);
    assert.equal(summary[0],previous.totals[0],id);
    assert.equal(summary[2],previous.totals[2],id);
    const gains={aligned:summary[1]-previous.totals[1],lexicalDefinitions:summary[6]-previous.totals[6]};
    assert.equal(gains.aligned,publication.stats.books[id]?.words||0,id);
    const chapters=Object.fromEntries(Object.entries(current.chapters).map(([number,data])=>{
      const next=grid(data),before=previous.chapters[number];
      assert.equal(next[0],before[0],id+' '+number);
      assert.equal(next[2],before[2],id+' '+number);
      assert.ok(next[1]>=before[1]&&next[6]>=before[6],id+' '+number);
      if(testament==='new')assert.equal(next[1],before[1],id+' '+number);
      return [number,next];
    }));
    books[id]={totals:summary,gains,chapters};
    testaments[testament]=totals(testaments[testament],summary);
  }
  assert.equal(Object.keys(books).length,66);
  assert.deepEqual(totals(testaments.old,testaments.new),out);
  assert.deepEqual(Object.keys(audit.kjvTop500),Object.keys(baseline.priorityTop500));
  for(const [word,row] of Object.entries(audit.kjvTop500))wordForms[word]=priority(row);
  const wholeBooks=Object.keys(books).filter(id=>books[id].totals[1]===books[id].totals[0]);
  const wholeChapters=Object.values(books).flatMap(book=>Object.values(book.chapters)).filter(row=>row[0]&&row[0]===row[1]);
  const inventory={baseline:baselineRuntime,fields:baseline.fields,corpus:out,testaments,books,fullyAlignedBooks:wholeBooks,
    fullyAlignedChapterCount:wholeChapters.length,priorityFields:baseline.priorityFields,priorityTop500:wordForms,
    definitionBaseline:{preserved:audit.definitionPreservation,gains:audit.kjvDefinitionGains,
      preservedGrammar:audit.kjvGrammarPreservation,newGrammar:grammar-originalGrammar},
    grammarExplanations:audit.kjvGrammaticalExplanations,verifiedUnchanged:baseline.verifiedUnchanged};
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
