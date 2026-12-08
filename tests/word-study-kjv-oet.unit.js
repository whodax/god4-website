'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {printedWords,sameWitness}=require('../tools/word-study-kjv-ot-oet');
const {closedRun,project}=require('../tools/word-study-kjv-ot-projection');
const {usfm,editionTokens,targetSlots,sourcePosition}=require('../tools/word-study-kjv-ot-cpb');
const {contextualWording}=require('../tools/word-study-kjv-ubs-senses');

test('OET ESFM projection retains explicit alternatives and excludes supplied text, notes and the object marker',()=>{
  const rows=printedWords('And¦18=the¦18_king¦18 \\add [now]¦19\\add* saw¦20/ \\f + \\ft news¦83\\f* \\untr DOM¦21\\untr* earth/land¦22;');
  assert.deepEqual(rows.map(({term,id,added})=>[term,id,added]),[
    ['and',18,false],['the',18,false],['king',18,false],[null,19,true],
    ['saw',20,false],['earth/land',22,false]
  ]);
  assert.equal(rows.at(-1).boundary,true);
});

test('same Strong identity cannot relocate a repeated form or change its installed morphology',()=>{
  const native=[
    {ordinal:1,language:'hebrew',native:['אָמַר'],morph:['Vqp3ms'],numbers:['H559']},
    {ordinal:2,language:'hebrew',native:['אָמְרוּ'],morph:['Vqp3cp'],numbers:['H559']}
  ];
  const current=[
    {surface:'אָמַ֛ר',strongsNumber:'H559',morphology:'HVqp3ms',language:'hebrew'},
    {surface:'אָֽמְר֔וּ',strongsNumber:'H559',morphology:'HVqp3cp',language:'hebrew'}
  ];
  assert.equal(sameWitness(native,current),true);
  assert.equal(sameWitness(native,[current[1],current[0]]),false);
  assert.equal(sameWitness(native,[current[0],{...current[1],morphology:'HVqp3ms'}]),false);
});

test('Aramaic preposition and pronominal suffix require both native segments and the Aramaic witness',()=>{
  const row={ordinal:1,language:'aramaic',native:['לְ','הֹם'],morph:['R','Sp3mp'],numbers:['H0']};
  const word={surface:'לְ/הֹ֖ם',strongsNumber:'H0',morphology:'AR/Sp3mp',language:'aramaic'};
  assert.equal(sameWitness([row],[word]),true);
  assert.equal(sameWitness([row],[{...word,language:'hebrew'}]),false);
  assert.equal(sameWitness([row],[{...word,surface:'לְהֹ֖ם'}]),false);
});

test('whole-phrase projection requires every native owner and a closed English interval',()=>{
  const terms=['at','the','house','of','God'];
  const donor={terms,owners:new Map([[0,[2]],[1,[2]],[2,[2]],[3,[2]],[4,[3]]])};
  assert.deepEqual(closedRun(donor,[2,3]),[0,1,2,3,4]);
  assert.equal(closedRun(donor,[2,3,4]),null);
  assert.equal(closedRun({...donor,owners:new Map([[0,[2]],[1,[2]],[2,[2,4]],[3,[2]],[4,[3]]])},[2,3]),null);
  assert.equal(closedRun({...donor,terms:['at',null,'house','of','God']},[2,3]),null);
});

