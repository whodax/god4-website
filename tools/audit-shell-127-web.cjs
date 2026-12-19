'use strict';
const fs=require('fs'),assert=require('assert/strict'),cp=require('child_process'),{run,runtime,tokens}=require('./audit-word-study-corpus'),{loadBibleLibrary}=require('./audit-word-study-coverage'),{hash}=require('./build-word-study-chapter-packages.cjs');
(async()=>{
 const started=Date.now(),web=loadBibleLibrary('web.js','webLibrary'),engine=runtime(),selection=new Set(),books={};
 for(const[book,chapters]of Object.entries(web))for(const c of Object.keys(chapters))if(/^[1-9]\d*$/.test(c))selection.add('web:'+book+':'+c);
 await run({chapterSelection:selection,inspectVerse(c,records,alignment,eligible){
  const book=books[c.bookId]??={chapters:new Set(),verses:0,eligible:0,literal:0,implicit:0,interpretive:0,unresolved:0,contextualDefinitions:0,grammarExplanations:0};book.chapters.add(c.chapter);book.verses++;book.eligible+=eligible.length;
  for(const word of eligible){const study={...c,alignmentTextVerified:true,displayWord:word.displayWord,englishStart:word.start,englishEnd:word.end},owners=engine.matchingGroups(alignment,word),implicit=engine.contextualImplicit(study,records,alignment);if(owners.length)book.literal++;else if(implicit)book[/interpret/i.test(implicit.partOfSpeech)?'interpretive':'implicit']++;else book.unresolved++;if(engine.contextualDefinition(study,records,alignment))book.contextualDefinitions++;if(engine.contextualGrammar(study,records,alignment))book.grammarExplanations++;}
 }});
 for(const b of Object.values(books))b.chapters=b.chapters.size;
 assert.equal(Object.keys(books).length,66);assert.equal(books.philemon.unresolved,0);assert.equal(books.philemon.eligible,445);
 assert.equal(books.ruth.unresolved,0);assert.equal(books.ruth.eligible,2436);assert.equal(books.obadiah.unresolved,0);assert.equal(books['2-john'].unresolved,0);const frozen='docs/shell-81-web-review-v1.json',actual=fs.readFileSync(frozen),accepted=cp.execFileSync('git',['show','cb55cb9911fbbabc201cfb166146ce91dda51e24:'+frozen],{maxBuffer:8e6});assert.equal(hash(actual),hash(accepted));
 const holdout=JSON.parse(actual);assert.equal(holdout.holdout.filter(x=>x.passage.bookId==='philemon').length,0);
 const totals=Object.values(books).reduce((a,b)=>{for(const[k,v]of Object.entries(b))a[k]=(a[k]||0)+v;return a;},{});
 fs.writeFileSync('docs/shell-127-web-inventory.json',JSON.stringify({edition:'web',books,totals,newlyResolvedOccurrences:JSON.parse(fs.readFileSync('docs/shell-127-compilation.json')).newlyResolved,newCompleteEngineeringBooks:[],ruthExpansion:false,qualifiedHumanApproval:false,linguisticAmbiguityCount:null,holdout:{path:frozen,sha256:hash(actual),cases:holdout.holdout.length,signedAdjudications:0,preserved:true},durationMs:Date.now()-started},null,2)+'\n');console.log({books:Object.keys(books).length,totals,philemon:books.philemon,ms:Date.now()-started});
})().catch(e=>{console.error(e);process.exitCode=1});
