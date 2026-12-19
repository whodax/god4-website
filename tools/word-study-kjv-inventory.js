'use strict';

const assert=require('node:assert/strict');
const canon=require('../js/bible/canon');
const unaffected=require('../docs/shell-98-coverage.json');

const totals=(left,right)=>left.map((value,i)=>value+right[i]);
const priority=row=>[row.eligible,row.verified,row.linkedContext];

function inventoryFor(audit,publication,baseline,baselineRuntime){
  const floor=()=>baseline.fields.map(()=>0);
  const grid=row=>baseline.fields.map(field=>row[field]);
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
  return inventory;
}

module.exports={inventoryFor};
