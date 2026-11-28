'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('../tools/audit-word-study-corpus');
const {greekLabels,reviewedSupplement}=require('../tools/word-study-kjv-advancement');
const publication=require('../docs/shell-90-alignment-publication.json');
const root=path.join(__dirname,'../data/word-study/alignment/kjv-advancement');
const clause=require('../data/word-study/alignment/kjv-advancement/1-john/2.json').sameVerse[23];
const context={translationId:'kjv',bookId:'1-john',chapter:2,verse:23,verseText:clause.text};
const records=clause.local.map(([surface,strongsNumber,morphology,language],tokenIndex)=>({
  surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative',bookId:context.bookId,chapter:2,verse:23
}));

test('every Shell 90 chapter and index has a pinned checksum and only KJV entries',()=>{
  const files=fs.readdirSync(root,{recursive:true}).filter(file=>file.endsWith('.json')).map(file=>file.split(path.sep).join('/'));
  assert.deepEqual(files.sort(),Object.keys(publication.files).sort());
  for(const file of files){
    const bytes=fs.readFileSync(path.join(root,file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),publication.files[file].sha256,file);
    const row=JSON.parse(bytes);
    assert.deepEqual(Object.keys(file==='index.json'?row:row.editions),['kjv'],file);
  }
});

test('only pinned Greek spelling and person/number permit the morphology label aliases',()=>{
  const singular={surface:'ἤρξατο',strongsNumber:'G756',morphology:'V-AMI-3S'};
  assert.equal(greekLabels(singular,'V-ADI-3S'),true);
  assert.equal(greekLabels(singular,'V-ADI-3P'),false);
  assert.equal(greekLabels({...singular,surface:'ἤρξαντο'},'V-ADI-3S'),false);
  assert.equal(greekLabels({...singular,strongsNumber:'G755'},'V-ADI-3S'),false);
});

test('alternate clause compiler rejects mismatched witness and edition',()=>{
  const tail=clause.tail.map(([surface,strongsNumber,morphology,language])=>({surface,strongsNumber,morphology,language}));
  const alternate=records.concat(tail);
  const prior=[[[[0,9]],records.map(r=>r.tokenIndex)]];
  assert.deepEqual(reviewedSupplement(context,records,alternate,prior).groups,clause.groups);
  assert.equal(reviewedSupplement({...context,translationId:'web'},records,alternate,prior),null);
  assert.equal(reviewedSupplement({...context,verseText:context.verseText.replace('also','too')},records,alternate,prior),null);
  assert.equal(reviewedSupplement(context,records,alternate.map((r,i)=>i===14?{...r,morphology:'T-NSM'}:r),prior),null);
  assert.equal(reviewedSupplement(context,records,alternate,[]),null);
});

test('alternate clause leaves accepted native ownership and supplied words intact',async()=>{
  const engine=runtime();
  const accepted={english:[{start:0,end:9}],original:[0]};
  const prior={status:'available',source:{title:'Installed Greek'},groups:[accepted]};
  const result=await engine.lookupKjvAdvancement(context,records,prior);
  assert.strictEqual(result.alignment.groups[0],accepted);
  assert.strictEqual(result.records[0],records[0]);
  assert.equal(result.records.length,17);
  assert.deepEqual(result.alignment.groups.at(-1).original,[13]);
  assert.match(result.alignment.groups.at(-1).source.title,/Scrivener 1894/);
  assert.equal(result.records[13].sameVerseAlternate,true);
  assert.ok(result.alignment.groups.slice(1).every(group=>group.english[0].start>=64));
  assert.equal(await engine.lookupKjvAdvancement({...context,translationId:'web'},records,prior),null);
  assert.equal(await engine.lookupKjvAdvancement(context,records.map((r,i)=>i===1?{...r,morphology:'T-ASM'}:r),prior),null);
});
