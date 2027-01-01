'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {runtime,tokens,supplied}=require('./audit-word-study-corpus');
const {loadBibleLibrary}=require('./audit-word-study-coverage');
const {sourceFiles,alternateRecords}=require('./import-word-study-extensions');
const {provider}=require('./import-web-alignment');
const {readTaggedVerse,osisCodes}=require('./import-crosswire-kjv-alignment');
const {ignoreTransparentMarkup}=require('./audit-kjv-residual');
const {taggedGreek}=require('./word-study-extension-evidence');
const canon=require('../js/bible/canon');
const root=path.resolve(__dirname,'../data/word-study/alignment');
const read=(folder,file)=>JSON.parse(fs.readFileSync(path.join(root,folder,file),'utf8'));
const count=(map,key)=>map[key]=(map[key]||0)+1;

async function audit(osis,scrivener,notice,onIncomplete,{cohort}={}){
  const input=sourceFiles(osis,scrivener,notice);
  const bible=loadBibleLibrary('kjv.js','kjvLibrary'), engine=runtime(), original=provider();
  const names=['kjv-tr','editions','corpus','kjv-scrivener','extensions','continuations'];
  if(fs.existsSync(path.join(root,'growth','index.json'))) names.push('growth');
  const completion=fs.existsSync(path.join(root,'kjv-completion','index.json'));
  if(completion) names.push('kjv-completion');
  const expansion=fs.existsSync(path.join(root,'kjv-expansion','index.json'));
  if(expansion) names.push('kjv-expansion');
  const advancement=fs.existsSync(path.join(root,'kjv-advancement','index.json'));
  if(advancement) names.push('kjv-advancement');
  const convergence=fs.existsSync(path.join(root,'kjv-convergence','index.json'));
  if(convergence) names.push('kjv-convergence');
  const corpusCompletion=fs.existsSync(path.join(root,'kjv-corpus-completion','index.json'));
  if(corpusCompletion) names.push('kjv-corpus-completion');
  const anchored=fs.existsSync(path.join(root,'kjv-anchored','index.json'));
  if(anchored) names.push('kjv-anchored');
  const morphological=fs.existsSync(path.join(root,'kjv-morphology','index.json'));
  if(morphological) names.push('kjv-morphology');
  const phraseEvidence=fs.existsSync(path.join(root,'kjv-phrases','index.json'));
  if(phraseEvidence) names.push('kjv-phrases');
  const residualEvidence=fs.existsSync(path.join(root,'kjv-residual','index.json'));
  if(residualEvidence) names.push('kjv-residual');
  const corpusEvidence=fs.existsSync(path.join(root,'kjv-scopes','index.json'));
  if(corpusEvidence) names.push('kjv-scopes');
  const nextCorpusEvidence=fs.existsSync(path.join(root,'kjv-scope-expansion','index.json'));
  if(nextCorpusEvidence) names.push('kjv-scope-expansion');
  const indexes=Object.fromEntries(names.map(folder=>[folder,read(folder,'index.json')]));
  const coordinateKey=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
  const report={missing:[],partial:[],full:0,reasons:{},boundaryLeads:[]};
  for(const [i,bookId] of canon.order('kjv').entries()){
    if(i<39) continue;
    for(const [label,{verses}] of Object.entries(bible[bookId])){
      if(!Array.isArray(verses)) continue;
      const chapter=Number(label);
      const file=bookId+'/'+chapter+'.json';
      const primary=fs.existsSync(path.join(root,'kjv',file))?read('kjv',file):{};
      for(const [j,verseText] of verses.entries()){
        if(!verseText?.trim()) continue;
        const verse=j+1, context={translationId:'kjv',bookId,chapter,verse,verseText};
        if(cohort&&!cohort.has(coordinateKey(context))) continue;
        const coordinate=chapter+':'+verse, ref=[osisCodes[i],chapter,verse].join('.');
        const available=folder=>{
          const index=indexes[folder];
          return (index?.kjv||index)?.[bookId]?.[chapter]?.includes(verse);
        };
        let {records}=await original.lookupVerse(context);
        let result=engine.lookup(context,records);
        if(result?.status!=='available'&&primary[verse]) result=await engine.lookupChapter(context,records);
        if(result?.status!=='available'&&available('kjv-tr')&&!records[0]?.source?.startsWith('Textus Receptus,')){
          const hit=await engine.lookupKjvWitness(context);
          if(hit){records=hit.records;result=hit.alignment;}
        }
        if(result?.status!=='available'&&available('editions')) result=await engine.lookupEdition(context,records);
        if(result?.status!=='available'&&available('corpus')) result=await engine.lookupCorpus(context,records);
        if(result?.status!=='available'&&available('kjv-scrivener')&&!records[0]?.source?.startsWith('Textus Receptus,')){
          const hit=await engine.lookupScrivenerWitness(context);
          if(hit){records=hit.records;result=hit.alignment;}
        }
        for(const [folder,method] of [['extensions','lookupExtension'],['continuations','lookupContinuation'],['growth','lookupGrowth'],['kjv-completion','lookupCompletion'],['kjv-expansion','lookupKjvExpansion'],['kjv-advancement','lookupKjvAdvancement'],['kjv-convergence','lookupKjvConvergence'],['kjv-corpus-completion','lookupKjvCorpusCompletion'],['kjv-anchored','lookupKjvAnchored'],['kjv-morphology','lookupKjvMorphology'],['kjv-phrases','lookupKjvPhrases'],['kjv-residual','lookupKjvResidual'],['kjv-scopes','lookupKjvScopes'],['kjv-scope-expansion','lookupKjvScopeExpansion']]){
          if(!available(folder)) continue;
          const hit=await engine[method](context,records,result);
          if(!hit) throw Error('Published '+folder+' missing at '+bookId+' '+coordinate);
          records=hit.records;result=hit.alignment;
        }
        const brackets=supplied(verseText,'kjv'), groups=result?.groups||[];
        const unaligned=tokens(verseText).filter(word=>
          !brackets.some(([a,b])=>a<=word.start&&b>=word.end)&&
          !groups.some(group=>group.english.some(span=>span.start<=word.start&&span.end>=word.end)));
        if(!unaligned.length){report.full++;continue;}
        const body=input.rows.get(ref), parsed=body&&readTaggedVerse(ignoreTransparentMarkup(body));
        if(onIncomplete) await onIncomplete({context,records,result,unaligned,parsed,ref,alternate:input.alternate.get(ref),
          nextAlternate:input.alternate.get([osisCodes[i],chapter,verse+1].join('.'))});
        if(!groups.length){
          const fallback=alternateRecords(input.alternate.get(ref),context);
          const tryNative=fallback||records, trial=taggedGreek(verseText,parsed,tryNative);
          const reason=trial.reason||'no compatible nonconflicting publishable group';
          const row={bookId,chapter,verse,eligible:unaligned.length,reason};
          if(expansion) row.unresolvedWords=unaligned.map(({start,end,displayWord})=>[start,end,displayWord]);
          report.missing.push(row);
          count(report.reasons,reason);
        }else{
          const row={bookId,chapter,verse,remaining:unaligned.length};
          if(completion){
            const claimed=new Set(groups.flatMap(group=>group.original));
            row.unresolvedWords=unaligned.map(({start,end,displayWord})=>[start,end,displayWord]);
            row.unownedSourcePositions=records.filter(record=>!claimed.has(record.panelTokenIndex??record.tokenIndex))
              .map(record=>[record.verse,record.tokenIndex]);
            const screening=taggedGreek(verseText,parsed,records);
            row.strictCrossWire=screening.reason||(!screening.morphologyWithheld?'position-compatible':'morphology withheld');
          }
          report.partial.push(row);
          const lastOwned=groups.reduce((n,g)=>Math.max(n,...g.english.map(span=>span.end)),0);
          const next=[osisCodes[i],chapter,verse+1].join('.'), nextBody=input.rows.get(next);
          if(!nextBody||unaligned.some(word=>word.start<lastOwned)) continue;
          const nextTags=readTaggedVerse(ignoreTransparentMarkup(nextBody));
          const firstVisible=nextTags.tags?.filter(tag=>tag.start<tag.end).flatMap(tag=>tag.indexes);
          if(!firstVisible?.length||Math.min(...firstVisible)<=1) continue;
          report.boundaryLeads.push({bookId,chapter,verse,uncoveredTail:unaligned.map(word=>word.displayWord),
            nextVerse:verse+1,unclaimedLeadingPositions:Math.min(...firstVisible)-1,status:'requires positional and clause evidence'});
        }
      }
    }
  }
  if(completion&&!cohort){
    const accepted=nextCorpusEvidence?require('../docs/shell-97-kjv-pending.json'):corpusEvidence?require('../docs/shell-96-kjv-pending.json'):residualEvidence?require('../docs/shell-95-kjv-pending.json'):phraseEvidence?require('../docs/shell-94-kjv-pending.json'):morphological?require('../docs/shell-93-kjv-pending.json'):anchored?require('../docs/shell-92-kjv-pending.json'):corpusCompletion?require('../docs/shell-91-kjv-pending.json'):convergence?require('../docs/shell-90-kjv-pending.json'):advancement?require('../docs/shell-89-kjv-pending.json'):expansion?require('../docs/shell-88-kjv-pending.json'):require('../docs/shell-87-kjv-pending.json');
    const key=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
    const partial=new Set(report.partial.map(key)),missing=new Set(report.missing.map(key));
    report.baselineCohort={};
    if(expansion){
      report.incompleteByBook={};
      for(const kind of ['partial','missing']){
        for(const row of report[kind]){
          const book=report.incompleteByBook[row.bookId]||={partial:0,missing:0,remainingWords:0};
          book[kind]++;
          book.remainingWords+=row.remaining??row.eligible;
        }
      }
    }
    for(const kind of ['partial','missing']){
      const counts={full:0,partial:0,missing:0};
      for(const row of accepted[kind]){
        const id=key(row);
        counts[missing.has(id)?'missing':partial.has(id)?'partial':'full']++;
      }
      report.baselineCohort[kind]=counts;
    }
  }
  return report;
}
if(require.main===module){
  const [osis,scrivener,notice,output]=process.argv.slice(2);
  if(!output) throw Error('Expected pinned CrossWire OSIS, Scrivener JSON and notice, and report filename');
  audit(osis,scrivener,notice).then(report=>fs.writeFileSync(output,JSON.stringify(report)+'\n')).catch(error=>{
    console.error(error);process.exitCode=1;
  });
}
module.exports={audit};
