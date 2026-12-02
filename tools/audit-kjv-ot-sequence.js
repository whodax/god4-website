'use strict';

const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const canon=require('../js/bible/canon');
const {run,tokens}=require('./audit-word-study-corpus');
const {sourceFiles}=require('./import-word-study-extensions');
const {osisCodes}=require('./import-crosswire-kjv-alignment');
const {readSource,morphemePositions}=require('./audit-kjv-asv-ot-pilot');
const {projectedTags,lexicalBounds}=require('./audit-kjv-ot-phrase-correspondence');
const {load:loadStep,positionedStep}=require('./word-study-step');
const {load:loadBerean}=require('./word-study-berean');
const {positionedBerean}=require('./word-study-positional-growth');
const {loadSource,readAlignment,readOriginal,positionedVerse,manuscriptMatches}=require('./import-web-alignment');
const {loadPackage,validatePackageVerse}=require('./clear-bible-alignment');
const {asvSequence,positionedSequence,sequenceCandidates}=require('./word-study-kjv-ot-sequence');
const {clauseCandidates}=require('./word-study-kjv-ot-clauses');
const {syntaxCandidates}=require('./word-study-kjv-ot-syntax');
const {canonical}=require('./word-study-kjv-morphology');

const kjvOrder=canon.order('kjv');
const sections={pentateuch:kjvOrder.slice(0,5),history:kjvOrder.slice(5,17),wisdom:kjvOrder.slice(17,22),prophets:kjvOrder.slice(22,39)};
const crosswalk=new Map(kjvOrder.slice(0,39).map((id,i)=>[id,[i+1,osisCodes[i]]]));
const uhbPin=require('./web-alignment-sources.json')[1];
const ultPin=require('./web-alignment-v92-source.json');
const clearPin=require('./clear-bible-shell80-sources.json');

function positionedUlt(aligned,original,records){
  if(!aligned||original.length!==records.length||!original.every((row,i)=>manuscriptMatches(row,records[i],records[i].language)))return null;
  const parsed=readAlignment(aligned);
  if(parsed.reason)return null;
  const result=positionedVerse(parsed.english,parsed,original);
  return {text:parsed.english,groups:result.alignments};
}

function collectGlossPairs(out,context,records,alignment,tags,donors,candidates){
  const covered=new Set(candidates.flatMap(group=>group.spans.map(span=>span[0])));
  for(const tag of tags){
    if(tag.ids.length!==1)continue;
    const owners=records.filter(r=>r.strongsNumber===tag.ids[0]);
    if(owners.length!==1)continue;
    const record=owners[0];
    const words=tag.words.map(w=>w.term);
    const [first,last]=lexicalBounds(words);
    const scope=tag.words.slice(first,last);
    if(!scope.length||scope.length>4||scope.some(w=>covered.has(w.start)||
      alignment?.groups.some(g=>g.english.some(s=>s.start<=w.start&&w.end<=s.end))))continue;
    const left=canonical(words.slice(first,last).join(' '),record);
    if(!left||!/[a-z]{3,}/.test(left))continue;
    const families=new Map();
    for(const donor of donors){
      if(donor.id==='asv')continue;
      for(const group of donor.groups){
        if(group.positions.length!==1||group.positions[0]!==record.tokenIndex)continue;
        const donorWords=group.indices.map(i=>donor.terms[i]);
        const [a,b]=lexicalBounds(donorWords);
        const right=canonical(donorWords.slice(a,b).join(' '),record);
        if(!right||right===left||!/[a-z]{3,}/.test(right)||b-a>4)continue;
        if(!families.has(right))families.set(right,new Set());
        families.get(right).add(donor.id==='clear'?'berean':donor.id);
      }
    }
    for(const [right,sources] of families){
      const k=[record.strongsNumber,left,right].join('|');
      const group=out[k]??={total:0,multi:0,examples:[]};
      group.total++;
      if(sources.size>=2)group.multi++;
      if(group.examples.length<8)group.examples.push([context.bookId,context.chapter,context.verse,record.morphology,context.verseText]);
    }
  }
}

