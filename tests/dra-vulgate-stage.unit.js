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

test('2 Corinthians splits a single Latin verse without inventing a witness address',()=>{
 const {mapWitnessRows}=require('../tools/compile-dra-vulgate-stage.cjs');
 const tokens=Array.from({length:28},(_,i)=>({i,start:i*3,end:i*3+2,surface:String(i).padStart(2,'0')}));
 const row={bookId:'2-corinthians',chapter:1,verse:23,sourceRef:['2CO','1','23'],matchingReaderAddress:true,tokens,text:tokens.map(t=>t.surface).join(' ')};
 const split=mapWitnessRows([row]);
 assert.deepEqual(split.map(r=>r.verse),[23,24]);
 assert.deepEqual(split.map(r=>r.witnessParts),[[[row.sourceRef,0,15]],[[row.sourceRef,15,13]]]);
 assert.equal(split.map(r=>r.text).join(' '),row.text);
 assert.equal(split[1].tokens[0].start,0);
 assert.throws(()=>mapWitnessRows([{...row,tokens:tokens.slice(1)}]),/2-corinthians:1:24/);
 assert.throws(()=>mapWitnessRows([row,{...row,verse:24}]),/2-corinthians:1:24/);
});

for(const [bookId,code,chapter,verse,lines,cut,first] of [
 ['mark','MRK',6,27,["sed misso spiculatore præcepit afferri caput ejus in disco Et decollavit eum in carcere","et attulit caput ejus in disco et dedit illud puellæ et puella dedit matri suæ"],9,'Et'],
 ['revelation','REV',9,10,["et habebant caudas similes scorpionum et aculei erant in caudis earum et potestas earum nocere hominibus mensibus quinque","et habebant super se regem angelum abyssi cui nomen hebraice Abaddon græce autem Apollyon latine habens nomen Exterminans"],22,'regem']
]){
 test(bookId+' preserves every Latin token across the shifted verse boundary',()=>{
  const {mapWitnessRows}=require('../tools/compile-dra-vulgate-stage.cjs');
  const rows=lines.map((text,n)=>({
   bookId,chapter,verse:verse+n,sourceRef:[code,String(chapter),String(verse+n)],matchingReaderAddress:true,text,
   tokens:Array.from(text.matchAll(/\S+/g),(m,i)=>({i,surface:m[0],start:m.index,end:m.index+m[0].length}))
  }));
  const result=mapWitnessRows(rows);
  const refs=rows.flatMap(row=>row.tokens.map(t=>[row.sourceRef,t.i]));
  assert.equal(result[1].tokens[0].surface,first);
  for(const [i,row] of result.entries()){
   assert.deepEqual(row.witnessParts.flatMap(([ref,start,count])=>Array.from({length:count},(_,j)=>[ref,start+j])),i?refs.slice(cut):refs.slice(0,cut));
   row.tokens.forEach((t,j)=>{
    assert.equal(t.i,j);
    assert.equal(row.text.slice(t.start,t.end),t.surface);
   });
  }
  assert.equal(result.map(r=>r.text).join(' '),lines.join(' '));
 });
}
