'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{run,runtime,tokens}=require('./audit-word-study-corpus'),{hash,explain,profile}=require('./build-word-study-chapter-packages.cjs');
(async()=>{
 const started=Date.now(),index=JSON.parse(fs.readFileSync('data/word-study/chapter-packages/v1/index.json')),engine=runtime(null,null,path.resolve('data/word-study/alignment/kjv-context')),selection=new Set(profile.selection.map(s=>[s.edition,s.bookId,s.chapter].join(':'))),loaded=new Map(),stats={verses:0,words:0,eligible:0,literal:0,implicitOrInterpretive:0,unresolved:0,supplied:0},examples=[];
 const report=await run({chapterSelection:selection,contextCatalog:path.resolve('data/word-study/alignment/kjv-context'),async inspectVerse(context,records,alignment,eligible,before,primary){
  const key=[context.translationId,context.bookId,context.chapter].join(':'),entry=index.packages[key];assert.ok(entry,key);
  if(!loaded.has(key)){const body=fs.readFileSync(entry.path.slice(1));assert.equal(hash(body),entry.sha256);assert.equal(body.length,entry.bytes);loaded.set(key,JSON.parse(body));}
  const data=loaded.get(key),browser=await engine.resolveVerse({...context,alignmentTextVerified:true},primary,{legacy:true}),packaged=await engine.verifyChapterPackage(data,context,primary.records,index);
  assert.ok(packaged,key+':'+context.verse);assert.equal(hash({records,alignment}),hash({records:browser.records,alignment:browser.alignment}),'Browser/audit '+key+':'+context.verse);
  assert.equal(hash({records,alignment}),hash({records:packaged.records,alignment:packaged.alignment}),'Package/audit '+key+':'+context.verse);
  const row=data.verses[context.verse];assert.equal(row.text,context.verseText);
  for(const word of tokens(row.text)){
   const isEligible=eligible.some(e=>e.start===word.start&&e.end===word.end),expected=await explain(engine,{...context,alignmentTextVerified:true},browser,{...word,eligible:isEligible}),actual=packaged.packageExplanations[word.start+':'+word.end];
   if(expected.definition||expected.implicitType)assert.equal(hash(actual),hash(expected),'Meaning '+key+':'+context.verse+' '+word.displayWord);
   else assert.equal(actual,undefined,'Unexpected explicit meaning');
   stats.words++;if(!isEligible){stats.supplied++;continue;}stats.eligible++;
   if(expected.classification==='literal'){stats.literal++;if(examples.filter(x=>x.key===key).length<2)examples.push({key,verse:context.verse,word:word.displayWord,start:word.start,end:word.end,original:expected.original,definition:expected.definition});}
   else if(expected.classification==='unresolved')stats.unresolved++;else stats.implicitOrInterpretive++;
  }
  stats.verses++;
 }});
 assert.equal(loaded.size,12);
 const frozen='docs/shell-81-web-review-v1.json',frozenData=JSON.parse(fs.readFileSync(frozen)),accepted=fs.readFileSync(frozen);
 const result={acceptedRuntime:profile.acceptedRuntime,contract:1,packages:loaded.size,stats,browserAuditPackageDifferences:0,meaningDifferences:0,examples,durationMs:Date.now()-started,newlyResolvedOccurrences:0,coverageExpanded:false,frozenHoldout:{path:frozen,sha256:hash(accepted),cases:frozenData.holdout.length,independentlyAdjudicated:frozenData.holdout.filter(r=>r.adjudication).length,errorRate:null,qualification:'Frozen 33-case set retained unchanged and withheld from the package compiler. No signed reference labels exist; linguistic candidate accuracy is not measurable.'},metrics:report.editions};
 fs.writeFileSync('docs/shell-123-package-parity.json',JSON.stringify(result,null,2)+'\n');console.log({packages:loaded.size,...stats,ms:result.durationMs});
})().catch(e=>{console.error(e);process.exitCode=1});
