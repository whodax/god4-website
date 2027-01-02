'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const {loadBibleLibrary}=require('./audit-word-study-coverage');
const {runtime,tokens,supplied}=require('./audit-word-study-corpus');
const {provider}=require('./import-web-alignment');
const {explain,hash}=require('./build-word-study-chapter-packages.cjs');
const canon=require('../js/bible/canon');

const empty=()=>({chapters:0,verses:0,eligible:0,suppliedExcluded:0,literal:0,latinLiteral:0,implicit:0,
  interpretive:0,unspecifiedImplicitOrInterpretive:0,unresolved:0,linkedWithContext:0,
  grammar:0,completeVerses:0,witnessAvailableVerses:0,witnessAvailableEligible:0,absentWitnessEligible:0});
const range=(book,ch,v)=>book==='esther'&&(ch>10||ch===10&&v>=4)?'esther-additions':
  book==='daniel'&&(ch>=13||ch===3&&v>=24&&v<=90)?'daniel-additions':null;
const sections=['tobit','judith','wisdom','sirach','baruch','1-maccabees','2-maccabees','esther-additions','daniel-additions'];

async function audit({catholic=true}={}){
 const started=performance.now(),bible=loadBibleLibrary('dra.js','draLibrary'),engine=runtime(),native=provider();
 const report={edition:'dra',textSha256:hash(fs.readFileSync('js/bible/dra.js','utf8').replace(/\r\n/g,'\n')),
  resolverSha256:hash(fs.readFileSync('js/word-study/alignment.js','utf8').replace(/\r\n/g,'\n')),
  total:empty(),books:{},specialSections:Object.fromEntries(sections.map(k=>[k,empty()])),
  acceptedSelections:[],witnessLanguages:{},completeBooks:[]};
 const order=canon.order('dra');assert.equal(order.length,73);assert.equal(Object.keys(bible).length,73);
 const index=JSON.parse(fs.readFileSync('data/word-study/chapter-packages/v2/dra/index.json'));
 const packages=new Map();
 for(const entry of Object.values(index.packages)){
   const body=fs.readFileSync(entry.path.slice(1));assert.equal(hash(body),entry.sha256);
   const data=JSON.parse(body);packages.set(data.payload.bookId+':'+data.payload.chapter,data);
 }
 let packagedVerses=0;
 for(const bookId of order){
  const book=bible[bookId],metrics=report.books[bookId]=empty();
  for(let chapter=1;chapter<=book.chapters;chapter++){
   const specialChapter=sections.includes(bookId)?bookId:
     bookId==='esther'&&chapter>=10?'esther-additions':bookId==='daniel'&&(chapter===3||chapter>=13)?'daniel-additions':null;
   metrics.chapters++;if(specialChapter)report.specialSections[specialChapter].chapters++;
   for(const [offset,verseText] of book[chapter].verses.entries()){
    assert.ok(verseText?.trim());const verse=offset+1;
    const c={translationId:'dra',bookId,chapter,verse,verseText,alignmentTextVerified:true};
    const marks=supplied(verseText,'dra'),words=tokens(verseText);
    const special=sections.includes(bookId)?bookId:range(bookId,chapter,verse);
    const counts=special?[metrics,report.specialSections[special]]:[metrics];
    const input=await native.lookupVerse(c),resolved=await engine.resolveVerse(c,input,{legacy:true,catholic});
    const witness=resolved.records.some(r=>r.status==='authoritative');
    const data=packages.get(bookId+':'+chapter);
    let decoded=null;
    if(data){
     const inflated=engine.decodeCompactPackage(data,input.records,verse);
     assert.ok(inflated,bookId+':'+chapter+':'+verse);
     decoded=await engine.verifyChapterPackage(inflated,c,input.records,index);
     const control=await engine.resolveVerse(c,input,{legacy:true,catholic:false});
     assert.ok(decoded);assert.equal(hash(decoded.records),hash(control.records));assert.equal(hash(decoded.alignment),hash(control.alignment));packagedVerses++;
    }
    if(witness)for(const language of new Set(resolved.records.map(r=>r.language))){
      report.witnessLanguages[language]=(report.witnessLanguages[language]||0)+1;
    }
    let verseUnresolved=0;
    for(const stat of counts){stat.verses++;if(witness)stat.witnessAvailableVerses++;}
    for(const word of words){
     const eligible=!marks.some(([a,b])=>a<word.end&&b>word.start);
     if(!eligible){for(const stat of counts)stat.suppliedExcluded++;continue;}
     for(const stat of counts){stat.eligible++;stat[witness?'witnessAvailableEligible':'absentWitnessEligible']++;}
     const result=await explain(engine,c,resolved,{...word,eligible:true});
     if(decoded&&result.channel!=='catholicTranslationWitness'){const packed=decoded.packageExplanations[word.start+':'+word.end];
      if(result.definition||result.implicitType)assert.equal(hash(result),hash(packed));else assert.equal(packed,undefined);}
     const id=result.classification==='implicit-or-interpretive'?'unspecifiedImplicitOrInterpretive':result.classification;
     assert.ok(Object.hasOwn(metrics,id));for(const stat of counts){
      stat[id]++;if(id==='literal'&&result.channel==='catholicTranslationWitness')stat.latinLiteral++;
      if(result.original.length&&result.definition)stat.linkedWithContext++;
      if(/grammar/i.test(result.channel??''))stat.grammar++;
     }
     if(id==='unresolved')verseUnresolved++;
     else report.acceptedSelections.push({bookId,chapter,verse,span:[word.start,word.end],word:word.displayWord,result,
       witnessSha256:hash(resolved.records)});
    }
    if(!verseUnresolved)for(const stat of counts)stat.completeVerses++;
   }
  }
  assert.equal(metrics.eligible,metrics.literal+metrics.implicit+metrics.interpretive+metrics.unspecifiedImplicitOrInterpretive+metrics.unresolved);
  if(!metrics.unresolved)report.completeBooks.push(bookId);
  for(const key of Object.keys(metrics))report.total[key]+=metrics[key];
 }
 assert.equal(report.total.chapters,1334);assert.equal(report.total.verses,35811);
 report.packagedControls={chapters:packages.size,verses:packagedVerses,verifiedParity:true};
 report.rankedUnfinished=order.filter(k=>report.books[k].unresolved).sort((a,b)=>report.books[a].unresolved-report.books[b].unresolved);
 report.qualification='Installed Reader selection rules. No independently qualified human approval. Provider witness availability does not establish correspondence.';
 report.elapsedMs=Math.round(performance.now()-started);
 return report;
}
if(require.main===module)audit({catholic:!process.argv.includes('--legacy-only')}).then(report=>{
 assert.ok(process.argv[2],'Provide an output filename');
 // Pretty printing the full selection inventory exceeds V8's string limit
 // at 71 books. Keep the same JSON schema readable by existing consumers.
 fs.writeFileSync(process.argv[2],JSON.stringify(report)+'\n');
 console.log({total:report.total,completeBooks:report.completeBooks,packagedControls:report.packagedControls,
  acceptedSelections:report.acceptedSelections.length,elapsedMs:report.elapsedMs});
}).catch(error=>{console.error(error);process.exitCode=1;});
module.exports={audit,range};
