'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {provider}=require('./import-web-alignment'),{loadBibleLibrary}=require('./audit-word-study-coverage'),{hash}=require('./build-word-study-chapter-packages.cjs');
async function run(research,output,{perBook=false}={}) {
 const rows=JSON.parse(fs.readFileSync(path.join(research,'accepted-review.json'))),web=loadBibleLibrary('web.js','webLibrary'),native=provider();
 const fields=['passage','english','english_start','english_end','native_positions','original_words','strong_ids','morphology','language','witness','input_fingerprint','part_of_speech','new_explanation','qualification_rule','qualification_evidence','corroborating_source_evidence','proposal_id'];
 const csv=[fields.join(',')], books=new Map(), cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';let previous,result;
 for(const r of rows) {
  const key=[r.bookId,r.chapter,r.verse].join(':');if(key!==previous){result=await native.lookupVerse({translationId:'web',bookId:r.bookId,chapter:r.chapter,verse:r.verse,verseText:web[r.bookId][r.chapter].verses[r.verse-1],alignmentTextVerified:true});previous=key;}
  assert.equal(web[r.bookId][r.chapter].verses[r.verse-1].slice(...r.englishSpan),r.english);
  const records=r.nativePositions.map(p=>result.records[p]);assert.ok(records.every(x=>x.status==='authoritative'));
  const provenance=r.corroboration.map(e=>({sources:e.sources,sourceOrdinals:e.sourceOrdinals,witnessModes:e.witnessModes,
    rule:e.rule||'complete-component',anchors:e.anchors||e.anchorOffsets||null,senseId:e.senseId,
    sourcePositionEvidence:e.sourcePositionEvidence,sourceReference:e.sourceReference,
    dependentNativePosition:e.dependentNativePosition}));
  if(perBook&&!books.has(r.bookId))books.set(r.bookId,[fields.join(',')]);
  (perBook?books.get(r.bookId):csv).push([key,r.english,...r.englishSpan,r.nativePositions.join(' '),records.map(n=>n.surface).join(' | '),records.map(n=>n.strongsNumber).join(' '),records.map(n=>n.morphology).join(' | '),records.map(n=>n.language).join(' '),JSON.stringify(records.map(n=>n.source)),hash(result.records),r.definition.partOfSpeech,r.definition.definition,r.qualification.rule,JSON.stringify(r.qualification),JSON.stringify(provenance),r.proposalId].map(cell).join(','));
 }
 if(perBook) {
  fs.mkdirSync(output,{recursive:true});
  const files={};
  for(const [b,lines] of books){
   const file=b+'.csv',body=lines.join('\n')+'\n';
   fs.writeFileSync(path.join(output,file),body);files[file]={rows:lines.length-1,bytes:Buffer.byteLength(body),sha256:hash(body)};
  }
  assert.equal(Object.values(files).reduce((n,f)=>n+f.rows,0),rows.length);
  const index={rows:rows.length,files};
  fs.writeFileSync(path.join(output,'index.json'),JSON.stringify(index,null,2)+'\n');
  console.log({rows:rows.length,files:books.size});
 } else {
  fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,csv.join('\n')+'\n');console.log({rows:rows.length,bytes:fs.statSync(output).size,sha256:hash(fs.readFileSync(output))});
 }
}
if(require.main===module)run(...process.argv.slice(2,4),{perBook:process.argv.includes('--per-book')}).catch(e=>{console.error(e);process.exitCode=1});module.exports={run};
