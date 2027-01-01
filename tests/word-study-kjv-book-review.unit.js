'use strict';

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const test=require('node:test');
const {tokens}=require('../tools/audit-word-study-corpus');
const {compileVerse,rankedBooks}=require('../tools/publish-kjv-book-review');
const {properNameList}=require('../tools/prepare-kjv-territory-list-review');
const {sourcePassage}=require('../tools/prepare-kjv-book-review');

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

test('whole-book preparation reconciles Hebrew verse numbering without changing the Reader reference',()=>{
  const cases=[
    ['isaiah',9,1,8,23],['isaiah',9,2,9,1],['isaiah',9,21,9,20],
    ['isaiah',64,1,63,19],['isaiah',64,2,64,1],['isaiah',64,12,64,11],
    ['exodus',8,1,7,26],['exodus',8,4,7,29],['exodus',8,5,8,1],['exodus',8,32,8,28],
    ['exodus',22,1,21,37],['exodus',22,2,22,1],['exodus',22,31,22,30],
    ['numbers',16,36,17,1],['numbers',16,50,17,15],['numbers',17,1,17,16],['numbers',17,13,17,28],
    ['numbers',29,40,30,1],['numbers',30,1,30,2],['numbers',30,16,30,17],
    ['zechariah',1,17,1,17],['zechariah',1,18,2,1],['zechariah',1,21,2,4],
    ['zechariah',2,1,2,5],['zechariah',2,13,2,17],['zechariah',3,1,3,1],
    ['nehemiah',3,32,3,32],['nehemiah',4,1,3,33],['nehemiah',4,6,3,38],
    ['nehemiah',4,7,4,1],['nehemiah',4,23,4,17],['nehemiah',5,1,5,1],
    ['nehemiah',9,37,9,37],['nehemiah',9,38,10,1],['nehemiah',10,1,10,2],
    ['nehemiah',10,39,10,40],['nehemiah',11,1,11,1],['ezra',4,8,4,8],
    ['job',40,24,40,24],['job',41,1,40,25],['job',41,8,40,32],
    ['job',41,9,41,1],['job',41,34,41,26],['job',42,1,42,1],
    ['1-chronicles',6,1,5,27],['1-chronicles',6,15,5,41],
    ['1-chronicles',6,16,6,1],['1-chronicles',6,81,6,66],
    ['1-chronicles',12,4,12,4],['1-chronicles',12,5,12,6],['1-chronicles',12,40,12,41],
    ['2-samuel',18,32,18,32],['2-samuel',18,33,19,1],
    ['2-samuel',19,1,19,2],['2-samuel',19,43,19,44],['2-samuel',20,1,20,1],
    ['1-samuel',21,1,21,2],['1-samuel',21,15,21,16],
    ['1-samuel',23,29,24,1],['1-samuel',24,1,24,2],['1-samuel',24,22,24,23],
    ['2-chronicles',2,1,1,18],['2-chronicles',2,2,2,1],['2-chronicles',2,18,2,17],
    ['2-chronicles',14,1,13,23],['2-chronicles',14,2,14,1],['2-chronicles',14,15,14,14],
    ['deuteronomy',12,32,13,1],['deuteronomy',13,1,13,2],['deuteronomy',13,18,13,19],
    ['deuteronomy',22,30,23,1],['deuteronomy',23,1,23,2],['deuteronomy',23,25,23,26],
    ['deuteronomy',29,1,28,69],['deuteronomy',29,2,29,1],['deuteronomy',29,29,29,28],
    ['daniel',4,1,3,31],['daniel',4,4,4,1],['daniel',5,31,6,1],['daniel',6,1,6,2]
  ];
  for(const [bookId,chapter,verse,sourceChapter,sourceVerse] of cases){
    const context=Object.freeze({bookId,chapter,verse,verseText:'Reader verse'});
    assert.deepEqual(sourcePassage(context),{...context,chapter:sourceChapter,verse:sourceVerse});
  }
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

test('a prior gold span can be removed only for an exact alternate or an implicit explanation', () => {
  const input=fixture();
  const alignment={groups:[{english:[{start:4,end:10}],original:[0]}]};
  const corrections=[['1','0',null,null,'The first English word has no corresponding native token in this construction.']];
  const [first,...rest]=input.plan;
  const implicitPlan=[[first[0],'-','grammar','The phrase supplies the first word to complete the English construction.'],...rest];
  const result=compileVerse({...input,alignment,corrections,plan:implicitPlan});
  assert.deepEqual(result.row[8],[0,[[[[4,10]],[0],[],[]]]]);
  assert.equal(result.decisions.get(4).status,'implicit');
  assert.deepEqual(result.decisions.get(4).owners,[]);
  const unsupportedPlan=[[first[0],'?','grammar','Evidence for this particular phrase is unresolved.'],...rest];
  assert.throws(()=>compileVerse({...input,alignment,corrections,plan:unsupportedPlan}),
    /removed group lacks an exact alternate or implicit explanation/);
});

test('territory list splits compound names and guards against order and ownership changes',()=>{
  const verseText='And Beth-arabah, and Zemaraim, and Beth-el,';
  const jps='and Beth-arabah, and Zemaraim, and Beth-el;';
  const passage={
    verseText,
    protected:[],
    reader:tokens(verseText).map(word=>({...word,owners:[]})),
    native:[
      ['וּ/בֵ֧ית','HC/Np'],['הָֽעֲרָבָ֛ה','HNp'],['וּ/צְמָרַ֖יִם','HC/Np'],
      ['וּ/בֵֽית','HC/Np'],['אֵֽל','HNp']
    ].map(([surface,morphology],tokenIndex)=>({surface,morphology,tokenIndex,language:'hebrew'})),
    oet:{terms:['and','and','and'],groups:[0,2,3].map((position,index)=>({positions:[position],indices:[index]}))}
  };
  const description='a town in the first group listed in Benjamin';
  const plan=properNameList(passage,jps,description);
  assert.deepEqual(plan.map(row=>row.slice(0,2)),[['0','0'],['1','0-1'],['2','2'],['3','2'],['4','3'],['5','3-4']]);
  assert.equal(properNameList(passage,'and Beth-el, and Zemaraim, and Beth-arabah;',description),null);
  const wrongOwner=structuredClone(passage);
  wrongOwner.reader[1].owners=[0];
  assert.equal(properNameList(wrongOwner,jps,description),null);
  const displacedConjunction=structuredClone(passage);
  displacedConjunction.oet.groups[2].positions=[4];
  assert.equal(properNameList(displacedConjunction,jps,description),null);
  const changedMorphology=structuredClone(passage);
  changedMorphology.native[1].morphology='HC/Np';
  assert.equal(properNameList(changedMorphology,jps,description),null);
});

test('contextual corrections require exact previous wording and preserve native ownership',()=>{
 const input=fixture(),alignment={groups:[{english:[{start:4,end:10}],original:[0]}]};
 const prior={partOfSpeech:'noun',definition:'The fields of the earlier territory.',source:'Scripture context'};
 const priorMeanings=new Map([[4,prior]]),updatedMeanings=[[1,prior.partOfSpeech,prior.definition,'Comparison with the exact source clause supports this contextual clarification.']];
 const result=compileVerse({...input,alignment,priorMeanings,updatedMeanings});
 assert.equal(result.row[7][0][4],input.plan[0][3]);assert.deepEqual(result.row[7][0][2],[0]);
 assert.throws(()=>compileVerse({...input,alignment,priorMeanings,updatedMeanings:[[1,'noun','stale wording',updatedMeanings[0][3]]]}),/prior wording changed/);
 assert.throws(()=>compileVerse({...input,priorMeanings,updatedMeanings}),/original scope and evidence/);
});

test('Shell 115 source coordinates preserve the KJV/Hebrew numbering boundaries',()=>{
 const {sourcePassage}=require('../tools/prepare-kjv-book-review');
 for(const [bookId,chapter,verse,sourceChapter,sourceVerse]of [
  ['leviticus',6,1,5,20],['leviticus',6,7,5,26],['leviticus',6,8,6,1],['leviticus',6,30,6,23],
  ['2-kings',11,21,12,1],['2-kings',12,1,12,2],['2-kings',12,21,12,22],
  ['1-kings',4,21,5,1],['1-kings',4,34,5,14],['1-kings',5,1,5,15],['1-kings',5,18,5,32],
  ['1-kings',22,44,22,45],['1-kings',22,53,22,54]
 ])assert.deepEqual(sourcePassage({bookId,chapter,verse}),{bookId,chapter:sourceChapter,verse:sourceVerse});
});
