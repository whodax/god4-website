'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('../tools/audit-word-study-corpus');
const {projectKjvEnglish}=require('../tools/word-study-kjv-completion');
const {independentlyTaggedHebrew,sparseGreekCrosswalk}=require('../tools/word-study-positional-growth');
const publication=require('../docs/shell-89-alignment-publication.json');
const folder=path.join(__dirname,'../data/word-study/alignment/kjv-expansion');

test('every published chapter and index is pinned and KJV-only',()=>{
  const files=fs.readdirSync(folder,{recursive:true}).filter(file=>file.endsWith('.json')).map(file=>file.split(path.sep).join('/'));
  assert.deepEqual(files.sort(),Object.keys(publication.files).sort());
  for(const file of files){
    const bytes=fs.readFileSync(path.join(folder,file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),publication.files[file].sha256,file);
    const value=JSON.parse(bytes);
    assert.deepEqual(Object.keys(file==='index.json'?value:value.editions),['kjv'],file);
  }
});

test('Hebrew evidence requires an independently supported position and an unambiguous identical English scope',()=>{
  const parsed={text:'the darkness fell',tags:[{start:0,end:12,hebrewIds:['H2822']}]};
  const records=[{strongsNumber:'H2822'}];
  const source={text:'the darkness spread',groups:[[[[0,3],[4,12]],[0]]]};
  const resolve=(right,positions=[])=>independentlyTaggedHebrew(parsed.text,parsed,[right],records,projectKjvEnglish,new Set(positions));
  assert.deepEqual(resolve(source,[0]),[[[[0,12]],[0]]]);
  assert.deepEqual(resolve(source),[]);
  assert.deepEqual(resolve({...source,text:'the darkness, the darkness'},[0]),[]);
  assert.deepEqual(resolve({...source,text:'the darkness did not spread'},[0]),[]);
});

test('Greek sparse anchors do not bridge an unpositioned token or accept ambiguous ownership',()=>{
  const names=['αλφα','βητα','γαμμα','δελτα','εψιλον','ζητα','ητα','θητα'];
  const words=['one','two','three','four','five','six','seven','eight'];
  const records=names.map((surface,tokenIndex)=>({surface,tokenIndex,status:'authoritative',language:'greek',strongsNumber:'G'+(tokenIndex+1),morphology:'N-NSM'}));
  const verseText=words.join(' ');
  const tags=words.map((word,i)=>({start:verseText.indexOf(word),end:verseText.indexOf(word)+word.length,indexes:i===3?[]:[i+1],ids:['G'+(i+1)],forms:[names[i]],morphology:['N-NSM']}));
  const lookup=(entries,english=verseText)=>sparseGreekCrosswalk(english,{text:verseText,tags:entries},records,projectKjvEnglish).flatMap(([,positions])=>positions);
  assert.deepEqual(lookup(tags),[0,1,5,6,7]);
  assert.deepEqual(lookup(tags.concat({...tags[5],start:tags[3].start,end:tags[3].end})),[0,1,7]);
  assert.deepEqual(lookup(tags,'one [two] three four five six seven eight'),[5,6,7]);
});

test('published 2 John distinguishes shared grammar and preserves all prior groups',async()=>{
  const {lookupKjvExpansion}=runtime();
  const shard=require('../data/word-study/alignment/kjv-expansion/2-john/1.json');
  const row=shard.editions.kjv[8];
  const records=shard.witnesses[row[1]].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({
    surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative',bookId:'2-john',chapter:1,verse:8
  }));
  const ctx={translationId:'kjv',bookId:'2-john',chapter:1,verse:8,verseText:row[0]};
  const prior={status:'available',source:{title:'Previously verified'},groups:[{english:[{start:20,end:24}],original:[2]}]};
  const hit=await lookupKjvExpansion(ctx,records,prior);
  assert.strictEqual(hit.alignment.groups[0],prior.groups[0]);
  assert.equal(hit.alignment.groups[1].grammatical,true);
  assert.deepEqual(hit.alignment.groups[1].original,[2]);
  assert.equal(await lookupKjvExpansion({...ctx,translationId:'web'},records,prior),null);
  assert.equal(await lookupKjvExpansion({...ctx,verseText:row[0]+' '},records,prior),null);
});

test('the KJV sanctuary definition requires a worship context',()=>{
  const {contextualDefinition}=runtime();
  const record={tokenIndex:0,strongsNumber:'H4908',morphology:'HNcmsa'};
  const defined=(bookId,chapter,verse,verseText)=>{
    const start=verseText.indexOf('tabernacle'),end=start+'tabernacle'.length;
    return contextualDefinition({bookId,chapter,verse,verseText,translationId:'kjv',displayWord:'tabernacle',englishStart:start,englishEnd:end},
      [record],{status:'available',source:{},groups:[{original:[0],english:[{start,end}]}]});
  };
  assert.match(defined('leviticus',8,10,'and anointed the tabernacle').definition,/portable sanctuary/);
  assert.equal(defined('numbers',16,27,'from the tabernacle of Korah, Dathan, and Abiram'),null);
});
