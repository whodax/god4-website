'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {attachedFeatures,lexicalGrammar,phraseGrammar,corroborated}=require('../tools/web-passage-grammar.cjs');
const {corroborate}=require('../tools/web-step-corroboration.cjs');
const {graph,propose}=require('../tools/web-candidate-engine.cjs');
const {proposePassages}=require('../tools/web-passage-proposals.cjs');
const {nativeIdentity,primary}=require('../tools/build-passage-knowledge.cjs');
const {asvGraph}=require('../tools/web-positional-source-adapters.cjs');
const {contextualPattern}=require('../tools/web-context-senses.cjs');

const proof={sources:['accepted-kjv','ult-v92'],sourceOrdinals:[[0],[0]]};
const suggestion=(ordinal,position,evidence=proof)=>({english:[ordinal],edges:[[position]],evidence:[evidence]});

test('explicit article uses the corroborated adjacent noun and its native article, with no first-match fallback',()=>{
  const row={text:'the house',native:[['הבית','H1004','HTd/Ncmsa','hebrew']],proposals:[suggestion(1,0)]};
  assert.deepEqual(attachedFeatures(row).map(x=>[x.english,x.edges]),[[[0],[[0]]]]);
  assert.equal(attachedFeatures({...row,text:'the, house'}).length,0);
  assert.equal(attachedFeatures({...row,native:[['בית','H1004','HNcmsa','hebrew']]}).length,0);
  assert.equal(attachedFeatures({...row,proposals:[{...row.proposals[0],conflict:true}]}).length,0);
  assert.equal(attachedFeatures({...row,proposals:[suggestion(1,0,{sources:['accepted-kjv','openbible-asv']})]}).length,0);
});

test('construct relation belongs to a verified head, with a differently owned adjacent dependent',()=>{
  const row={text:'house of the king',native:[['בית','H1004','HNcmsc','hebrew'],['המלך','H4428','HTd/Ncmsa','hebrew']],
    proposals:[suggestion(0,0),suggestion(3,1)]};
  assert.equal(attachedFeatures(row)[0].edges[0][0],0);
  assert.match(phraseGrammar(row,suggestion(1,0),0).definition.definition,/construct form/);
  assert.equal(phraseGrammar(row,suggestion(1,1),0),null);
  assert.equal(attachedFeatures({...row,proposals:[suggestion(0,0),suggestion(3,0)]}).length,0);
  assert.ok(!attachedFeatures({...row,text:'house, of the king'}).some(p=>p.english[0]===1));
});

test('relative particles, plural demonstratives and number words require their actual native forms',()=>{
  const relative={text:'the person whom he sent',native:[['אשר','H834','HTr','hebrew']]};
  assert.equal(lexicalGrammar(relative,suggestion(2,0),0).evidence.rule,'positioned-relative-particle');
  assert.equal(lexicalGrammar({...relative,text:'he said that he came'},suggestion(2,0),0),null);
  const plural={text:'these stones',native:[['אלה','H428','HPdxcp','hebrew']]};
  assert.equal(lexicalGrammar(plural,suggestion(0,0),0).evidence.rule,'positioned-demonstrative');
  assert.equal(lexicalGrammar({...plural,text:'this stone'},suggestion(0,0),0),null);
  const count={text:'seven days',native:[['שבע','H7651','HAcfsa','hebrew']]};
  assert.equal(lexicalGrammar(count,suggestion(0,0),0).evidence.rule,'positioned-cardinal-number');
  assert.equal(lexicalGrammar({...count,text:'eight days'},suggestion(0,0),0),null);
});

