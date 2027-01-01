'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {runtime}=require('../tools/audit-word-study-corpus');
function fixture(book,chapter,verse){const row=require(`../data/word-study/alignment/kjv-reviewed/${book}/${chapter}.json`)[verse];return {row,context:{translationId:'kjv',bookId:book,chapter,verse,verseText:row[0]},records:row[1].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative'}))};}
test('Shell 116 adjacent Hebrew remains a positioned adjacent witness, with exact scope and edition guards',async()=>{
 const api=runtime(),f=fixture('1-samuel',19,2),spans=[[4,12]],w=api.reviewedHebrewWitness(f.context,f.records,[[0,3],...spans]);
 assert.equal(w.adjacent.verse,1);assert.equal(w.adjacent.position,11);
 assert.equal(api.reviewedHebrewWitness({...f.context,translationId:'web'},f.records,[[0,3],...spans]),null);
 assert.equal(api.reviewedHebrewWitness({...f.context,verseText:f.row[0].replace('Jonathan','Jonathen')},f.records,[[0,3],...spans]),null);
 assert.equal(api.reviewedHebrewWitness(f.context,[{...f.records[0],surface:'stale'},...f.records.slice(1)],[[0,3],...spans]),null);
 assert.equal(w.adjacent.chapter,19);assert.equal(w.adjacent.length,17);assert.equal(w.alternate[1],'H3129');
 assert.equal(api.reviewedHebrewWitness(f.context,f.records,spans),null);
 assert.equal(f.records.length,15);assert.equal(f.records[0].strongsNumber,'H5046');
});
test('Shell 116 all in the Passover prayer comes from Hebrew 30:19 without rewriting Hebrew 30:18',async()=>{
 const api=runtime(),f=fixture('2-chronicles',30,18),spans=[[241,246],[247,250]],w=api.reviewedHebrewWitness(f.context,f.records,spans);
 assert.ok(w);assert.equal(w.alternate[1],'H3605');assert.equal(w.adjacent.verse,19);assert.equal(w.adjacent.position,0);
 assert.equal(f.records.length,25);
 assert.equal(api.reviewedHebrewWitness({...f.context,translationId:'web'},f.records,spans),null);
});
test('Shell 116 ambiguous traditional pronoun does not inherit the written negative Strong number',()=>{
 const api=runtime(),f=fixture('1-samuel',2,3),slots=require('../tools/audit-word-study-corpus').tokens(f.row[0]),spans=[22,23,24].map(i=>[slots[i].start,slots[i].end]),w=api.reviewedHebrewWitness(f.context,f.records,spans);
 assert.ok(w);assert.equal(w.installed[1],'H3808');assert.equal(w.alternate[1],null);assert.equal(w.alternate[2],'HC/R/Sp3ms');
});