async function audit({stepPath,bereanPath,asvPath,osis,scrivener,notice,clearPath,ultPath,uhbPath,section='all',reviewCatalog,pairFile,directAgreement=false,clauses=false,edges=false,syntaxPath,constituents=false,finite=false,retokenized=false}){
  const selected=section==='all'?kjvOrder.slice(0,39):sections[section];
  if(!selected) throw Error('Unknown OT section '+section);
  const crosswire=sourceFiles(osis,scrivener,notice).rows;
  const step=loadStep(stepPath),berean=loadBerean(bereanPath);
  const ult=loadSource(ultPath,ultPin),uhb=loadSource(uhbPath,uhbPin);
  const clear=loadPackage(clearPath,'WLCM',clearPin.sha256);
  const names=fs.readdirSync(asvPath).filter(name=>/^\d\d-[A-Z0-9]{3}\.usx$/.test(name));
  const sourceByBook=new Map(canon.sourceBooks('kjv').map(([code,id])=>[id,names.find(name=>name.endsWith('-'+code+'.usx'))]));
  const candidates=[],conflicts=[],books={},pairs={},notes=[];
  const disputes=clauses||syntaxPath?require('../docs/shell-101-kjv-comparison-disputes.json').conflicts:[];
  const withheld=syntaxPath?require('../docs/shell-102-kjv-circular-anchor-withheld.json').occurrences:[];
  const protectedRows=Map.groupBy([...disputes,...withheld],row=>[row.bookId,row.chapter,row.verse].join(':'));
  const syntaxManifest=syntaxPath?JSON.parse(fs.readFileSync(path.join(syntaxPath,'manifest.json'),'utf8')):null;
  if(syntaxManifest)assert.deepEqual(syntaxManifest,require('../docs/shell-103-kjv-syntax-sources.json'),'Unexpected MACULA source manifest');
  let current;
  let syntaxRows;
  await run({reviewCatalog,kjvBooks:new Set(selected),inspectKjvVerse(context,records,alignment,eligible){
    const {bookId,chapter,verse,verseText}=context;
    const summary=books[bookId]??={groups:0,words:0,comparisons:{accepted:0,conflicting:0},sourceVerses:{}};
    if(current?.book!==bookId){
      const filename=sourceByBook.get(bookId);
      if(!filename)throw Error('Missing pinned ASV book '+bookId);
      current=readSource(path.join(asvPath,filename));
      if(syntaxManifest){
        const bytes=fs.readFileSync(path.join(syntaxPath,current.code+'.json'));
        if(createHash('sha256').update(bytes).digest('hex')!==syntaxManifest.books[current.code]?.sha256)
          throw Error('MACULA book checksum did not match '+current.code);
        syntaxRows=JSON.parse(bytes);
      }
    }
    if(!records.length)return;
    const [book,osisName]=crosswalk.get(bookId),ref=chapter+':'+verse;
    const osisReference=[osisName,chapter,verse].join('.');
    const raw=crosswire.get(osisReference);
    const starts=new Set(eligible.map(w=>w.start));
    const reader=tokens(verseText).map(word=>({...word,blocked:!starts.has(word.start)}));
    const tags=projectedTags(raw,verseText,reader);
    if(!tags.length&&!directAgreement&&!clauses&&!syntaxPath)return;
    const bsb=berean.get(bookId)?.get(ref);
    const body=uhb.get(current.code)?.get(ref),native=body?readOriginal(body):[];
    const address=[String(book).padStart(2,'0'),String(chapter).padStart(3,'0'),String(verse).padStart(3,'0')].join('');
    const manual=native.length?validatePackageVerse(clear,address,native,records):null;
    const rows=current.verses.get(ref),positions=rows&&morphemePositions(rows,records);
    const donors=[
      positionedSequence('step',positionedStep(step.get(current.code)?.get(ref)||[],records,()=>{},true,true)),
      positionedSequence('berean',bsb&&positionedBerean(bsb,records)),
      positionedSequence('clear',manual),
      positionedSequence('ult',positionedUlt(ult.get(current.code)?.get(ref),native,records)),
      positions&&asvSequence(rows,positions,clauses||constituents?current.targetExtent.get(ref):undefined)
    ].filter(Boolean);
    for(const donor of donors)summary.sourceVerses[donor.id]=(summary.sourceVerses[donor.id]||0)+1;
    const nativeSources={};
    if(positions)for(const i of positions)nativeSources[i]=['asv'];
    for(const group of donors.find(donor=>donor.id==='step')?.groups||[]){
      const i=group.positions[0];
      (nativeSources[i]??=[]).push('step');
    }
    const coordinate=[bookId,chapter,verse].join(':');
    const result=syntaxPath?syntaxCandidates(reader,records,tags,donors,alignment,verseText,syntaxRows[ref],protectedRows.get(coordinate),{constituents,finite,retokenized}):
      clauses?clauseCandidates(reader,records,tags,donors,alignment,nativeSources,verseText,
      protectedRows.get(coordinate),new Set(alignment?.reviewNotes?.map(note=>note[0])),edges):
      sequenceCandidates(reader,records,tags,donors,alignment,nativeSources,verseText,directAgreement);
    if(!result)return;
    if(syntaxPath)summary.sourceVerses.macula=(summary.sourceVerses.macula||0)+1;
    const pack=row=>({bookId,chapter,verse,...row,
      english:row.spans.map(([start,end])=>verseText.slice(start,end)).join(' '),
      witness:row.positions.map(i=>[records[i].surface,records[i].strongsNumber,records[i].morphology,records[i].language])});
    if(pairFile)collectGlossPairs(pairs,context,records,alignment,tags,donors,result.candidates);
    candidates.push(...result.candidates.map(pack));
    if(clauses||syntaxPath){
      notes.push(...result.notes.map(note=>({bookId,chapter,verse,...note})));
      summary.implicit=(summary.implicit||0)+result.notes.length;
      summary.withheld=(summary.withheld||0)+result.withheld;
    }else{
      conflicts.push(...result.conflicts.map(pack));
      for(const count of ['accepted','conflicting'])summary.comparisons[count]+=result.comparisons[count];
    }
    summary.groups+=result.candidates.length;
    summary.words+=result.candidates.reduce((n,row)=>n+row.spans.length,0);
  }});
  if(pairFile)fs.writeFileSync(pairFile,JSON.stringify(pairs)+'\n');
  if(syntaxPath)return {strategy:'syntax',section,books,candidates,notes,protectedCases:disputes.length,
    protectedCircularWords:withheld.reduce((sum,row)=>sum+row.spans.length,0),syntaxRevision:syntaxManifest.revision};
  return clauses?{strategy:'clause',section,books,candidates,notes,protectedCases:disputes.length}:{section,books,candidates,conflicts};
}

