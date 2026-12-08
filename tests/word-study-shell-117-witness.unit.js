'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {runtime,tokens}=require('../tools/audit-word-study-corpus');
function fixture(book,chapter,verse){const row=require(`../data/word-study/alignment/kjv-reviewed/${book}/${chapter}.json`)[verse];return {row,context:{translationId:'kjv',bookId:book,chapter,verse,verseText:row[0]},records:row[1].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative'}))};}
test('Shell 117 traditional pronoun preserves written negative and exact edition/word/written-token guards',()=>{
 const api=runtime(),f=fixture('exodus',21,8),s=tokens(f.row[0]),spans=[10,11].map(i=>[s[i].start,s[i].end]),w=api.reviewedHebrewWitness(f.context,f.records,spans);
 assert.ok(w);assert.equal(w.installed[1],'H3808');assert.equal(w.alternate[1],null);assert.equal(w.alternate[2],'HR/Sp3ms');
 assert.equal(api.reviewedHebrewWitness({...f.context,translationId:'web'},f.records,spans),null);
 assert.equal(api.reviewedHebrewWitness({...f.context,verseText:f.row[0].replace('himself','herself')},f.records,spans),null);
 assert.equal(api.reviewedHebrewWitness(f.context,f.records.map((r,i)=>i===5?{...r,surface:'stale'}:r),spans),null);
});
test('Shell 117 split traditional question has distinct what and that readings',()=>{
 const api=runtime(),f=fixture('exodus',4,2),s=tokens(f.row[0]);
 const what=api.reviewedHebrewWitness(f.context,f.records,[[s[6].start,s[6].end]]),that=api.reviewedHebrewWitness(f.context,f.records,[[s[8].start,s[8].end]]);
 assert.equal(what.alternate[1],'H4100');assert.equal(that.alternate[1],'H2088');assert.equal(what.position,that.position);assert.notEqual(what.id,that.id);
});
test('Shell 117 combined Numbers boundary and annotated Hebrew retain exact native tuples',()=>{
 const b=fixture('numbers',26,1);assert.equal(b.records.length,13);assert.equal(b.records[2].strongsNumber,'H4046');assert.equal(b.records[3].strongsNumber,'H559');assert.equal(b.records[8].strongsNumber,'H499');
 const f=fixture('numbers',27,5);assert.equal(f.records[3].surface,'מִשְׁפָּטָ֖/<seg type="x-large">ן</seg>');assert.equal(f.records[3].strongsNumber,'H4941');assert.equal(f.records[3].morphology,'HNcmsc/Sp3fp');
});
