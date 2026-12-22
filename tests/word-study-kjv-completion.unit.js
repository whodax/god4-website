'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const {projectKjvEnglish,reviewedKjvGroups,normalizeDivineName}=require('../tools/word-study-kjv-completion');
const {runtime}=require('../tools/audit-word-study-corpus');

const span=(text,phrase)=>[text.indexOf(phrase),text.indexOf(phrase)+phrase.length];
const project=(source,target,phrase)=>projectKjvEnglish(source,target,[[[span(source,phrase)],[2]]]);

test('KJV English projection allows outer punctuation but keeps spelling and whole words',()=>{
  const source='And they went: unto the city.', target='And they went, unto the city;';
  assert.deepEqual(project(source,target,'the city'),[[[span(target,'the city')],[2]]]);
  assert.deepEqual(project(source,target,'went: unto'),[]);
  assert.deepEqual(project(source,target,'ci'),[]);
  assert.deepEqual(project(source,target.replace('city','[city]'),'the city'),[]);
  assert.deepEqual(project(source,target.replace('city','city?'),'the city'),[]);
});

test('changed English outside a bounded match requires complete ordered neighboring evidence',()=>{
  const source='And they went out unto the great city early that day.';
  const target='And they proceeded out unto the great city early that day.';
  assert.deepEqual(project(source,target,'great city'),[[[span(target,'great city')],[2]]]);
  assert.deepEqual(project(source,target,'went out'),[]);
  assert.deepEqual(project(source,target.replace('great','not great'),'great city'),[]);
  assert.deepEqual(project('And they saw a red bird and a red bird by the road.',
    'And they saw a red bird by the road.','red bird'),[]);
});

test('only an explicit divine-name tag permits KJV capitalization equivalence',()=>{
  const text='The Lord spoke to my Lord.';
  const tags=[{start:4,end:8,hebrewIds:['H3068']},{start:21,end:25,hebrewIds:['H113']}];
  assert.deepEqual(normalizeDivineName({text,tags}),{text:'The LORD spoke to my Lord.',tags});
  assert.equal(normalizeDivineName({text,tags:[]}).text,text);
});

function jude(){
  const shard=require('../data/word-study/alignment/kjv-completion/jude/1.json');
  const [verseText,witness]=shard.editions.kjv[13];
  const records=shard.witnesses[witness].map(([surface,strongsNumber,morphology,language],tokenIndex)=>
    ({surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative'}));
  return {context:{verseText,translationId:'kjv',bookId:'jude',chapter:1,verse:13},records};
}

test('a definite article can extend an accepted English span with the same Greek witness',()=>{
  const {context,records}=jude();
  const prior=[[[span(context.verseText,'blackness')],[10,11]]];
  const hits=reviewedKjvGroups(context,records,prior);
  assert.equal(hits.length,1);
  assert.equal(hits[0].shared,true);
  assert.deepEqual(hits[0].group,[[[91,94]],[10]]);
  assert.deepEqual(reviewedKjvGroups(context,records,[]),[]);
  assert.deepEqual(reviewedKjvGroups({...context,translationId:'web'},records,prior),[]);
  assert.deepEqual(reviewedKjvGroups(context,records.map((r,i)=>i===10?{...r,morphology:'T-ASM'}:r),prior),[]);
  assert.deepEqual(reviewedKjvGroups({...context,verseText:context.verseText.replace('the blackness','this blackness')},records,prior),[]);
});

test('KJV conversation distinguishes citizenship from conduct using the aligned native identity',()=>{
  const engine=runtime();
  const verseText='For our conversation is in heaven.';
  const [start,end]=span(verseText,'conversation');
  const study={verseText,translationId:'kjv',bookId:'philippians',chapter:3,verse:20,displayWord:'conversation',englishStart:start,englishEnd:end};
  const aligned={status:'available',source:{},groups:[{english:[{start,end}],original:[3]}]};
  const token={tokenIndex:3,strongsNumber:'G4175',morphology:'N-NSN'};
  assert.match(engine.contextualDefinition(study,[token],aligned).definition,/Citizenship/);
  assert.equal(engine.contextualDefinition(study,[{...token,morphology:'PREP'}],aligned),null);
  assert.equal(engine.contextualDefinition({...study,translationId:'web'},[token],aligned),null);
  assert.equal(engine.contextualDefinition(study,[token],{...aligned,groups:[]}),null);
});
