'use strict';

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const test=require('node:test');
const {tokens}=require('../tools/audit-word-study-corpus');
const {compileVerse,rankedBooks}=require('../tools/publish-kjv-book-review');

function fixture(){
  const verseText='The fields and fields';
  const context={bookId:'obadiah',chapter:1,verse:19,verseText};
  const records=['שְׂדֵה','שְׂדֵה'].map((surface,tokenIndex)=>({
    surface,tokenIndex,strongsNumber:'H7704',morphology:'HNcmsc',language:'hebrew',status:'authoritative'
  }));
  const fingerprint=createHash('sha256').update(JSON.stringify([verseText,records.map(({surface,strongsNumber,morphology,language})=>
    [surface,strongsNumber,morphology,language])])).digest('hex');
  const eligible=tokens(verseText).slice(1);
  return {context,records,eligible,fingerprint,priorMeanings:new Map(),corrections:[],
    plan:[['1','0','noun','The fields of the first named region.'],
      ['2','-','conjunction','English joins the two phrases explicitly.'],
      ['3','1','noun','The fields of the second named region.']]};
}

test('book ranking uses eligible words across all 39 Old Testament books',()=>{
  assert.equal(rankedBooks.length,39);
  assert.deepEqual(rankedBooks.slice(0,10),['obadiah','haggai','nahum','jonah','habakkuk','zephaniah','malachi','joel','song-of-solomon','ruth']);
});

test('book publication rejects stale witnesses, supplied words and skipped words',()=>{
  const input=fixture();
  assert.throws(()=>compileVerse({...input,fingerprint:'stale'}),/verse or native witness changed/);
  assert.throws(()=>compileVerse({...input,plan:[['0','0','article','The determiner for the field.'],...input.plan]}),
    /invalid or repeated occurrence The/);
  assert.throws(()=>compileVerse({...input,plan:input.plan.slice(1)}),/review does not cover every eligible word/);
});

test('book review binds repeated words to separate positions and keeps an implicit word out of gold',()=>{
  const result=compileVerse(fixture());
  assert.deepEqual(result.row[2].map(([spans,owners])=>[spans,owners]),[[[[4,10]],[0]],[[[15,21]],[1]]]);
  assert.deepEqual(result.row[3],[[11,14,'conjunction','English joins the two phrases explicitly.']]);
  assert.deepEqual(result.row[7].map(([start,end,owners])=>[start,end,owners]),[[4,10,[0]],[15,21,[1]]]);
});

test('one exact evidence review resolves duplicate withholding records for the same occurrence',()=>{
  const input=fixture();
  const {surface,strongsNumber,morphology,language}=input.records[0];
  const withheld={spans:[[4,10]],positions:[0],witness:[[surface,strongsNumber,morphology,language]]};
  const duplicates=[{...withheld,pass:'edges'},{...withheld,pass:'anchors'}];
  const verifiedDisputes=[['1','1','0','The first field is the territory named in the first clause.']];
  assert.equal(compileVerse({...input,protectedCases:duplicates,verifiedDisputes}).resolvedDisputes.length,1);
  assert.throws(()=>compileVerse({...input,protectedCases:[...duplicates,{...withheld,witness:[]}],verifiedDisputes}));
});

test('a retained contextual definition is copied with its original source and exact owner',()=>{
  const input=fixture();
  const alignment={groups:[{english:[{start:4,end:10}],original:[0]}]};
  const prior={partOfSpeech:'noun',definition:'The fields of the earlier territory.',source:'Scripture context · earlier evidence'};
  const retainedMeanings='1';
  const priorMeanings=new Map([[4,prior]]);
  const result=compileVerse({...input,alignment,priorMeanings,retainedMeanings});
  assert.deepEqual(result.row[7][0],[4,10,[0],prior.partOfSpeech,prior.definition,false,prior.source]);
  assert.equal(result.explanations,1);
  assert.throws(()=>compileVerse({...input,priorMeanings,retainedMeanings}),/original accepted scope/);
});
