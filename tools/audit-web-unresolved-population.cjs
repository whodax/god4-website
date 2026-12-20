'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {runtime,tokens} = require('./audit-word-study-corpus');
const {loadBibleLibrary} = require('./audit-word-study-coverage');
const {provider} = require('./import-web-alignment');
const {explain,hash} = require('./build-word-study-chapter-packages.cjs');
const {load,shell127Revision,shell128Revision} = require('./accepted-web-snapshot.cjs');
const {functionWords} = require('./web-source-grammar.cjs');
const canon = require('../js/bible/canon');
const bump=(obj,key)=>{obj[key]=(obj[key]||0)+1;};
const sort=obj=>Object.fromEntries(Object.entries(obj).sort(([a,n],[b,m])=>m-n||a.localeCompare(b)));

async function audit(candidateRoot,output,baseline=shell127Revision) {
  const expected=new Map([[shell127Revision,695041],[shell128Revision,652211]]);
  if (baseline==='working-129') {
    const compile=JSON.parse(fs.readFileSync('docs/shell-129-compilation.json'));
    assert.equal(compile.baselineRevision,shell128Revision);
    assert.equal(compile.published,true);
    expected.set(baseline,652211-compile.newlyResolved);
  }
  assert.ok(expected.has(baseline), "Unknown WEB baseline");
  const started=Date.now(), engine=baseline==='working-129'?runtime():load(baseline).engine, web=loadBibleLibrary('web.js','webLibrary');
  const candidates=JSON.parse(fs.readFileSync(path.join(candidateRoot,'summary.json')));
  const native=provider(), holdout=new Set(require('../docs/shell-81-web-review-v1.json').holdout.map(({passage:p})=>p.bookId+':'+p.chapter+':'+p.verse));
  const report={baseline,scope:'All installed WEB eligible occurrences; stages describe observed evidence gaps rather than proof that ownership is impossible.',
    corpus:{verses:0,eligible:0,resolved:0,unresolved:0},books:{},reasons:{},terms:{},language:{},wordClass:{}};
  for(const bookId of canon.order('web')) {
    const book=web[bookId],file=bookId+'.jsonl',body=fs.readFileSync(path.join(candidateRoot,file));
    assert.equal(hash(body),candidates.candidateFiles[file],file);
    const indexed=new Map(body.toString().trim().split('\n').map(line=>{const row=JSON.parse(line);return [row.chapter+':'+row.verse,row];}));
    const counts=report.books[bookId]={verses:0,eligible:0,resolved:0,unresolved:0,reasons:{}};
    for(let chapter=1;chapter<=book.chapters;chapter++)for(const [offset,verseText] of book[chapter].verses.entries()) {
      if(!verseText?.trim())continue;
      const verse=offset+1, row=indexed.get(chapter+':'+verse), frozen=holdout.has(bookId+':'+chapter+':'+verse);
      assert.ok(frozen||row,'Absent research row outside holdout');
      const context={bookId,chapter,verse,verseText,translationId:'web',alignmentTextVerified:true};
      const input=await native.lookupVerse(context), prior=await engine.resolveVerse(context,input,{legacy:true}), words=tokens(verseText);
      if(row){assert.equal(row.text,verseText);assert.equal(row.inputFingerprint,hash(input.records));}
      const proposals=new Set(row?.proposals.flatMap(p=>p.english)||[]), reasons=new Map();
      for(const item of row?.withheld||[])if(!reasons.has(item.wordOrdinal)||item.reason==='source-correspondence-conflict')reasons.set(item.wordOrdinal,item.reason);
      const wordCounts=Map.groupBy(words,w=>w.term);
      counts.verses++;
      for(const [ordinal,word] of words.entries()) {
        counts.eligible++;
        if((await explain(engine,context,prior,{...word,eligible:true})).classification!=='unresolved'){counts.resolved++;continue;}
        counts.unresolved++;
        const reason=frozen?'frozen-holdout':!input.records.some(r=>r.status==='authoritative')?'no-authoritative-installed-witness':
          reasons.get(ordinal)||(proposals.has(ordinal)?'proposed-without-qualification':
            wordCounts.get(word.term).length>1?'repeated-expression-without-positioned-agreement':
            (row?.sources.length??0)<2?'fewer-than-two-positioned-sources-in-verse':'no-positioned-agreement-for-English-occurrence');
        bump(counts.reasons,reason);bump(report.reasons,reason);bump(report.terms,word.term);
        bump(report.language,input.records[0]?.language||'unavailable');
        bump(report.wordClass,functionWords.has(word.term)?'function-word':'other-word');
      }
    }
    for(const k of Object.keys(report.corpus))report.corpus[k]+=counts[k];
    assert.equal(counts.unresolved,Object.values(counts.reasons).reduce((n,v)=>n+v,0),bookId);
    console.log({bookId,unresolved:counts.unresolved});
  }
  assert.equal(report.corpus.eligible,752223);
  assert.equal(report.corpus.unresolved,expected.get(baseline));
  for(const k of ['reasons','terms','language','wordClass'])report[k]=sort(report[k]);
  report.durationMs=Date.now()-started;
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log({corpus:report.corpus,reasons:report.reasons,wordClass:report.wordClass,topTerms:Object.entries(report.terms).slice(0,15),ms:report.durationMs});
  return report;
}

if(require.main===module)audit(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={audit};