test('a function word crosses the English article only through the verified prepositional construction',()=>{
  const structureNode={type:'pp',rule:'PrepNp',positions:[0,1],parts:[['Prep',[0]],['Np',[1]]]};
  const input={
    reader:[{start:0,end:4,term:'unto'},{start:5,end:8,term:'the'},{start:9,end:13,term:'king'}],
    records:[{surface:'אֶל',strongsNumber:'H413',morphology:'HR',tokenIndex:0},
      {surface:'מֶלֶךְ',strongsNumber:'H4428',morphology:'HNcmsa',tokenIndex:1}],
    tags:[],alignment:{groups:[{english:[{start:9,end:13}],original:[1]}]},text:'unto the king',protectedRows:[],others:[],
    structure:{nodes:[structureNode],byPosition:[[structureNode],[structureNode]],
      trusted:[{exact:true,parts:[],owners:[]},{exact:true,parts:[],owners:[]}]},
    positioned:{id:'oet',terms:['to','the','king'],printed:[{}, {}, {}],native:[{morph:['R'],gloss:[]},{morph:['Ncmsa'],gloss:[]}],
      groups:[{positions:[0],indices:[0]},{positions:[1],indices:[1,2]}]}
  };
  const actual=project(input);
  assert.deepEqual(actual.candidates.map(row=>[row.spans,row.positions,row.method]),[[[[0,4]],[0],'oet-clause-standalone']]);
  const wrong={...structureNode,parts:[['Np',[0,1]]]};
  assert.deepEqual(project({...input,structure:{...input.structure,nodes:[wrong],byPosition:[[wrong],[wrong]]}}).candidates,[]);
});

test('Cambridge coordinates preserve printed added words and do not divide a Reader token',()=>{
  const tokenize=text=>text.match(/\p{L}+/gu)||[];
  const text='\\c 1\n\\v 1 The \\add sea\\add* was still.\n\\q1 And still.\n\\d New heading\n\\v 2 A king’s law.';
  const {verses}=editionTokens(usfm(text),tokenize);
  assert.deepEqual(verses.get('1:1'),['The','sea','was','still','And','still']);
  assert.deepEqual(targetSlots(verses.get('1:2'),[{term:'a'},{term:'king’s'},{term:'law'}],tokenize),[0,null,null,2]);
  assert.equal(targetSlots(['a','king','law'],[{term:'a'},{term:'king’s'},{term:'law'}],tokenize),null);
});

test('a Cambridge candidate must identify the precise native morpheme in the same manuscript verse',()=>{
  const prefix='27002024';
  const records=[{tokenIndex:0,surface:'לְ/מַלְכָּ֔א',strongsNumber:'H4430'}];
  const structure={trusted:[{exact:true,parts:[['לְ','A','R','to',''],['מַלְכָּא','A','Ncmsd','the king','4430']]}]};
  assert.equal(sourcePosition(prefix+'0012','4430',prefix,records,structure),0);
  assert.equal(sourcePosition(prefix+'0011','4430',prefix,records,structure),null);
  assert.equal(sourcePosition(prefix+'0012','4430',prefix,[{...records[0],surface:'לְ/מֶלְכָּ֔א'}],structure),null);
  assert.equal(sourcePosition('27002023'+'0012','4430',prefix,records,structure),null);
  assert.equal(sourcePosition(prefix+'0012+'+prefix+'0021','4430',prefix,records,structure),null);
});

test('positioned definitions reject senses that conflict with a known human or grammatical context',()=>{
  const young={code:'oet-ubs-004855001002000',definition:'A young animal.',positionEvidence:{}};
  const context={bookId:'genesis',chapter:19,verse:4,verseText:'both old and young, all the people from every quarter'};
  assert.equal(contextualWording(young,{term:'young',start:13,end:18},context),
    'The younger men of the city, mentioned together with the older men.');
  assert.equal(contextualWording(young,{term:'young',start:13,end:18},{...context,verse:5}),null);
  const walk={code:'oet-ubs-001824001001000',definition:'Process by which liquids or other inanimate objects move from one place to another.',positionEvidence:{}};
  const travel={verseText:'but the redeemed shall walk there'};
  assert.equal(contextualWording(walk,{term:'walk',start:23,end:27},travel),
    'To travel on foot. Here it is the people who have been redeemed who travel that way.');
  assert.equal(contextualWording(walk,{term:'walk',start:23,end:27},{verseText:'after that the people walk away'}),null);
});