if(require.main===module){
  const directAgreement=process.argv.includes('--direct-agreement');
  const clauses=process.argv.includes('--clauses');
  const edges=process.argv.includes('--clause-edges');
  const syntax=process.argv.includes('--syntax');
  const constituents=process.argv.includes('--syntax-constituents');
  const finite=process.argv.includes('--syntax-finite');
  const retokenized=process.argv.includes('--syntax-retokenized');
  if(clauses&&directAgreement||edges&&!clauses||syntax&&(clauses||directAgreement)||(constituents||finite||retokenized)&&!syntax)throw Error('Select a compatible evidence method');
  const [stepPath,bereanPath,asvPath,osis,scrivener,notice,clearPath,ultPath,uhbPath,output,section,reviewCatalog,optional]=process.argv.slice(2).filter(value=>!value.startsWith('--'));
  if(syntax&&!optional)throw Error('Expected a separate pinned MACULA syntax snapshot');
  if(!output)throw Error('Expected STEP, Berean, ASV, CrossWire, Scrivener, notice, Clear.Bible, ULT, UHB and output paths');
  audit({stepPath,bereanPath,asvPath,osis,scrivener,notice,clearPath,ultPath,uhbPath,section,reviewCatalog,
    pairFile:syntax?null:optional,syntaxPath:syntax?optional:null,directAgreement,clauses,edges,constituents,finite,retokenized}).then(report=>{
    fs.writeFileSync(output,JSON.stringify(report)+'\n');
    console.log(JSON.stringify({section:report.section,books:Object.keys(report.books).length,
      groups:report.candidates.length,words:report.candidates.reduce((n,row)=>n+row.spans.length,0),
      ...(clauses||syntax?{implicit:report.notes.length,protectedCases:report.protectedCases}:{conflicts:report.conflicts.length})}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports={audit};
