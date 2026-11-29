'use strict';

const assert=require('node:assert/strict');
const {test}=require('node:test');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {projectKjvClauses,hebrewScopes,convergenceGreekLabels}=require('../tools/word-study-kjv-convergence');
const {runtime}=require('../tools/audit-word-study-corpus');
const manifest=require('../docs/shell-91-alignment-publication.json');
const folder=path.join(__dirname,'../data/word-study/alignment/kjv-convergence');

test('an exact clause can be projected when wording in a separate clause differs',()=>{
  const source='In the house of David: they did not remain.';
  const target='In the house of David: they did not stay.';
  assert.deepEqual(projectKjvClauses(source,target,[[[[7,12]],[2]]]),[[[[7,12]],[2]]]);
  assert.deepEqual(projectKjvClauses(source,'In the [house] of David: they did not stay.',[[[[7,12]],[2]]]),[]);
  assert.deepEqual(projectKjvClauses(source,target,[[[[7,12],[28,31]],[2]]]),[]);
});

test('Hebrew gloss equivalence needs an independently positioned exact scope and unique ownership',()=>{
  const text='His brethren assembled in the city.';
  const parsed={text,tags:[{start:0,end:12,hebrewIds:['H251']}]};
  const witness={text:'His brothers assembled in the city.',groups:[[[[0,12]],[1]]]};
  const records=[{strongsNumber:'H251'},{strongsNumber:'H251'}];
  assert.deepEqual(hebrewScopes(text,parsed,[witness],records),[[[[0,12]],[1]]]);
  assert.deepEqual(hebrewScopes(text,parsed,[witness,{...witness,groups:[[[[0,12]],[0]]]}],records),[]);
  assert.deepEqual(hebrewScopes(text,parsed,[{...witness,text:'His brothers did not assemble in the city.'}],records),[]);
  assert.deepEqual(hebrewScopes(text,parsed,[{...witness,text:'His brothers and his brothers.'}],records),[]);
});

test('the Greek annotation aliases preserve spelling and grammatical role boundaries',()=>{
  const word={surface:'ἐναντίον',strongsNumber:'G1726',morphology:'PREP'};
  assert.equal(convergenceGreekLabels(word,'ADV'),true);
  assert.equal(convergenceGreekLabels({...word,strongsNumber:'G1799'},'ADV'),false);
  assert.equal(convergenceGreekLabels(word,'N-NSN'),false);
});

test('published chapter artifacts match the manifest and contain only KJV entries',()=>{
  const disk=fs.readdirSync(folder,{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>f.split(path.sep).join('/'));
  assert.deepEqual(disk.sort(),Object.keys(manifest.files).sort());
  for(const file of disk){
    const bytes=fs.readFileSync(path.join(folder,file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.files[file].sha256,file);
    const row=JSON.parse(bytes);
    assert.ok(Object.keys(file==='index.json'?row:row.editions).every(id=>id==='kjv'),file);
  }
});

test('3 John attaches the Scrivener conjunction at its actual source position without altering accepted groups',async()=>{
  const verse=JSON.parse(fs.readFileSync(path.join(folder,'3-john/1.json'),'utf8')).sameVerse[11];
  const context={translationId:'kjv',bookId:'3-john',chapter:1,verse:11,verseText:verse.text};
  const records=verse.local.map(([surface,strongsNumber,morphology,language],tokenIndex)=>({
    surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative',bookId:'3-john',chapter:1,verse:11
  }));
  const old={original:[0],english:[{start:0,end:7}]};
  const previous={status:'available',source:{title:'Accepted witness'},groups:[old]};
  const engine=runtime();
  const hit=await engine.lookupKjvConvergence(context,records,previous);
  assert.strictEqual(hit.alignment.groups[0],old);
  assert.strictEqual(hit.records[14],records[14]);
  const added=hit.records.at(-1);
  assert.equal(added.strongsNumber,'G1161');
  assert.equal(added.sourceTokenIndex,15);
  assert.match(added.source,/Scrivener 1894/);
  assert.equal(await engine.lookupKjvConvergence({...context,translationId:'web'},records,previous),null);
  assert.equal(await engine.lookupKjvConvergence(context,records,{...previous,groups:[{...old,original:[14]}]}),null);
});

test('a KJV tax collector sense requires the exact selection and a verified Greek noun',()=>{
  const {contextualDefinition}=runtime();
  const verseText='And the publican said, God be merciful to me a sinner.';
  const study={translationId:'kjv',bookId:'luke',chapter:18,verse:13,englishStart:8,englishEnd:16,displayWord:'publican',verseText};
  const alignment={status:'available',source:{},groups:[{english:[{start:8,end:16}],original:[0]}]};
  const records=[{tokenIndex:0,strongsNumber:'G5057',morphology:'N-NSM'}];
  assert.match(contextualDefinition(study,records,alignment).definition,/tax collector/);
  assert.equal(contextualDefinition({...study,translationId:'web'},records,alignment),null);
  assert.equal(contextualDefinition(study,[{...records[0],morphology:'V-PAI-3S'}],alignment),null);
});