test('ASV and KJV require independent corroboration, which STEP supplies only at the exact unique native position',()=>{
  const item={sources:['accepted-kjv','openbible-asv'],sourceOrdinals:[[0],[0]]};
  const word={displayWord:'king'},record={strongsNumber:'H4428',morphology:'HNcmsa'};
  assert.equal(corroborated(suggestion(0,1,item)),false);
  const exact=graph('king',[[[[0,4]],[1]]]);
  const proofs=corroborate(exact,word,record,1,[item]);
  assert.equal(proofs.length,1);
  assert.equal(corroborated({...suggestion(0,1,item),evidence:proofs}),true);
  assert.equal(corroborate(exact,word,record,0,[item]).length,0);
  assert.equal(corroborate(graph('king king',[[[[0,4]],[1]],[[[5,9]],[2]]]),word,record,1,[item]).length,0);
});

test('ASV adapter rejects reordered, changed and flagged English positions and mismatched witnesses',()=>{
  const native={language:'hebrew',status:'authoritative',tokenIndex:0,surface:'מֶלֶךְ',morphology:'HNcmsa'};
  const fields={surface:native.surface,'xml:lang':'hbo','x-morph':'Ncmsa','x-align':'1','x-head':'true','x-target-ids':'t001','x-target':'king'};
  const wrap=r=>({verses:new Map([['1:1',[r]]]),targetExtent:new Map([['1:1',1]])});
  assert.equal(asvGraph(wrap(fields),'1:1','king',[native]).graph.edges[0][0],0);
  assert.equal(asvGraph(wrap(fields),'1:1','prince',[native]),null);
  assert.equal(asvGraph(wrap(fields),'1:1','king',[{...native,morphology:'HNcmpa'}]),null);
  assert.equal(asvGraph(wrap({...fields,'x-target-italic-ids':'t001'}),'1:1','king',[native]),null);
});

test('bounded matches cannot cross changed scope or relabel a native alternate',()=>{
  const words='The king sent servants';
  const records=Array.from({length:3},(_,i)=>({tokenIndex:i,status:'authoritative',strongsNumber:'H'+(i+1)}));
  const g=graph(words,[[[[4,8]],[0]],[[[9,13]],[1]],[[[14,22]],[2]]]);
  const sources=[{id:'ult-v92',graph:g},{id:'oet-literal',graph:g}];
  assert.ok(proposePassages(words,records,sources).some(x=>x.english[0]===2));
  assert.equal(proposePassages('The king never sent servants',records,sources).length,0);
  assert.ok(!proposePassages(words,records.map((r,i)=>i===1?{...r,sameVerseAlternate:{reading:'other'}}:r),sources).some(x=>x.english[0]===2));
  assert.equal(propose('king king',records,sources).proposals.length,0);
});

test('knowledge identity preserves the exact witness, lemma, language and morphology',()=>{
  const r={language:'aramaic',surface:'מַלְכָּא',lemma:'מלך',strongsNumber:'H4430',morphology:'ANcmsd',
    source:'Installed Aramaic witness',status:'authoritative',tokenIndex:0};
  assert.notDeepEqual(nativeIdentity(r),nativeIdentity({...r,source:'alternate'}));
  assert.notDeepEqual(nativeIdentity(r),nativeIdentity({...r,morphology:'ANcmsa'}));
  assert.equal(primary(r,0),true);
  assert.equal(primary({...r,adjacentReference:'9:1'},0),false);
});

test('the contextual clan rule distinguishes a territory from ancestry and withholds unqualified identity',()=>{
  const r={language:'hebrew',strongsNumber:'H3478',morphology:'HNp'}, word={displayWord:'Israel',term:'israel',start:12,end:18};
  const land=contextualPattern(word,{bookId:'joshua',verseText:'the land of Israel'},r);
  assert.match(land.definition,/territory/);
  assert.equal(contextualPattern(word,{bookId:'genesis',verseText:'the land of Israel'},r),null);
  assert.equal(contextualPattern({displayWord:'Israel',term:'israel',start:0,end:6},{bookId:'hosea',verseText:'Israel is a vine'},r),null);
  assert.equal(contextualPattern(word,{bookId:'joshua',verseText:'the land of Israel'},{...r,strongsNumber:'H3290'}),null);
});
