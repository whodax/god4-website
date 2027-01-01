'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),{runtime}=require('../tools/audit-word-study-corpus');
function fixture(c,v){const row=require(`../data/word-study/alignment/kjv-reviewed/isaiah/${c}.json`)[v];return {row,context:{translationId:'kjv',bookId:'isaiah',chapter:+c,verse:+v,verseText:row[0]},records:row[1].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative'}))};}
test('Shell 118 traditional readings reject edition, selected-word and primary-token drift',()=>{
 const api=runtime(),registry=require('../docs/shell-118-kjv-book-sources.json').alternateReadings.records;let count=0;
 for(const[key,list]of Object.entries(registry)){const[,c,v]=key.split(':'),f=fixture(c,v);for(const r of list){const spans=r.words.map(w=>w.slice(0,2)),found=api.reviewedHebrewWitness(f.context,f.records,spans);assert.ok(found,r.id);assert.equal(found.id,r.id);assert.deepEqual([...found.alternate],r.alternate);
 assert.equal(api.reviewedHebrewWitness({...f.context,translationId:'web'},f.records,spans),null);
 const at=r.words[0][0],text=f.row[0].slice(0,at)+'?'+f.row[0].slice(at+1);assert.equal(api.reviewedHebrewWitness({...f.context,verseText:text},f.records,spans),null);
 assert.equal(api.reviewedHebrewWitness(f.context,f.records.map((n,i)=>i===r.position?{...n,surface:'stale'}:n),spans),null);count++;}}
 assert.equal(count,32);
});
test('Shell 118 traditional he never inherits the written negative Strong number',()=>{
 const f=fixture(63,9),r=require('../docs/shell-118-kjv-book-sources.json').alternateReadings.records['isaiah:63:9'][0],w=runtime().reviewedHebrewWitness(f.context,f.records,r.words.map(a=>a.slice(0,2)));
 assert.equal(w.installed[1],'H3808');assert.equal(w.alternate[1],null);assert.equal(w.alternate[2],'HR/Sp3ms');
});
test('Shell 118 split verse and small-letter annotation preserve exact raw witnesses',()=>{
 const a=fixture(63,19),b=fixture(64,1),annotation=fixture(44,14);assert.equal(a.records.length,9);assert.equal(b.records.length,7);assert.equal(b.records[1].strongsNumber,'H7167');
 assert.equal(annotation.records[11].surface,'אֹ֖רֶ<seg type="x-small">ן</seg>');assert.equal(annotation.records[11].strongsNumber,'H766');assert.equal(annotation.records[11].morphology,'HNcmsa');
});
