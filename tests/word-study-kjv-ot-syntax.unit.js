'use strict';

const assert=require('node:assert/strict');
const test=require('node:test');
const {verifiedSyntax}=require('../tools/word-study-kjv-ot-syntax');

const source=[[
  [1,[['אָב','H','Ncmsa','father','0001']]],
  [2,[['בַּת','H','Ncfsa','daughter','1323']]],
  [3,[['הָ','H','Td','the','1886a'],['אֶרֶץ','H','Ncfsa','land','0776']]],
  [4,[['יְהוּדָה','H','Np','Judah','3063']]]
],[
  ['np','NpAdjp',[1,2],[['np',[1]],['adjp',[2]]]],
  ['np','NPofNP',[3,4],[['np',[3]],['np',[4]]]],
  ['cl','S-P',[1,2,3,4],[['s',[1,2]],['p',[3,4]]]]
]];

const records=[["אָב־בַּת",'H1','HNcmsa'],['הָ/אֶרֶץ','H776','HTd/Ncfsa'],['יְהוּדָה','H3063','HNp']]
  .map(([surface,strongsNumber,morphology],tokenIndex)=>({surface,strongsNumber,morphology,tokenIndex,
    status:'authoritative',language:'hebrew'}));

test('syntax can remap only exact complete positions after a word-boundary difference',()=>{
  assert.equal(verifiedSyntax(source,records),null);
  const remapped=verifiedSyntax(source,records,true);
  assert.deepEqual(remapped.trusted.map(row=>row?.exact??false),[false,true,true]);
  assert.deepEqual(remapped.nodes,[{type:'np',rule:'NPofNP',positions:[1,2],parts:[['np',[1]],['np',[2]]]}]);
  assert.equal(verifiedSyntax(source,records.map((row,i)=>i===2?{...row,surface:'יִשְׂרָאֵל'}:row),true),null);
  assert.equal(verifiedSyntax(source,records.map((row,i)=>i===2?{...row,sameVerseAlternate:true}:row),true),null);
});
