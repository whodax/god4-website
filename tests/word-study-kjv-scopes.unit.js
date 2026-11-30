'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {stepFeatures,stepScope}=require('../tools/word-study-kjv-step-scopes');
const {expansionGloss,positionedDivineName}=require('../tools/word-study-kjv-expansion-glosses');
const {runtime}=require('../tools/audit-word-study-corpus');

test('STEP notation agrees only where the installed grammatical features remain intact',()=>{
  const record={language:'hebrew',strongsNumber:'H7014',morphology:'HR/Np'};
  assert.equal(stepFeatures('HR/Npm',record),'STEP Bible notation');
  assert.equal(stepFeatures('HC/Npm',record),null);
  assert.equal(stepFeatures('HR/Np/Sp3ms',record),null);
  assert.equal(stepFeatures('HR/Vqcc',{...record,morphology:'HR/Vqc'}),'STEP Bible notation');
  assert.equal(stepFeatures('HR/Vpcc',{...record,morphology:'HR/Vqc'}),null);
  assert.equal(stepFeatures('HVqi3ms',{...record,morphology:'HVqj3ms'}),null);
  assert.equal(stepFeatures('HNcmsc/Sp1bs',{...record,morphology:'HNcmsc/Sp1cs'}),'STEP Bible notation');
  assert.equal(stepFeatures('HNcmsc/Sp1bp',{...record,morphology:'HNcmsc/Sp1cs'}),null);
  assert.equal(stepFeatures('HNcfsa',{...record,strongsNumber:'H8415',morphology:'HNcbsa'}),'STEP Bible notation');
  assert.equal(stepFeatures('HNcfsa',{...record,morphology:'HNcbsa'}),null);
  assert.equal(stepFeatures('ANcmsd/Ta',{language:'aramaic',strongsNumber:'H4430',morphology:'ANcmsd/Td'}),'STEP Bible notation');
  assert.equal(stepFeatures('ANcmsa/Ta',{language:'aramaic',strongsNumber:'H4430',morphology:'ANcmsd/Td'}),null);
});

test('STEP suffix gloss reordering preserves the explicitly identified possessive',()=>{
  const record={morphology:'HR/Ncmsc/Sp1cs'};
  assert.equal(stepScope({gloss:'from flesh my'},record),'from my flesh');
  assert.equal(stepScope({gloss:'from flesh his'},record),'from flesh his');
  assert.equal(stepScope({gloss:'[was] speaking'},{morphology:'HVqrmsa'}),'speaking');
  assert.equal(stepScope({gloss:'[not] speaking'},{morphology:'HVqrmsa'}),null);
});

test('additional STEP glosses and notation preserve lexical class and native boundaries',()=>{
  const record={language:'hebrew',strongsNumber:'H518',morphology:'HC/C'};
  assert.equal(stepFeatures('HC/Tc',record,true,'and if'),'STEP Bible conditional conjunction notation');
  assert.equal(stepFeatures('HC/Tc',record,false,'and if'),null);
  assert.equal(stepFeatures('HC/Tc',record,true,'and whether'),null);
  assert.equal(stepFeatures('HC/Tc',{...record,morphology:'HC/C/Td'},true,'and if'),null);
  assert.equal(expansionGloss('the descendants',{strongsNumber:'H1121',morphology:'HNcmpc'}),'the descendants');
  assert.equal(expansionGloss('descendants',{strongsNumber:'H1121',morphology:'HNcmpc'}),'children');
  assert.equal(expansionGloss('descendants',{strongsNumber:'H1121',morphology:'HNcmsa'}),'descendants');
  assert.equal(expansionGloss('listen',{strongsNumber:'H8085',morphology:'HVqv2ms'}),'hearken');
  assert.equal(expansionGloss('listen',{strongsNumber:'H7200',morphology:'HVqv2ms'}),'listen');
});

test('the specially typeset divine name requires the corresponding independently positioned Hebrew form',()=>{
  const witness='And the Lord said unto my Lord.';
  const verse='And the LORD said unto my Lord.';
  const parsed={text:witness,tags:[{start:0,end:12,hebrewIds:['H3068']},{start:18,end:30,hebrewIds:['H113']}]};
  const records=[{status:'authoritative',tokenIndex:0,strongsNumber:'H3068',morphology:'HNp'},
    {status:'authoritative',tokenIndex:1,strongsNumber:'H113',morphology:'HNcmsa'}];
  const step={text:'Yahweh said to my lord',groups:[[[[0,6]],[0]],[[[14,22]],[1]]]};
  assert.deepEqual(positionedDivineName(verse,parsed,step,records,[]),[
    {group:[[[8,12]],[0]],method:'kjv-positioned-divine-name'}
  ]);
  assert.deepEqual(positionedDivineName(witness,parsed,step,records,[]),[]);
  assert.deepEqual(positionedDivineName(verse,parsed,{...step,groups:[[[[0,6]],[1]]]},records,[]),[]);
  assert.deepEqual(positionedDivineName(verse,parsed,step,[...records,
    {status:'authoritative',tokenIndex:2,strongsNumber:'H3068',morphology:'HNp'}],[]),[]);
});

