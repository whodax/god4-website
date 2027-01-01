'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {hebrewMorphologicalScopes,grammarSupported}=require('../tools/word-study-kjv-morphology');
const {expandedBereanMorphology}=require('../tools/word-study-berean-morphology');
const {greekFormKey}=require('../tools/word-study-kjv-greek-forms');
const {runtime}=require('../tools/audit-word-study-corpus');
const catalog='../data/word-study/alignment/kjv-morphology/';

test('Hebrew gloss equivalence requires an independently positioned whole core and checked grammatical affixes',()=>{
 const text='And the suburbs remained.';
 const parsed={text,tags:[{start:0,end:15,hebrewIds:['H4054']}]};
 const source={text:'And the pasturelands remained.',groups:[[[[0,20]],[0]]]};
 const records=[{tokenIndex:0,status:'authoritative',morphology:'HC/Td/Ncmsa',strongsNumber:'H4054'}];
 assert.deepEqual(hebrewMorphologicalScopes(text,parsed,source,records).map(x=>x.group),[[[[0,15]],[0]]]);
 assert.deepEqual(hebrewMorphologicalScopes(text,parsed,{...source,groups:[[[[0,20]],[1]]]},records),[]);
 assert.deepEqual(hebrewMorphologicalScopes(text,parsed,{...source,groups:[[[[0,17]],[0]]]},records),[]);
 assert.deepEqual(hebrewMorphologicalScopes(text,parsed,source,[{...records[0],strongsNumber:'H5892'}]),[]);
 assert.deepEqual(hebrewMorphologicalScopes(text,parsed,source,records,[[[[8,15]],[0]]]).map(x=>[x.group,x.shared]),
  [[[[[0,3]],[0]],true],[[[[4,7]],[0]],true]]);
 assert.equal(grammarSupported({plain:'my'},{morphology:'HNcmsc/Sp1cs'},'noun'),true);
 assert.equal(grammarSupported({plain:'my'},{morphology:'HNcmsc/Sp3ms'},'noun'),false);
 assert.equal(grammarSupported({plain:'in'},{morphology:'HR/Ncmsa'},'noun'),true);
 assert.equal(grammarSupported({plain:'the'},{morphology:'HRd/Ncmsa'},'noun'),true);
 assert.equal(grammarSupported({plain:'the'},{morphology:'HR/Ncmsa'},'noun'),false);
});

test('publisher and Greek keys preserve incompatible inflections',()=>{
 const imperative={language:'hebrew',morph:'V-Qal-Imp-mp'};
 assert.equal(expandedBereanMorphology(imperative,{language:'hebrew',morphology:'HVqv2mp'}),true);
 assert.equal(expandedBereanMorphology(imperative,{language:'hebrew',morphology:'HVqv2fp'}),false);
 assert.equal(greekFormKey('T-NSN','G3588'),greekFormKey('T-ASN','G3588'));
 assert.notEqual(greekFormKey('T-NSM','G3588'),greekFormKey('T-ASM','G3588'));
 assert.notEqual(greekFormKey('V-PAP-NPM','G4972'),greekFormKey('V-RPP-NPM','G4972'));
});

test('Revelation 7:6 retains installed records and gives each repeated participle a distinct alternate coordinate',async()=>{
 const shard=require(catalog+'revelation/7.json');
 const row=shard.sameVerse[6],context={translationId:'kjv',bookId:'revelation',chapter:7,verse:6,verseText:row.text};
 const records=row.local.map(([surface,strongsNumber,morphology,language],tokenIndex)=>({...context,tokenIndex,surface,strongsNumber,morphology,language,status:'authoritative'}));
 const installed={english:[{start:0,end:12}],original:[0]};
 const previous={status:'available',source:{title:'Installed'},groups:[installed]};
 const engine=runtime(),hit=await engine.lookupKjvMorphology(context,records,previous);
 assert.deepEqual(Array.from(hit.records.slice(records.length),r=>r.sourceTokenIndex),[5,11,17]);
 assert.ok(records.every((record,i)=>hit.records[i]===record));
 assert.strictEqual(hit.alignment.groups[0],installed);
 const groups=hit.alignment.groups.slice(1);
 assert.deepEqual(Array.from(groups,g=>row.text.slice(g.english[0].start,g.english[0].end)),['sealed','sealed','sealed']);
 assert.equal(new Set(groups.flatMap(g=>g.original)).size,3);
 assert.equal(await engine.lookupKjvMorphology({...context,translationId:'asv'},records,previous),null);
 assert.equal(await engine.lookupKjvMorphology(context,[{...records[0],surface:'changed'},...records.slice(1)],previous),null);
});

test('Colossians correctly reassigns the exact two old English spans and retains all other objects',async()=>{
 const shard=require(catalog+'colossians/2.json');
 const [verseText,witness,,,,,,removed]=shard.editions.kjv[14];
 const context={translationId:'kjv',bookId:'colossians',chapter:2,verse:14,verseText};
 const records=shard.witnesses[witness].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({...context,tokenIndex,surface,strongsNumber,morphology,language,status:'authoritative'}));
 const preserved={english:[{start:0,end:12}],original:[0]};
 const previous={status:'available',source:{title:'Installed'},groups:[preserved,...removed.map(([spans,original])=>({english:spans.map(([start,end])=>({start,end})),original}))]};
 const engine=runtime(),hit=await engine.lookupKjvMorphology(context,records,previous);
 assert.strictEqual(hit.records,records);
 assert.strictEqual(hit.alignment.groups[0],preserved);
 assert.deepEqual(Array.from(hit.alignment.groups.slice(1),g=>[verseText.slice(g.english[0].start,g.english[0].end),Array.from(g.original),Boolean(g.grammatical)]),
  [['that was',[1],true],['which was',[7,8],false]]);
 assert.equal(await engine.lookupKjvMorphology(context,records,{...previous,groups:[preserved]}),null);
});

test('the publication matches every artifact and preserves the complete other-edition and Ethiopian inventory',()=>{
 const manifest=require('../docs/shell-94-alignment-publication.json');
 const folder=path.resolve(__dirname,catalog),listed=Object.keys(manifest.files).sort();
 const files=fs.readdirSync(folder,{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>f.split(path.sep).join('/')).sort();
 assert.deepEqual(files,listed);
 for(const file of listed){
  const bytes=fs.readFileSync(path.join(folder,file)),row=JSON.parse(bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.files[file].sha256,file);
  if(file==='index.json')assert.deepEqual(Object.keys(row),['kjv']);
  else assert.ok(Object.keys(row.editions).every(id=>id==='kjv')&&(row.editions.kjv||row.sameVerse),file);
 }
 const before=require('../docs/shell-93-coverage.json'),after=require('../docs/shell-94-coverage.json');
 for(const id of Object.keys(before.editions).filter(id=>id!=='kjv')){
  assert.deepEqual(after.editions[id],before.editions[id],id);
  assert.deepEqual(after.priority[id],before.priority[id],id);
 }
 assert.deepEqual(after.ethiopian,before.ethiopian);
 assert.equal(after.editions.kjv.suppliedWords,27054);
 assert.equal(after.definitionPreservation.kjv,2077);
 assert.equal(manifest.protectedPassages,33);
});
