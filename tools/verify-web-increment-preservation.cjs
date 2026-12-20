'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {runtime,tokens}=require('./audit-word-study-corpus'),{loadBibleLibrary}=require('./audit-word-study-coverage'),{provider}=require('./import-web-alignment');
const {explain,hash}=require('./build-word-study-chapter-packages.cjs');
(async()=>{
 const shell=Number(process.argv[2]||127),snapshot=require('./accepted-web-snapshot.cjs');
 assert.ok([127,128,129].includes(shell));
 const started=Date.now(),accepted=snapshot.load(shell===129?snapshot.shell128Revision:shell===128?snapshot.shell127Revision:snapshot.revision),current=runtime(),native=provider(),web=loadBibleLibrary('web.js','webLibrary');
 const report={baselineRevision:accepted.revision,books:0,verses:0,acceptedResolvedOccurrences:0,newlyResolved:0,literal:0,implicit:0,interpretive:0,unresolved:0,differences:[],acceptedWholeBookFilesUnchanged:0};
 for(const bookId of Object.keys(web)) {
  report.books++;
  for(let chapter=1;chapter<=web[bookId].chapters;chapter++)for(const[off,text]of web[bookId][chapter].verses.entries()) {
   if(!text?.trim())continue;const c={translationId:'web',bookId,chapter,verse:off+1,verseText:text,alignmentTextVerified:true},input=await native.lookupVerse(c),a=await accepted.engine.resolveVerse(c,input,{legacy:true}),b=await current.resolveVerse(c,input,{legacy:true});report.verses++;
   for(const word of tokens(text)) {
    const x=await explain(accepted.engine,c,a,{...word,eligible:true}),y=await explain(current,c,b,{...word,eligible:true});
    if(x.classification!=='unresolved') {report.acceptedResolvedOccurrences++;if(hash(x)!==hash(y))report.differences.push([bookId,chapter,off+1,word.start]);}
    else if(y.classification!=='unresolved')report.newlyResolved++;
    report[y.classification]++;
   }
  }
 }
 for(const[file,bytes]of accepted.bodies)if(/web-reviewed\/(?:ruth|philemon|obadiah|2-john)\//.test(file)) {assert.equal(hash(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')),hash(bytes.toString().replace(/\r\n/g,'\n')));report.acceptedWholeBookFilesUnchanged++;}
 assert.equal(report.books,66);assert.deepEqual(report.differences,[],'Accepted WEB selected-word result changed');
 assert.equal(report.newlyResolved,JSON.parse(fs.readFileSync('docs/shell-'+shell+'-compilation.json')).newlyResolved);
 report.durationMs=Date.now()-started;fs.writeFileSync('docs/shell-'+shell+'-web-preservation.json',JSON.stringify(report,null,2)+'\n');console.log(report);
})().catch(e=>{console.error(e);process.exitCode=1});
