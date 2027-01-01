'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {phraseBereanMorphology}=require('../tools/word-study-berean-phrase-morphology');
const {positionedStep}=require('../tools/word-study-step');
const {runtime}=require('../tools/audit-word-study-corpus');
const directory=path.resolve(__dirname,'../data/word-study/alignment/kjv-residual');

test('compound prefix decoding preserves the installed preposition and article',()=>{
  const source={language:'hebrew',morph:'Conj-w, Prep-l, Art | N-ms',id:'4428'};
  const record={language:'hebrew',morphology:'HC/Rd/Ncmsa'};
  assert.equal(phraseBereanMorphology(source,record,true),true);
  assert.equal(phraseBereanMorphology(source,{...record,morphology:'HC/R/Ncmsa'},true),false);
  assert.equal(phraseBereanMorphology(source,{...record,morphology:'HC/Rd/Ncmpa'},true),false);
  assert.equal(phraseBereanMorphology(source,record),false);
});

test('STEP Bible cannot establish scope from the lemma alone or a word with supplied gloss',()=>{
  const records=[{language:'hebrew',status:'authoritative',tokenIndex:0,surface:'מֶלֶךְ',strongsNumber:'H4428',morphology:'HNcmsa'}];
  const row={position:1,form:'מֶלֶךְ'.normalize('NFD'),identity:'4428',morphology:'HNcmsa',gloss:'king'};
  assert.deepEqual(positionedStep([row],records,()=>{}).groups,[[[[0,4]],[0]]]);
  assert.equal(positionedStep([{...row,form:'מָלַךְ'.normalize('NFD')}],records,()=>{}),null);
  assert.deepEqual(positionedStep([{...row,morphology:'HNcmpa'}],records,()=>{}).groups,[]);
  assert.deepEqual(positionedStep([{...row,gloss:'[the] king'}],records,()=>{}).groups,[]);
});

test('publication hashes, KJV-only index, and protected evaluation coordinates',()=>{
  const publication=require('../docs/shell-96-alignment-publication.json');
  const files=fs.readdirSync(directory,{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>f.split(path.sep).join('/'));
  assert.deepEqual(files.sort(),Object.keys(publication.files).sort());
  for(const f of files){
    const raw=fs.readFileSync(path.join(directory,f));
    assert.equal(createHash('sha256').update(raw).digest('hex'),publication.files[f].sha256,f);
    const result=JSON.parse(raw);
    assert.ok(Object.keys(f==='index.json'?result:result.editions).every(id=>id==='kjv'),f);
  }
  const {kjv:index}=require(path.join(directory,'index.json'));
  const protectedPassages=require('../docs/shell-81-web-review-v1.json').holdout;
  for(const {passage,tokens} of protectedPassages){
    for(const p of [passage,...tokens])assert.ok(!index[p.bookId]?.[p.chapter]?.includes(p.verse),p.coordinate);
  }
});

test('adjacent evidence retains accepted records and fails closed on a changed local witness',async()=>{
  const row=require(path.join(directory,'romans/3.json')).crossVerse[25];
  const context={translationId:'kjv',bookId:'romans',chapter:3,verse:25,verseText:row.text};
  const records=row.local.map(([surface,strongsNumber,morphology,language],tokenIndex)=>({...context,tokenIndex,surface,strongsNumber,morphology,language,status:'authoritative',source:row.source}));
  const old={english:[{start:0,end:4}],original:[0]};
  const alignment={status:'available',groups:[old],source:{title:'Original'}};
  const engine=runtime(),hit=await engine.lookupKjvResidual(context,records,alignment);
  assert.strictEqual(hit.alignment.groups[0],old);
  assert.ok(records.every((record,i)=>hit.records[i]===record));
  assert.ok(hit.records.some(record=>record.adjacentReference==='Romans 3:26'&&record.tokenIndex===2));
  assert.equal(await engine.lookupKjvResidual({...context,translationId:'web'},records,alignment),null);
  assert.equal(await engine.lookupKjvResidual(context,[{...records[0],surface:'άλλο'},...records.slice(1)],alignment),null);
});
