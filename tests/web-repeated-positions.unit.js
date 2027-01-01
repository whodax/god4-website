'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {tokens}=require('../tools/audit-word-study-corpus');
const {graph}=require('../tools/web-candidate-engine.cjs');
const {reliablePair}=require('../tools/web-passage-proposals.cjs');
const {proposeRepeatedPositions,proposeGreekDeterminers,forcedExact}=require('../tools/web-repeated-positions.cjs');

function source(id,text,ownership) {
  const words=tokens(text);
  return {id,graph:graph(text,ownership.map(([index,position])=>[[[words[index].start,words[index].end]],[position]]))};
}
const record=(i,attributes={})=>({tokenIndex:i,status:'authoritative',strongsNumber:'H'+(i+1),language:'hebrew',...attributes});
const records=Array.from({length:6},(_,i)=>record(i));
const fixture='Run through waters and through many very wide valleys to rest.';
const englishA='Run through waters and through the many very wide valleys to rest.';
const englishB='Run through waters and through deep many very wide valleys to rest.';
const links=[[0,0],[1,1],[2,2],[4,3],[9,4],[11,5]];
const sources=[source('ult-v92',englishA,links),source('accepted-kjv',englishB,links)];
const occurrences=proposals=>proposals.map(p=>[p.english[0],p.positions[0]]);

test('repeated expression keeps each individually bracketed native token',()=>{
  assert.deepEqual(occurrences(proposeRepeatedPositions(fixture,records,sources)),[[1,1],[4,3]]);
});
test('all-optimal matching withholds either direction of an unmatched duplicate',()=>{
  const match=(a,b)=>a===b;
  assert.deepEqual([...forcedExact(['a','b','b','c','d'],['a','b','c','d'],match)],[[0,0],[3,2],[4,3]]);
  assert.deepEqual([...forcedExact(['a','b','c','d'],['a','b','b','c','d'],match)],[[0,0],[2,3],[3,4]]);
});
test('crossed English anchors and changed scope do not authorize a repeated word',()=>{
  const crossed=source('accepted-kjv','Run through valleys and through deep many very wide waters to rest.',
    [[0,0],[1,1],[2,4],[4,3],[9,2],[11,5]]);
  const negated=source('accepted-kjv','Run through waters and through not many very wide valleys to rest.',links);
  assert.deepEqual(proposeRepeatedPositions(fixture,records,[sources[0],crossed]),[]);
  assert.deepEqual(proposeRepeatedPositions(fixture,records,[sources[0],negated]),[]);
});
test('a mismatched or alternate witness cannot own the affected occurrence',()=>{
  const other=source('accepted-kjv',englishB,links.map(([i,p])=>[i,p===1?3:p]));
  const alternate=records.map((r,i)=>i===1?{...r,sameVerseAlternate:true}:r);
  assert.deepEqual(occurrences(proposeRepeatedPositions(fixture,records,[sources[0],other])),[]);
  assert.deepEqual(occurrences(proposeRepeatedPositions(fixture,alternate,sources)),[[4,3]]);
  assert.deepEqual(occurrences(proposeRepeatedPositions('Run [through] waters and through many very wide valleys to rest.',records,sources)),[[4,3]]);
});
test('the ASV Greek projection needs a separate eligible positional source',()=>{
  assert.equal(reliablePair('openbible-asv-greek','ult-v92'),true);
  for (const family of ['accepted-kjv','clear-bsb','berean-publisher','openbible-asv','openbible-asv-greek']) {
    assert.equal(reliablePair('openbible-asv-greek',family),false);
  }
});

const greek=[
  record(0,{language:'greek',strongsNumber:'G3588',morphology:'T-NSF'}),
  record(1,{language:'greek',strongsNumber:'G25',morphology:'N-NSF'})
];
const articleSources=[source('ult-v92','The love endures.',[[0,0],[1,1]]),
  source('openbible-asv-greek','The love remains.',[[0,0],[1,1]])];
const nounProof=[{english:[1],positions:[1],edges:[[1]],evidence:[{
  sources:['ult-v92','openbible-asv-greek'],sourceOrdinals:[[1],[1]]
}]}];
test('Greek article has both matching witnesses and agrees with the adjacent noun',()=>{
  assert.deepEqual(occurrences(proposeGreekDeterminers('The love lasts.',greek,articleSources,nounProof)),[[0,0]]);
});
test('Greek article requires exact grammar, scope, and a verified unconflicted common noun',()=>{
  const adjective=greek.map((r,i)=>i===1?{...r,morphology:'A-NSF'}:r);
  const gender=greek.map((r,i)=>i===1?{...r,morphology:'N-NSM'}:r);
  for (const witness of [adjective,gender,greek.map((r,i)=>i===0?{...r,adjacentReference:true}:r)]) {
    assert.deepEqual(proposeGreekDeterminers('The love lasts.',witness,articleSources,nounProof),[]);
  }
  for (const text of ['The, love lasts.','The Love lasts.','[The] love lasts.']) {
    assert.deepEqual(proposeGreekDeterminers(text,greek,articleSources,nounProof),[]);
  }
  assert.deepEqual(proposeGreekDeterminers('The love lasts.',greek,articleSources,[{...nounProof[0],conflict:true}]),[]);
  assert.deepEqual(proposeGreekDeterminers('The love lasts.',greek,[articleSources[0],source('openbible-asv-greek',
    'This love remains.',[[0,0],[1,1]])],nounProof),[]);
});

const {contextualPattern}=require('../tools/web-context-senses.cjs');
function contextual(text,bookId,term,entry) {
  const token=tokens(text).find(w=>w.term===term);
  return contextualPattern(token,{bookId,verseText:text},entry);
}
test('family term distinguishes Saul addressing David from a named child',()=>{
  const son=record(0,{strongsNumber:'H1121',morphology:'HNcmsc/Sp1cs'});
  const address=contextual('Saul said, “Is that your voice, my son David?”','1-samuel','son',son);
  assert.equal(address.rule,'contextual-family-form-of-address');
  assert.match(address.definition,/father-in-law/);
  assert.equal(contextual('A wife for my son Isaac','genesis','son',son).rule,'contextual-named-family-relationship');
  assert.equal(contextual('Someone said my son David','1-samuel','son',son),null);
});
test('the figurative verb is restricted to the explicit message context and source morphology',()=>{
  const stumble=record(0,{language:'greek',strongsNumber:'G4350',morphology:'V-PAI-3P'});
  assert.match(contextual('For they stumble at the word, being disobedient','1-peter','stumble',stumble).definition,/reject or disobey/);
  assert.equal(contextual('They stumble over the rough ground','1-peter','stumble',stumble),null);
  assert.equal(contextual('They stumble at the word','1-peter','stumble',{...stumble,morphology:'N-NSM'}),null);
});