test('contextual scope distinguishes world as people from world as an age and isolates KJV',()=>{
  const engine=runtime();
  const probe=(translationId,verseText,id)=>engine.contextualDefinition({
    translationId,bookId:'john',chapter:4,verse:42,verseText,
    displayWord:'world',englishStart:verseText.indexOf('world'),englishEnd:verseText.indexOf('world')+5
  },[{tokenIndex:0,status:'authoritative',language:'greek',strongsNumber:id,morphology:'N-GSM'}],
    {status:'available',source:{},groups:[{english:[{start:verseText.indexOf('world'),end:verseText.indexOf('world')+5}],original:[0]}]});
  assert.match(probe('kjv','the Saviour of the world.', 'G2889').definition,/Humanity/);
  assert.match(probe('kjv','the world to come.', 'G165').definition,/coming age/);
  assert.equal(probe('kjv','the Saviour of the world.', 'G165'),null);
  assert.equal(probe('web','the Saviour of the world.', 'G2889'),null);
});

test('published Shell 97 shards have pinned bytes and omit all protected WEB coordinates',()=>{
  const root=path.resolve(__dirname,'../data/word-study/alignment/kjv-scopes');
  const publication=require('../docs/shell-97-alignment-publication.json');
  const files=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.json')).map(f=>f.split(path.sep).join('/'));
  assert.deepEqual(files.sort(),Object.keys(publication.files).sort());
  for(const file of files){
    const raw=fs.readFileSync(path.join(root,file));
    assert.equal(createHash('sha256').update(raw).digest('hex'),publication.files[file].sha256,file);
    const row=JSON.parse(raw);
    assert.ok(Object.keys(file==='index.json'?row:row.editions).every(id=>id==='kjv'),file);
  }
  const {kjv}=require(path.join(root,'index.json'));
  for(const {passage,tokens} of require('../docs/shell-81-web-review-v1.json').holdout){
    for(const {bookId,chapter,verse} of [passage,...tokens])assert.ok(!kjv[bookId]?.[chapter]?.includes(verse));
  }
  assert.equal(Object.keys(publication.newTestamentReview).length,359);
  assert.equal(Object.values(publication.newTestamentReview).flatMap(row=>row.words).length,689);
});

test('Shell 98 uses a pinned KJV-only catalog and reviews the entire accepted NT residual ledger',()=>{
  const root=path.resolve(__dirname,'../data/word-study/alignment/kjv-scope-expansion');
  const {files,newTestamentReview}=require('../docs/shell-98-alignment-publication.json');
  const accepted=require('../docs/shell-97-kjv-pending.json');
  const index=require(path.join(root,'index.json'));
  assert.deepEqual(Object.keys(index),['kjv']);
  assert.deepEqual(Object.keys(newTestamentReview).sort(),
    accepted.partial.map(({bookId,chapter,verse})=>[bookId,chapter,verse].join(':')).sort());
  for(const {bookId,chapter,verse,unresolvedWords} of accepted.partial){
    const observed=newTestamentReview[[bookId,chapter,verse].join(':')].words.map(word=>word.slice(0,3));
    assert.deepEqual(observed,unresolvedWords);
  }
  const shards=fs.readdirSync(root,{recursive:true}).filter(file=>file.endsWith('.json')).map(file=>file.split(path.sep).join('/'));
  assert.deepEqual(shards.sort(),Object.keys(files).sort());
  for(const file of shards){
    const raw=fs.readFileSync(path.join(root,file));
    assert.equal(createHash('sha256').update(raw).digest('hex'),files[file].sha256,file);
    if(file!=='index.json')assert.deepEqual(Object.keys(JSON.parse(raw).editions),['kjv']);
  }
  for(const {passage,tokens} of require('../docs/shell-81-web-review-v1.json').holdout){
    for(const {bookId,chapter,verse} of [passage,...tokens])assert.ok(!index.kjv[bookId]?.[chapter]?.includes(verse));
  }
});
