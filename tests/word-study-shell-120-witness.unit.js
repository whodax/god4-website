'use strict';const test=require('node:test'),assert=require('node:assert/strict'),{sourcePassage}=require('../tools/prepare-kjv-book-review');test('Shell 120 Ezekiel comparison boundaries retain Reader coordinates and isolate other books',()=>{for(const[c,v,sc,sv]of [[20,44,20,44],[20,45,21,1],[20,49,21,5],[21,1,21,6],[21,32,21,37],[22,1,22,1]])assert.deepEqual(sourcePassage({bookId:'ezekiel',chapter:c,verse:v}),{bookId:'ezekiel',chapter:sc,verse:sv});assert.deepEqual(sourcePassage({bookId:'exodus',chapter:21,verse:1}),{bookId:'exodus',chapter:21,verse:1});assert.equal(require('../docs/shell-120-source-boundaries.json').checked,1273);});

const {runtime}=require('../tools/audit-word-study-corpus');
function fixture(c,v){const row=require(`../data/word-study/alignment/kjv-reviewed/ezekiel/${c}.json`)[v];return {row,context:{translationId:'kjv',bookId:'ezekiel',chapter:+c,verse:+v,verseText:row[0]},records:row[1].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative'}))};}
test('Shell 120 traditional readings reject edition, selected-word and primary-token drift',()=>{
 const api=runtime(),registry=require('../docs/shell-120-kjv-book-sources.json').alternateReadings.records;let count=0;
 for(const[key,list]of Object.entries(registry)){const[,c,v]=key.split(':'),f=fixture(c,v);for(const r of list){const spans=r.words.map(w=>w.slice(0,2)),found=api.reviewedHebrewWitness(f.context,f.records,spans);assert.ok(found,r.id);assert.equal(found.id,r.id);assert.deepEqual([...found.alternate],r.alternate);
 assert.equal(api.reviewedHebrewWitness({...f.context,translationId:'web'},f.records,spans),null);
 const at=r.words[0][0],text=f.row[0].slice(0,at)+'?'+f.row[0].slice(at+1);assert.equal(api.reviewedHebrewWitness({...f.context,verseText:text},f.records,spans),null);
 assert.equal(api.reviewedHebrewWitness(f.context,f.records.map((n,i)=>i===r.position?{...n,surface:'stale'}:n),spans),null);count++;}}
 assert.equal(count,71);
});
