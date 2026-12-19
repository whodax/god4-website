'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {localHebrewScopes,anchoredHebrewPhrases,positionedOwners}=require('../tools/word-study-kjv-anchored-phrases');
const {projectKjvMixedEditorial}=require('../tools/word-study-kjv-corpus-completion');
const {reviewedKjvGroups}=require('../tools/word-study-kjv-completion');
const {runtime}=require('../tools/audit-word-study-corpus');

test('a local Hebrew scope needs the complete independent English owner and exact native identity',()=>{
 const text='He did not enter the city.';
 const parsed={text,tags:[{start:17,end:25,hebrewIds:['H5892']}]};
 const source={text:'They did not leave the city.',groups:[[[[19,27]],[0]]]};
 const records=[{tokenIndex:0,status:'authoritative',morphology:'HR/Ncfsa',strongsNumber:'H5892'}];
 assert.deepEqual(localHebrewScopes(text,parsed,source,records),[[[[17,25]],[0]]]);
 assert.deepEqual(localHebrewScopes(text,parsed,source,[{...records[0],strongsNumber:'H1004'}]),[]);
 assert.deepEqual(localHebrewScopes(text,parsed,{...source,groups:[[[[13,27]],[0]]]},records),[]);
 assert.deepEqual(localHebrewScopes(text,parsed,{text:'The city saw the city.',groups:[[[[0,8]],[0]],[[[13,21]],[1]]]},records),[]);
 assert.deepEqual(localHebrewScopes(text,parsed,source,[{...records[0],status:'unavailable'}]),[]);
});

test('dual Hebrew phrases reconcile the full native set and reject incomplete or conflicting ownership',()=>{
 const text='The king answered.';
 const parsed={text,tags:[{start:0,end:8,hebrewIds:['H4428']}]};
 const records=[{morphology:'HNcmsa',strongsNumber:'H4428'},{morphology:'HNcmsa',strongsNumber:'H4428'}];
 const a={text:'The king spoke.',groups:[[[[0,8]],[0]]]};
 const b={text:'They saw the king.',groups:[[[[9,17]],[0]]]};
 assert.deepEqual(anchoredHebrewPhrases(text,parsed,[a,b],records),[[[[0,8]],[0]]]);
 assert.deepEqual(anchoredHebrewPhrases(text,parsed,[a,{...b,groups:[[[[9,17]],[1]]]}],records),[]);
 assert.equal(positionedOwners({text:'They saw the king.',groups:[[[[9,12]],[0]]]},'the king'),null);
});

test('editorial compounds map whole installed words and never cross supplied or negative boundaries',()=>{
 const source='And whatsoever ye do, do [it] heartily.';
 const target='And what soever ye do, do [it] heartily.';
 assert.deepEqual(projectKjvMixedEditorial(source,target,[[[[4,14]],[1,2,3,4]]]),[[[[4,15]],[1,2,3,4]]]);
 assert.deepEqual(projectKjvMixedEditorial(source,target,[[[[26,28]],[5]]]),[]);
 assert.deepEqual(projectKjvMixedEditorial(source,'And what soever ye do not, do [it] heartily.',[[[[4,14]],[1,2,3,4]]]),[]);
});

test('the published Shell 93 data is KJV-only and every artifact matches its manifest',()=>{
 const manifest=require('../docs/shell-93-alignment-publication.json');
 const folder=path.join(__dirname,'../data/word-study/alignment/kjv-anchored');
 const files=fs.readdirSync(folder,{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>f.split(path.sep).join('/'));
 assert.deepEqual(files.sort(),Object.keys(manifest.files).sort());
 for(const file of files){
  const bytes=fs.readFileSync(path.join(folder,file));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.files[file].sha256,file);
  const row=JSON.parse(bytes);assert.deepEqual(Object.keys(file==='index.json'?row:row.editions),['kjv']);
 }
});

