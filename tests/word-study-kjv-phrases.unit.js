'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {phraseBereanMorphology}=require('../tools/word-study-berean-phrase-morphology');
const {positionedHebrewFrames,exactHebrewScopes}=require('../tools/word-study-kjv-positioned-frames');
const {anchoredHebrewAffixes}=require('../tools/word-study-kjv-hebrew-grammar');
const {runtime}=require('../tools/audit-word-study-corpus');
const folder='../data/word-study/alignment/kjv-phrases/';

function decoder(language,morph,id,code){
  return phraseBereanMorphology({language,morph,id},{language,morphology:code});
}

test('Berean decoder checks exact function-word, emphatic-state and possessive features',()=>{
  assert.equal(decoder('hebrew','Prep | 3ms','4480','HR/Sp3ms'),true);
  assert.equal(decoder('hebrew','Prep | 3ms','4480','HR/Sp3mp'),false);
  assert.equal(decoder('hebrew','Conj-w | Adv-NegPrt','3808','HC/Tn'),true);
  assert.equal(decoder('hebrew','Conj-w | Adv-NegPrt','3808','HC/D'),false);
  assert.equal(decoder('aramaic','Prep-l | N-msd','1965','AR/Ncmsd/Td'),true);
  assert.equal(decoder('aramaic','Prep-l | N-msd','1965','AR/Ncmsa'),false);
  assert.equal(decoder('aramaic','V-Qal-QalPassPrtcpl-ms','3046','AVQsmsa'),true);
  assert.equal(decoder('aramaic','V-Qal-QalPassPrtcpl-ms','3046','AVqrmsa'),false);
});

const native=(id,position,morphology)=>({strongsNumber:id,tokenIndex:position,status:'authoritative',language:'hebrew',morphology});
test('exact phrase runs require complete independent ownership and reject competing native positions',()=>{
  const text='A city of Judah stood.';
  const records=[native('H5892',0,'HNcfsc'),native('H3063',1,'HR/Np'),native('H5892',2,'HNcfsc'),native('H3063',3,'HR/Np')];
  const parsed={text,tags:[{start:0,end:15,hebrewIds:['H5892','H3063']}]};
  const source={text,groups:[[[[0,6]],[0]],[[[7,15]],[1]]]};
  assert.deepEqual(exactHebrewScopes(text,parsed,[['berean',source]],records).map(c=>c.group),[[[[0,15]],[0,1]]]);
  assert.deepEqual(exactHebrewScopes(text,parsed,[['berean',{...source,groups:[[[[2,6]],[0]],source.groups[1]]}]],records),[]);
  assert.deepEqual(exactHebrewScopes(text,parsed,[['berean',source],['ult',{...source,groups:[[[[0,6]],[2]],[[[7,15]],[3]]]}]],records),[]);
  const tag={text,tags:[{start:2,end:6,hebrewIds:['H5892']}]};
  const frame={text,groups:[[[[2,6]],[0]],[[[7,15]],[1]]]};
  assert.ok(positionedHebrewFrames(text,tag,[['berean',frame]],records,[[[[2,6]],[0]]]).some(c=>c.group[1][0]===1));
  assert.ok(!positionedHebrewFrames(text,tag,[['berean',frame]],records,[]).some(c=>c.group[1][0]===1));
});

test('a grammatical attachment needs the exact adjacent word on the independently positioned owner',()=>{
  const text='They dwelt in the city.';
  const records=[native('H5892',0,'HRd/Ncfsa'),native('H5892',1,'HRd/Ncfsa')];
  const prior=[[[[18,22]],[0]]];
  const source={text:'He dwelt in the town.',groups:[[[[9,20]],[0]]]};
  assert.deepEqual(anchoredHebrewAffixes(text,[['berean',source]],records,prior).map(c=>[c.group,c.shared]),
    [[[[[11,17]],[0]],true]]);
  assert.deepEqual(anchoredHebrewAffixes(text,[['berean',{...source,groups:[[[[9,20]],[1]]]}]],records,prior),[]);
});

test('1 Peter 1:2 uses the actual adjacent RP2018 token and keeps the accepted records',async()=>{
  const shard=require(folder+'1-peter/1.json'),row=shard.crossVerse[2];
  const context={translationId:'kjv',bookId:'1-peter',chapter:1,verse:2,verseText:row.text};
  const records=row.local.map(([surface,strongsNumber,morphology,language],tokenIndex)=>({...context,tokenIndex,surface,strongsNumber,morphology,language,status:'authoritative',source:row.source}));
  const old={english:[{start:6,end:18}],original:[0]},alignment={status:'available',groups:[old],source:{title:'Original'}};
  const engine=runtime(),hit=await engine.lookupKjvPhrases(context,records,alignment);
  assert.ok(hit);
  assert.equal(hit.records.at(-1).adjacentReference,'1 Peter 1:1');
  assert.equal(hit.records.at(-1).tokenIndex,4);
  assert.match(hit.alignment.groups.at(-1).source.title,/RP2018.*1 Peter 1:1/);
  assert.strictEqual(hit.alignment.groups[0],old);
  assert.ok(records.every((record,i)=>hit.records[i]===record));
  assert.equal(await engine.lookupKjvPhrases(context,[{...records[0],source:'different'},...records.slice(1)],alignment),null);
  assert.equal(await engine.lookupKjvPhrases({...context,translationId:'web'},records,alignment),null);
});

test('the KJV publication matches the manifest and isolates the two reviewed holdout coordinates',()=>{
  const m=require('../docs/shell-95-alignment-publication.json'),root=path.resolve(__dirname,folder);
  const files=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>f.split(path.sep).join('/'));
  assert.deepEqual(files.sort(),Object.keys(m.files).sort());
  for(const f of files){
    const raw=fs.readFileSync(path.join(root,f));
    assert.equal(createHash('sha256').update(raw).digest('hex'),m.files[f].sha256,f);
    const result=JSON.parse(raw);
    const editions=Object.keys(f==='index.json'?result:result.editions);
    assert.ok(editions.every(id=>id==='kjv'),f);
  }
  const index=require(folder+'index.json').kjv;
  const protectedPassages=require('../docs/shell-81-web-review-v1.json').holdout;
  const overlap=protectedPassages.map(({passage})=>passage).filter(p=>index[p.bookId]?.[p.chapter]?.includes(p.verse)).map(p=>p.coordinate).sort();
  assert.deepEqual(overlap,['proverbs:25:25','proverbs:5:19']);
  for(const [chapter,verse] of [[5,19],[25,25]]){
    const s=require(folder+'proverbs/'+chapter+'.json').editions.kjv[verse];
    assert.deepEqual(s[3],['kjv-edition-only-reviewed-phrase']);
    assert.equal(s[2].length,1);
  }
  const before=require('../docs/shell-94-coverage.json'),after=require('../docs/shell-95-coverage.json');
  for(const id of Object.keys(before.editions).filter(id=>id!=='kjv')){
    assert.deepEqual(after.editions[id],before.editions[id],id);
    assert.deepEqual(after.priority[id],before.priority[id],id);
  }
  assert.deepEqual(after.ethiopian,before.ethiopian);
  assert.equal(after.editions.kjv.suppliedWords,27054);
  assert.equal(after.definitionPreservation.kjv,4961);
  assert.equal(after.editions.kjv.books['1-peter'].fullyAlignedVerses,after.editions.kjv.books['1-peter'].verses);
});
