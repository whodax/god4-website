'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {positionedVerse,readAlignment}=require('../tools/import-web-alignment');
const {caseKey}=require('../tools/positioned-ult-greek.cjs');
const core=require('../tools/web-candidate-engine.cjs');
const {grammar,functionWords}=require('../tools/web-source-grammar.cjs');
const original={form:'ἐκλεκτῶν',strong:'G15880',lemma:'ἐκλεκτός',morph:'Gr,NS,,,,GMP,'};
function milestone(x=original,ordinal='1',count='1') {return '\\zaln-s |x-content="'+x.form+'" x-strong="'+x.strong+'" x-lemma="'+x.lemma+'" x-morph="'+x.morph+'" x-occurrence="'+ordinal+'" x-occurrences="'+count+'"\\*';}
function word(s){return '\\w '+s+'|x-occurrence="1" x-occurrences="1"\\w*';}
const end='\\zaln-e\\*';
test('uniquely identified reopened milestones retain both explicit English spans only with opt-in',()=>{
 const parsed=readAlignment(milestone()+word('chosen')+end+' '+milestone()+word('people')+end);
 assert.equal(positionedVerse(parsed.english,parsed,[original]).reason,'ambiguous original occurrence');
 assert.deepEqual(positionedVerse(parsed.english,parsed,[original],{allowRepeatedUniqueMilestones:true}).alignments,[[[[0,6],[7,13]],[0]]]);
});
test('reopened milestone cannot change lemma, Strong identity, morphology or occurrence counts',()=>{
 for(const changed of [{strong:'G1'},{lemma:'other'},{morph:'Gr,N,,,,,NMS,'}]){
  const parsed=readAlignment(milestone()+word('chosen')+end+' '+milestone({...original,...changed})+word('people')+end);
  assert.equal(positionedVerse(parsed.english,parsed,[original],{allowRepeatedUniqueMilestones:true}).reason,'explicit milestone identity or morphology differs');
 }
 for(const [ordinal,count]of [['2','1'],['1','2'],['0','1']]){
  const parsed=readAlignment(milestone(original,ordinal,count)+word('chosen')+end);
  assert.ok(positionedVerse(parsed.english,parsed,[original],{allowRepeatedUniqueMilestones:true}).reason);
 }
});
test('multiple native occurrences remain ambiguous when their same ordinal is reused',()=>{
 const parsed=readAlignment(milestone(original,'1','2')+word('chosen')+end+' '+milestone(original,'1','2')+word('people')+end);
 assert.equal(positionedVerse(parsed.english,parsed,[original,original],{allowRepeatedUniqueMilestones:true}).reason,'ambiguous original occurrence');
});
test('native occurrence case normalization keeps accents and does not normalize identities',()=>{
 assert.equal(caseKey('Θεοῦ'),caseKey('θεοῦ'));assert.notEqual(caseKey('θεοῦ'),caseKey('θεου'));
 const a={...original,form:'Θεοῦ'},b={...a,form:'θεοῦ'},parsed=readAlignment(milestone(a,'1','2')+word('God')+end+' '+milestone(b,'2','2')+word('god')+end);
 assert.ok(positionedVerse(parsed.english,parsed,[a,b]).reason);
 assert.deepEqual(positionedVerse(parsed.english,parsed,[a,b],{nativeOccurrenceKey:caseKey}).alignments.map(g=>g[1]),[[0],[1]]);
});
function sources(text,edges){return ['accepted-kjv','ult-v92'].map(id=>({id,graph:core.graph(text,edges)}));}
const records=Array.from({length:3},(_,tokenIndex)=>({tokenIndex,status:'authoritative',strongsNumber:'H'+(tokenIndex+1)}));
test('enclosing windows require distinct native anchors and reject changed scope and unavailable witnesses',()=>{
 const s=sources('eat the bread',[[[[0,3]],[0]],[[[4,7]],[1]],[[[8,13]],[2]]]);
 assert.ok(core.proposeWindows('eat the bread',records,s).some(p=>p.english[0]===1));
 assert.equal(core.proposeWindows('not eat the bread',records,s).length,0);
 assert.equal(core.proposeWindows('eat the bread',records.map(r=>({...r,status:'unavailable'})),s).length,0);
 assert.equal(core.proposeWindows('eat the bread',records,sources('eat the bread',[[[[0,13]],[0]]])).length,0);
});
test('all-optimal frames retain strict source conflicts and ambiguous repeated words',()=>{
 const s=sources('eat the bread',[[[[0,3]],[0]],[[[4,7]],[1]],[[[8,13]],[2]]]);
 assert.ok(core.proposeFrames('eat the bread',records,s,{anchorTerm:t=>!functionWords.has(t)}).some(p=>p.english[0]===1));
 assert.equal(core.proposeFrames('eat the bread bread',records,s,{anchorTerm:t=>!functionWords.has(t)}).length,0);
 const p={english:[1],edges:[[1]],evidence:[]},q={english:[1],edges:[[2]],evidence:[]};assert.equal(core.mergeProposals([p],[q])[0].conflict,true);
});
test('grammar qualification requires actual person, number, gender, case and native prefix',()=>{
 const row={text:'his house',native:[['בֵּיתוֹ','H1004','HNcmsc/Sp3ms','hebrew']]},p={english:[0],edges:[[0]]};
 assert.equal(grammar(row,p,0).definition.grammarRule,'person-number-possessive');
 assert.equal(grammar({...row,text:'her house'},p,0),null);
 assert.equal(grammar({...row,native:[['בַּיִת','H1004','HNcmsa','hebrew']]},p,0),null);
 assert.equal(grammar({text:'of God',native:[['θεοῦ','G2316','N-GSM','greek']]},p,0).definition.grammarRule,'explicit-genitive-case');
 assert.equal(grammar({text:'of God',native:[['θεός','G2316','N-NSM','greek']]},p,0),null);
 assert.equal(grammar({text:'in house',native:[['בְּ/בַיִת','H1004','HR/Ncmsa','hebrew']]},p,0).definition.grammarRule,'explicit-place-preposition');
 assert.equal(grammar({text:'in house',native:[['בַּיִת','H1004','HNcmsa','hebrew']]},p,0),null);
});
