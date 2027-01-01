'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {forcedPositions,anchoredGroups,greekCrosswalk,independentlyTaggedHebrew}=require('../tools/word-study-positional-growth');
const {runtime}=require('../tools/audit-word-study-corpus');
const mapping=(a,b)=>forcedPositions(a,b,(x,y)=>x===y);

test('an ordered insertion retains forced position identities but breaks the neighboring frame',()=>{
  const positions=mapping(['a','b','c','d','e'],['a','b','X','c','d','e']);
  assert.deepEqual([...positions],[[0,0],[1,1],[2,3],[3,4],[4,5]]);
  assert.deepEqual(anchoredGroups([[[[7,8]],[1]],[[[9,11]],[2,3]],[[[12,15]],[3,4]]],positions,5,6),
    [[[[12,15]],[4,5]]]);
});

test('no position is inferred for repeated tokens in equivalent optimal paths or isolated witnesses',()=>{
  assert.deepEqual([...mapping(['a','r','r','z'],['a','r','z'])],[[0,0],[3,2]]);
  assert.deepEqual([...mapping(['a','r','z'],['a','r','r','z'])],[[0,0],[2,3]]);
  assert.equal(mapping(['a','b','c','d'],['a','x','y','z']).size,0);
});

test('Greek reconciles spelled forms and morphology, with exact English and supplied boundaries',()=>{
  const text='One [is] two three four.';
  const forms=['α','β','γ','δ'], ids=['G1','G2','G3','G4'], morph='N-NSM';
  const ranges=[[0,3],[9,12],[13,18],[19,23]];
  const tags=forms.map((form,i)=>({indexes:[i+1],ids:[ids[i]],forms:[form],morphology:[morph],
    split:'',start:ranges[i][0],end:ranges[i][1]}));
  const records=forms.map((surface,i)=>({surface,tokenIndex:i,strongsNumber:ids[i],morphology:morph,
    status:'authoritative',language:'greek'}));
  assert.deepEqual(greekCrosswalk(text,{text,tags},records).flatMap(([,p])=>p),[0,1,2,3]);
  assert.deepEqual(greekCrosswalk(text,{text,tags},records.map((r,i)=>i===1?{...r,morphology:'N-ASM'}:r))
    .flatMap(([,p])=>p),[3]);
  assert.deepEqual(greekCrosswalk(text.replace('[is]','is'),{text,tags},records),[]);
  assert.deepEqual(greekCrosswalk(text,{text,tags:[...tags,{...tags[0],start:5,end:7}]},records),[]);
});

test('Hebrew tagged spans need independent position, exact phrase, single ownership and safe scope',()=>{
  const text='They camped by the plains of Moab.';
  const start=text.indexOf('of Moab'),end=start+'of Moab'.length;
  const parsed={text,tags:[{start,end,hebrewIds:['H4124']}]};
  const one={text,groups:[[[[start,end]],[0]]]};
  const two={text:'Moab.',groups:[[[[0,4]],[0]]]};
  const records=[{strongsNumber:'H4124'}];
  assert.deepEqual(independentlyTaggedHebrew(text,parsed,[one,two],records),[[[[start,end]],[0]]]);
  assert.deepEqual(independentlyTaggedHebrew(text,parsed,[one,{...two,groups:[]}],records),[]);
  assert.deepEqual(independentlyTaggedHebrew(text,parsed,[one,two],[...records,...records]),[]);
  assert.deepEqual(independentlyTaggedHebrew(text,parsed,[one,{...two,text:'No Moab.'}],records),[]);
  assert.deepEqual(independentlyTaggedHebrew(text,parsed,[{...one,text:text+' of Moab'},two],records),[]);
});

test('the Moab contextual sense requires the geographic phrase and the linked proper noun',()=>{
  const engine=runtime(), verseText='Unto the camp at the plains of Moab.';
  const start=verseText.indexOf('Moab'),end=start+4;
  const study={displayWord:'Moab',verseText,bookId:'numbers',chapter:31,verse:12,englishStart:start,englishEnd:end};
  const records=[{tokenIndex:3,strongsNumber:'H4124',morphology:'HNp'}];
  const aligned={status:'available',source:{},groups:[{english:[{start,end}],original:[3]}]};
  assert.match(engine.contextualDefinition(study,records,aligned).definition,/Jordan/);
  assert.equal(engine.contextualDefinition(study,[{...records[0],morphology:'HNc'}],aligned),null);
  assert.equal(engine.contextualDefinition(study,records,{...aligned,groups:[]}),null);
});


test('WEB prohibitions retain both Greek tokens and reject changed spelling, witness or edition',async()=>{
  const {loadBibleLibrary}=require('../tools/audit-word-study-coverage');
  const {provider}=require('../tools/import-web-alignment');
  const {priorityGroups}=require('../tools/word-study-priority-evidence');
  const verseText=loadBibleLibrary('web.js','webLibrary').mark[5].verses[35];
  const context={translationId:'web',bookId:'mark',chapter:5,verse:36,verseText};
  const {records}=await provider().lookupVerse(context);
  const groups=priorityGroups(context,records);
  const start=verseText.indexOf('Don');
  assert.deepEqual(groups,[[[[start,start+15]],[11,12]]]);
  assert.deepEqual(priorityGroups({...context,verseText:verseText.replace('afraid','alarmed')},records),[]);
  assert.deepEqual(priorityGroups({...context,translationId:'kjv'},records),[]);
  assert.deepEqual(priorityGroups(context,records.map((r,i)=>i===12?{...r,morphology:'V-PAM-2S'}:r)),[]);
});
