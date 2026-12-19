'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {provider}=require('./import-web-alignment'),{loadBibleLibrary}=require('./audit-word-study-coverage'),{hash}=require('./build-word-study-chapter-packages.cjs');
async function run(research,output) {
 const rows=JSON.parse(fs.readFileSync(path.join(research,'accepted-review.json'))),web=loadBibleLibrary('web.js','webLibrary'),native=provider();
 const fields=['passage','english','english_start','english_end','native_positions','original_words','strong_ids','morphology','language','witness','input_fingerprint','part_of_speech','new_explanation','qualification_rule','source_pairs_and_english_ordinals','proposal_id'];
 const csv=[fields.join(',')],cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';let previous,result;
 for(const r of rows) {
  const key=[r.bookId,r.chapter,r.verse].join(':');if(key!==previous){result=await native.lookupVerse({translationId:'web',bookId:r.bookId,chapter:r.chapter,verse:r.verse,verseText:web[r.bookId][r.chapter].verses[r.verse-1],alignmentTextVerified:true});previous=key;}
  assert.equal(web[r.bookId][r.chapter].verses[r.verse-1].slice(...r.englishSpan),r.english);
  const records=r.nativePositions.map(p=>result.records[p]);assert.ok(records.every(x=>x.status==='authoritative'));
  const provenance=r.corroboration.map(e=>({sources:e.sources,sourceOrdinals:e.sourceOrdinals,witnessModes:e.witnessModes,rule:e.rule||'complete-component',anchors:e.anchors||e.anchorOffsets||null}));
  csv.push([key,r.english,...r.englishSpan,r.nativePositions.join(' '),records.map(n=>n.surface).join(' | '),records.map(n=>n.strongsNumber).join(' '),records.map(n=>n.morphology).join(' | '),records.map(n=>n.language).join(' '),JSON.stringify(records.map(n=>n.source)),hash(result.records),r.definition.partOfSpeech,r.definition.definition,r.qualification.rule,JSON.stringify(provenance),r.proposalId].map(cell).join(','));
 }
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,csv.join('\n')+'\n');console.log({rows:rows.length,bytes:fs.statSync(output).size,sha256:hash(fs.readFileSync(output))});
}
if(require.main===module)run(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1});module.exports={run};