test('the four priority books are complete and the other eight editions and Ethiopian collection are preserved',()=>{
 const before=require('../docs/shell-92-coverage.json'),after=require('../docs/shell-93-coverage.json');
 for(const id of ['1-thessalonians','galatians','2-peter','philippians']){
  const row=after.editions.kjv.books[id];assert.equal(row.fullyAlignedVerses,row.verses,id);
 }
 for(const id of Object.keys(before.editions).filter(id=>id!=='kjv')) assert.deepEqual(after.editions[id],before.editions[id],id);
 assert.deepEqual(after.ethiopian,before.ethiopian);
 assert.equal(after.editions.kjv.suppliedWords,before.editions.kjv.suppliedWords);
});

test('1 Thessalonians 5:3 repairs the participle and preserves the unchanged groups, with exact removal guards',async()=>{
 const shard=require('../data/word-study/alignment/kjv-anchored/1-thessalonians/5.json');
 const [verseText,witness,,,,,,removals]=shard.editions.kjv[3];
 const context={translationId:'kjv',bookId:'1-thessalonians',chapter:5,verse:3,verseText};
 const records=shard.witnesses[witness].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({...context,tokenIndex,surface,strongsNumber,morphology,language,status:'authoritative'}));
 const unchanged={english:[{start:verseText.indexOf('escape'),end:verseText.indexOf('escape')+6}],original:[21]};
 const old={status:'available',source:{title:'Accepted'},groups:[unchanged,...removals.map(([spans,original])=>({english:spans.map(([start,end])=>({start,end})),original}))]};
 const engine=runtime(),hit=await engine.lookupKjvAnchored(context,records,old);
 assert.strictEqual(hit.alignment.groups[0],unchanged);assert.strictEqual(hit.records,records);
 assert.equal(hit.removed.length,1);
 const owner=phrase=>hit.alignment.groups.find(g=>g.english.some(s=>verseText.slice(s.start,s.end)===phrase));
 assert.deepEqual(Array.from(owner('a woman').original),[17]);
 assert.deepEqual(Array.from(owner('they shall').original),[21]);
 assert.equal(owner('they shall').grammatical,true);
 assert.equal(await engine.lookupKjvAnchored(context,records,{...old,groups:[unchanged]}),null);
 assert.equal(await engine.lookupKjvAnchored({...context,translationId:'web'},records,old),null);
 assert.equal(await engine.lookupKjvAnchored({...context,verseText:verseText+' '},records,old),null);
});

test('the dedicated Acts 8:37 syntax is pinned to the installed manuscript variant',()=>{
 const rule=require('../tools/word-study-kjv-anchored-syntax.json')['acts:8:37'];
 const shard=require('../data/word-study/alignment/kjv-anchored/acts/8.json');
 const [verseText,witness]=shard.editions.kjv[37];
 const records=shard.witnesses[witness].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({tokenIndex,surface,strongsNumber,morphology,language,status:'authoritative'}));
 const context={translationId:'kjv',bookId:'acts',chapter:8,verse:37,verseText};
 const prior=[[[[74,85]],[11]],[[[124,126]],[19]]];
 assert.equal(reviewedKjvGroups(context,records,prior,{'acts:8:37':rule}).length,2);
 assert.equal(reviewedKjvGroups(context,records.slice(0,-1),prior,{'acts:8:37':rule}).length,0);
});

test('new passage definitions require the selected native identity and morphology',()=>{
 const engine=runtime(),verseText='Wherefore comfort one another with these words.';
 const study={translationId:'kjv',bookId:'1-thessalonians',chapter:4,verse:18,verseText,displayWord:'comfort',englishStart:10,englishEnd:17};
 const alignment={status:'available',source:{},groups:[{english:[{start:10,end:17}],original:[0]}]};
 const record={tokenIndex:0,strongsNumber:'G3870',morphology:'V-PAM-2P'};
 assert.match(engine.contextualDefinition(study,[record],alignment).definition,/encourage/);
 assert.equal(engine.contextualDefinition(study,[{...record,strongsNumber:'G80'}],alignment),null);
 assert.equal(engine.contextualDefinition(study,[record],{...alignment,groups:[]}),null);
 for(const translationId of ['web','asv','ylt','dby','webster','rv','gnv','dra']) assert.equal(engine.contextualDefinition({...study,translationId},[record],alignment),null);
});
