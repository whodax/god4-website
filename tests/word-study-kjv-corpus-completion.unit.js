'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {runtime}=require('../tools/audit-word-study-corpus');
const {projectKjvHistoricalSpelling,hebrewLexicalCores,greekIndependentScopes}=require('../tools/word-study-kjv-corpus-completion');
const publication=require('../docs/shell-92-alignment-publication.json');
const corpus=path.join(__dirname,'../data/word-study/alignment/kjv-corpus-completion');

test('approved historical spelling projects the whole tagged span without changing supplied words',()=>{
  const source='And they came to Cesarea: they cannot do [it].';
  const target='And they came to Cæsarea: they can not do [it].';
  const span=(sentence,word)=>[sentence.indexOf(word),sentence.indexOf(word)+word.length];
  const groups=[[[span(source,'Cesarea')],[2]],[[span(source,'cannot')],[3]],[[span(source,'it')],[4]]];
  assert.deepEqual(projectKjvHistoricalSpelling(source,target,groups),[
    [[span(target,'Cæsarea')],[2]],[[span(target,'can not')],[3]]
  ]);
  assert.deepEqual(projectKjvHistoricalSpelling('They came to Cesarea.','They did not come to Cæsarea.',[[[[13,20]],[3]]]),[]);
});

test('Hebrew lexical-core projection retains the matched noun and excludes its English preposition and article',()=>{
  const text='In the temple he waited.';
  const parsed={text,tags:[{start:0,end:13,hebrewIds:['H1964']}]};
  const records=[{strongsNumber:'H1964',morphology:'HR/Ncmsa'}];
  const sources=[{text:'He waited near the temple.',groups:[[[[15,25]],[0]]]}];
  assert.deepEqual(hebrewLexicalCores(text,parsed,sources,records),[[[[7,13]],[0]]]);
  assert.deepEqual(hebrewLexicalCores(text,parsed,sources,[{...records[0],morphology:'HVqp3ms'}]),[]);
  assert.deepEqual(hebrewLexicalCores(text,parsed,[{...sources[0],text:'He saw the temple and the temple.',groups:[[[[7,17]],[0]]]}],records),[]);
});

test('Greek scope recovery needs exact independent English and the selected native positions',()=>{
  const text='They went to the city.';
  const parsed={text,tags:[{start:13,end:21,ids:['G3588','G4172']}]};
  const aligned={text:'They came to the city.',groups:[[[[13,21]],[1,2]]]};
  const records=[{}, {strongsNumber:'G3588'},{strongsNumber:'G4172'}];
  assert.deepEqual(greekIndependentScopes(text,parsed,aligned,records),[[[[13,21]],[1,2]]]);
  assert.deepEqual(greekIndependentScopes(text,parsed,aligned,[{},records[2],records[1]]),[]);
  assert.deepEqual(greekIndependentScopes(text,parsed,{...aligned,groups:[]},records),[]);
});

test('all corpus-completion artifacts reproduce their published hashes and use only KJV coordinates',()=>{
  const files=fs.readdirSync(corpus,{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>f.split(path.sep).join('/'));
  assert.deepEqual(files.sort(),Object.keys(publication.files).sort());
  for(const file of files){
    const bytes=fs.readFileSync(path.join(corpus,file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),publication.files[file].sha256,file);
    const row=JSON.parse(bytes);
    assert.deepEqual(Object.keys(file==='index.json'?row:row.editions),['kjv'],file);
  }
});

test('the 1 John correction removes exactly the prior scopes and fails closed if a prior scope differs',async()=>{
  const chapter=require('../data/word-study/alignment/kjv-corpus-completion/1-john/2.json');
  const [verseText,witness,,,,, , removals]=chapter.editions.kjv[5];
  const context={translationId:'kjv',bookId:'1-john',chapter:2,verse:5,verseText};
  const records=chapter.witnesses[witness].map(([surface,strongsNumber,morphology,language],tokenIndex)=>({
    surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative',bookId:'1-john',chapter:2,verse:5
  }));
  const unchanged={english:[{start:0,end:3}],original:[1]};
  const groups=[unchanged,...removals.map(([spans,original])=>({english:spans.map(([start,end])=>({start,end})),original}))];
  const old={status:'available',source:{title:'Test source'},groups};
  const {lookupKjvCorpusCompletion}=runtime();
  const hit=await lookupKjvCorpusCompletion(context,records,old);
  assert.strictEqual(hit.alignment.groups[0],unchanged);
  assert.strictEqual(hit.records,records);
  assert.equal(hit.removed.length,5);
  const last=hit.alignment.groups.find(group=>group.english[0].start===verseText.lastIndexOf('him'));
  assert.deepEqual(last.original,[20]);
  assert.equal(await lookupKjvCorpusCompletion(context,records,{...old,groups:groups.slice(0,-1)}),null);
  assert.equal(await lookupKjvCorpusCompletion({...context,translationId:'web'},records,old),null);
});

test('Matthew 3:11 gives the water sense only to the first baptize occurrence',()=>{
  const verseText='I indeed baptize you with water unto repentance: but he shall baptize you with the Holy Ghost, and with fire.';
  const {contextualDefinition}=runtime();
  const occurrences=[verseText.indexOf('baptize'),verseText.lastIndexOf('baptize')];
  const status='available';
  const groups=occurrences.map((start,i)=>({original:[i],english:[{start,end:start+7}]}));
  const records=[{tokenIndex:0,strongsNumber:'G907',morphology:'V-PAI-1S'},{tokenIndex:1,strongsNumber:'G907',morphology:'V-FAI-3S'}];
  const meaning=i=>contextualDefinition({translationId:'kjv',bookId:'matthew',chapter:3,verse:11,displayWord:'baptize',
    englishStart:occurrences[i],englishEnd:occurrences[i]+7,verseText},records,{status,source:{},groups});
  assert.match(meaning(0).definition,/in water/);
  assert.equal(meaning(1),null);
});
