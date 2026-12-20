'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {runtime}=require('../tools/audit-word-study-corpus');
const {validateVerse}=require('../tools/compile-dra-vulgate-stage.cjs');
const engine=runtime();
const witness={text:'in veritate',textSha256:'witness',sourceRef:['2JN','1','1'],tokens:[
 {i:0,start:0,end:2,surface:'in'},{i:1,start:3,end:11,surface:'veritate'}
]};
const entries=[
 {english:[0],positions:[0],disposition:'literal',definition:'Connects the elder’s love with the truth.'},
 {english:[1],positions:[],disposition:'implicit',definition:'English supplies an article where the Latin has no article.'},
 {english:[2],positions:[1],disposition:'literal',definition:'The truth shared by the writer and recipients.'}
];
test('Latin gold follows exact English and witness offsets and leaves the implicit article unlinked',()=>{
 const result=validateVerse('in the truth',witness,entries,engine);
 assert.deepEqual(result.annotations.map(x=>[x.english,x.positions]),[
  [[[0,2]],[0]],[[[3,6]],[]],[[[7,12]],[1]]
 ]);
});
test('an unreviewed occurrence or two competing claims fail closed',()=>{
 assert.throws(()=>validateVerse('in the truth',witness,entries.slice(0,2),engine),/lacks an adjudication/);
 const duplicate=entries.map((x,i)=>i===2?{...x,positions:[0]}:x);
 assert.throws(()=>validateVerse('in the truth',witness,duplicate,engine),/claim the same Latin token/);
});
test('a changed native token span fails exact witness verification',()=>{
 const bad={...witness,tokens:[witness.tokens[0],{...witness.tokens[1],surface:'vitam'}]};
 assert.throws(()=>validateVerse('in the truth',bad,entries,engine));
});
