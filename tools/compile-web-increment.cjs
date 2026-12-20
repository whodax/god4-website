'use strict';
// Append qualified evidence to a frozen accepted corpus. Staging is the default.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tokens}=require('./audit-word-study-corpus'),{provider}=require('./import-web-alignment');
const {loadBibleLibrary}=require('./audit-word-study-coverage');
const {hash,explain}=require('./build-word-study-chapter-packages.cjs');
const snapshot=require('./accepted-web-snapshot.cjs');
const {safeOutput}=require('./generate-web-candidates.cjs');
const preservedBooks=new Set(['ruth','philemon','obadiah','2-john']);
const prefix=snapshot.prefix;
async function compile(input,{publish=false,shell=127,output='.shell-111/shell'+shell+'/approved-stage'}={}) {
 assert.ok([127,128,129].includes(shell));
 const started=Date.now(),accepted=snapshot.load(shell===129?snapshot.shell128Revision:shell===128?snapshot.shell127Revision:snapshot.revision),summary=JSON.parse(fs.readFileSync(path.join(input,'summary.json')));
 assert.equal(summary.baselineRevision,accepted.revision);
 assert.ok(!summary.controlsOnly,'Control samples cannot be published');
 const web=loadBibleLibrary('web.js','webLibrary'),native=provider(),outputs=new Map(),review=[];
 const index=JSON.parse(accepted.bodies.get(prefix+'index.json'));
 const milestone='Shell '+shell;
 const source={...index.source,revision:shell===129?milestone+' / bracketed positional evidence contract 1':shell===128?milestone+' / passage corpus evidence contract 1':
   'Shell 127 / candidate contract 2; qualified source features and positioned semantic evidence'};
 const report={milestone,baselineRevision:accepted.revision,published:publish,newlyResolved:0,literal:0,implicit:0,interpretive:0,books:{},preservedAcceptedFiles:accepted.bodies.size,independentHumanApprovals:0};
 const files=['tools/compile-web-increment.cjs','tools/web-source-grammar.cjs',...(shell>=128?[
   'tools/qualify-web-passage-increment.cjs','tools/web-passage-grammar.cjs','tools/web-passage-proposals.cjs',
   'tools/build-passage-knowledge.cjs','tools/web-positional-source-adapters.cjs',
   ...(shell===129?['tools/web-repeated-positions.cjs','tools/generate-web-candidates.cjs']:[]),
   'tools/web-context-senses.cjs','tools/web-step-corroboration.cjs','tools/augment-web-step-greek.cjs'
 ]:['tools/enrich-web-candidates.cjs'])];
 const authoringSha256=hash(files.map(f=>[f,hash(fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'))]));
 for(const bookId of Object.keys(summary.books)) {
  const file=bookId+'.jsonl',bytes=fs.readFileSync(path.join(input,file));assert.equal(hash(bytes),summary.candidateFiles[file]);
  const counts=report.books[bookId]={newlyResolved:0,chapters:0,verses:0,literal:0,implicit:0,interpretive:0};
  const touched=new Set();
  for(const line of bytes.toString().trim().split('\n')) {
   const row=JSON.parse(line);if(!row.qualified.length)continue;
   assert.ok(!preservedBooks.has(bookId),'Accepted complete book cannot be rewritten');
   const {chapter,verse,text}=row,words=tokens(text),context={translationId:'web',bookId,chapter,verse,verseText:text,alignmentTextVerified:true};
   assert.equal(web[bookId][chapter].verses[verse-1],text);
   const inputNative=await native.lookupVerse(context);assert.equal(hash(inputNative.records),row.inputFingerprint);
   const prior=await accepted.engine.resolveVerse(context,inputNative,{legacy:true});
   assert.equal(hash(prior.records),hash(inputNative.records),'Expanded witnesses require separate explicit review');
   const chapterFile=prefix+bookId+'/'+chapter+'.json';
   let data=outputs.get(chapterFile);
   if(!data) {
    data=accepted.bodies.has(chapterFile)?JSON.parse(accepted.bodies.get(chapterFile)):{schema:'god4.web-reviewed',version:1,edition:'web',bookId,chapter,source,reviewCompleteness:'partial-supported-batch',verses:{}};
    data.incrementalSources=[...(data.incrementalSources||[]),source];data.authoringSha256=authoringSha256;data.sourcePinSha256=hash({candidateSummary:summary.sourceCandidateSummarySha256,qualified:summary.candidateFiles[file],sourcePins:summary.sourcePins});
    outputs.set(chapterFile,data);
   }
   const groups=(prior.alignment?.groups||[]).map(g=>[g.english.map(s=>[s.start,s.end]),g.original]);
   const meanings=[],implicit=[],seen=new Set();
   for(const w of words) {
    const x=await explain(accepted.engine,context,prior,{...w,eligible:true});
    if(x.definition&&x.original.length)meanings.push([w.start,w.end,x.original,x.definition.partOfSpeech,x.definition.definition,x.channel==='contextualGrammar',x.definition.source]);
    if(x.implicitType)implicit.push([w.start,w.end,x.implicitType,x.definition?.definition]);
   }
   for(const a of row.qualified) {
    const w=words[a.wordOrdinal];assert.ok(w&&!seen.has(a.wordOrdinal));seen.add(a.wordOrdinal);
    assert.equal((await explain(accepted.engine,context,prior,{...w,eligible:true})).classification,'unresolved');
    assert.equal(a.kind,'literal','This bulk milestone does not authorize inferred implicit dispositions');
    assert.ok(a.native.length&&a.native.every(p=>inputNative.records[p]?.status==='authoritative'&&!inputNative.records[p].sameVerseAlternate&&!inputNative.records[p].adjacentReference));
    assert.ok(a.sourceEvidence.some(e=>e.sources.length===2&&new Set(e.sources).size===2));
    const id=hash({baselineRevision:accepted.revision,bookId,chapter,verse,text,inputFingerprint:row.inputFingerprint,wordOrdinal:a.wordOrdinal,native:a.native,kind:a.kind,definition:a.definition,evidence:a.evidence,sourceEvidence:a.sourceEvidence});assert.equal(id,a.id);
    groups.push([[[w.start,w.end]],a.native]);
    meanings.push([w.start,w.end,a.native,a.definition.partOfSpeech,a.definition.definition,a.definition.donorChannel==='contextualGrammar',a.definition.source]);
    review.push({bookId,chapter,verse,english:w.displayWord,englishSpan:[w.start,w.end],nativePositions:a.native,native:a.native.map(p=>row.native[p]),definition:a.definition,qualification:a.evidence,corroboration:a.sourceEvidence,proposalId:a.id});
    counts.newlyResolved++;counts.literal++;
   }
   data.verses[verse]={text,inputFingerprint:row.inputFingerprint,groups,meanings,implicit,adjacent:[]};
   counts.verses++;touched.add(chapter);
  }
  counts.chapters=touched.size;
  for(const k of ['newlyResolved','literal','implicit','interpretive'])report[k]+=counts[k];
 }
 const stage=safeOutput(output);fs.mkdirSync(stage,{recursive:true});
 for(const[file,data]of outputs) {
  const key=data.bookId+':'+data.chapter;index.chapters[key]={path:'/'+file,semanticSha256:hash(data),coverage:data.reviewCompleteness};
  const dest=publish?file:path.join(stage,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,JSON.stringify(data)+'\n');
 }
 index.source=source;
 const indexDest=publish?prefix+'index.json':path.join(stage,prefix,'index.json');fs.mkdirSync(path.dirname(indexDest),{recursive:true});fs.writeFileSync(indexDest,JSON.stringify(index)+'\n');
 // Every accepted verse not touched must survive byte-equivalent JSON, and the
 // four whole-book files must remain byte-for-byte identical in the repository.
 for(const[file,bytes]of accepted.bodies) {
  if(file.endsWith('index.json')||!file.endsWith('.json'))continue;
  const old=JSON.parse(bytes),next=outputs.get(file);
  if(!next) {if(publish)assert.equal(hash(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')),hash(bytes.toString().replace(/\r\n/g,'\n')));continue;}
  for(const[v,data]of Object.entries(old.verses)) {
   const target=next.verses[v];assert.equal(data.text,target.text);assert.equal(data.inputFingerprint,target.inputFingerprint);
   // Runtime preservation of accepted selected-word results is verified by the
   // independent complete-corpus reconciliation, not inferred from group order.
  }
 }
 report.changedChapterFiles=outputs.size;report.acceptedProposalSha256=hash(review);report.authoringSha256=authoringSha256;report.durationMs=Date.now()-started;
 fs.writeFileSync('.shell-111/shell'+shell+'/accepted-review.json',JSON.stringify(review)+'\n');
 fs.writeFileSync('docs/shell-'+shell+'-compilation.json',JSON.stringify(report,null,2)+'\n');
 console.log({published:publish,newlyResolved:report.newlyResolved,chapters:outputs.size,ms:report.durationMs});return report;
}
if(require.main===module)compile(process.argv[2],{publish:process.argv.includes('--publish'),
 shell:Number(process.argv.find(a=>a.startsWith('--shell='))?.slice(8)||127)}).catch(e=>{console.error(e);process.exitCode=1});
module.exports={compile};
