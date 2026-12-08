'use strict';
const fs=require('fs');
const {runtime,tokens,supplied}=require('./audit-word-study-corpus');
const {provider}=require('./import-web-alignment');
const {loadBibleLibrary}=require('./audit-word-study-coverage');
const {translations}=require('./generate-translation-manifest');
const canon=require('../js/bible/canon');
async function main(){
 const engine=runtime(),original=provider(),libraries=new Map();
 function text(id,book,chapter,verse){if(!libraries.has(id)){const d=translations.find(x=>x.id===id);libraries.set(id,loadBibleLibrary(d.path.split('/').at(-1),d.variable));}return libraries.get(id)[book]?.[chapter]?.verses?.[verse-1];}
 const report={baseline:'40b804cab3983efafd4eb4e9dd65ae62dbc55ca4',primaryAndRobinson:{checked:0,bothAvailable:0,differentAssignments:[]},editionAndCorpus:{checked:0,bothAvailable:0,disjointOwnerCandidates:[]},limitations:'Raw candidate differences are evidence for human review, not proof of a linguistic error. Controller precedence remains unchanged.'};
 const tr=require('../data/word-study/alignment/kjv-tr/index.json');
 for(const [book,chapters]of Object.entries(tr))for(const [chapter,verses]of Object.entries(chapters))for(const verse of verses){
  const context={translationId:'kjv',bookId:book,chapter:+chapter,verse,verseText:text('kjv',book,chapter,verse)};
  const {records}=await original.lookupVerse(context);report.primaryAndRobinson.checked++;
  const [a,b]=await Promise.all([engine.lookupChapter(context,records),engine.lookupKjvWitness(context)]);
  if(a?.status==='available'&&b?.alignment?.status==='available'){
   report.primaryAndRobinson.bothAvailable++;
   if(JSON.stringify(a.groups)!==JSON.stringify(b.alignment.groups))report.primaryAndRobinson.differentAssignments.push({book,chapter:+chapter,verse,primary:a.groups,robinson:b.alignment.groups});
  }
 }
 const index=require('../data/word-study/alignment/editions/index.json');
 for(const [id,books]of Object.entries(index))for(const [book,chapters]of Object.entries(books))for(const [chapter,verses]of Object.entries(chapters))for(const verse of verses){
  const verseText=text(id,book,chapter,verse);if(!verseText)continue;
  const context={translationId:id,bookId:book,chapter:+chapter,verse,verseText};
  const {records}=await original.lookupVerse(context);report.editionAndCorpus.checked++;
  const [a,b]=await Promise.all([engine.lookupEdition(context,records),engine.lookupCorpus(context,records)]);
  if(a?.status!=='available'||b?.status!=='available')continue;report.editionAndCorpus.bothAvailable++;
  const excluded=supplied(verseText,id);
  for(const word of tokens(verseText).filter(word=>!excluded.some(([s,e])=>s<word.end&&word.start<e))){
   const owners=result=>[...new Set(engine.matchingGroups(result,word).flatMap(group=>group.original))].sort((a,b)=>a-b);
   const left=owners(a),right=owners(b);
   if(left.length&&right.length&&!left.some(i=>right.includes(i)))report.editionAndCorpus.disjointOwnerCandidates.push({context,word,editionOwners:left,corpusOwners:right,native:records.map(({surface,language,strongsNumber,morphology})=>({surface,language,strongsNumber,morphology})),editionSource:a.source,corpusSource:b.source});
  }
 }
 fs.writeFileSync('docs/shell-111-source-precedence.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({primary:report.primaryAndRobinson.checked,bothPrimary:report.primaryAndRobinson.bothAvailable,primaryDifferences:report.primaryAndRobinson.differentAssignments.length,edition:report.editionAndCorpus.checked,bothEdition:report.editionAndCorpus.bothAvailable,disjointCandidates:report.editionAndCorpus.disjointOwnerCandidates.length}));
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
