'use strict';

const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {audit}=require('./audit-kjv-shell-86-pending');
const {runtime}=require('./audit-word-study-corpus');
const {alternateRecords}=require('./import-word-study-extensions');
const {forcedPositions}=require('./word-study-positional-growth');
const {form}=require('./word-study-berean');
const canon=require('../js/bible/canon');
const baseline=require('../docs/shell-98-kjv-pending.json');

const coordinate=({bookId,chapter,verse})=>`${bookId}:${chapter}:${verse}`;
const maculaRevision='8423afe47b9e8f24b7772e808af45c7159a6fe7e';
const maculaSha256='7f71504fdee8659bdd9f85342e4103d645864c2851b8205915bb298f0c004cc5';

function loadMacula(filename,cohort){
  const data=fs.readFileSync(filename);
  if(createHash('sha256').update(data).digest('hex')!==maculaSha256) throw Error('MACULA SBLGNT TSV does not match the pinned digest');
  const lines=data.toString('utf8').split(/\r?\n/);
  const headings=lines.shift().split('\t');
  const columns=Object.fromEntries(['ref','text','lemma','morph','role','class','type','ln','frame','subjref','referent']
    .map(name=>[name,headings.indexOf(name)]));
  if(Object.values(columns).some(index=>index<0)) throw Error('Missing MACULA syntax columns');
  const bookIds=new Map(canon.sourceBooks('kjv').map(([code,id])=>[code,id]));
  const verses=new Map();
  for(const line of lines){
    const cell=line.split('\t');
    const ref=/^([A-Z0-9]{3}) (\d+):(\d+)!(\d+)$/.exec(cell[columns.ref]);
    if(!ref) continue;
    const key=`${bookIds.get(ref[1])}:${ref[2]}:${ref[3]}`;
    if(!cohort.has(key)) continue;
    const words=verses.get(key)||[];
    const position=Number(ref[4]);
    if(position!==words.length+1) throw Error('Nonconsecutive MACULA positions at '+key);
    words.push(Object.fromEntries(Object.entries(columns).filter(([name])=>name!=='ref')
      .map(([name,index])=>[name,cell[index]])));
    verses.set(key,words);
  }
  return verses;
}

function exactMorphologicalPositions(left,right){
  const prepare=rows=>rows.map(row=>[form(row.text,'greek'),row.morph]);
  return forcedPositions(prepare(left),prepare(right),(a,b)=>a[0]&&a[0]===b[0]&&a[1]===b[1]);
}

async function adjudicationEvidence(osis,scrivener,notice,macula,{includeReviewed=true}={}){
  const pending=[...baseline.missing,...baseline.partial];
  const cohort=new Map(pending.map(item=>[coordinate(item),item.unresolvedWords]));
  const syntax=loadMacula(macula,cohort), engine=runtime(), rows=[];
  const present=new Set();
  await audit(osis,scrivener,notice,async({context,records,result,unaligned,alternate,nextAlternate})=>{
    const key=coordinate(context), expected=cohort.get(key);
    if(JSON.stringify(unaligned.map(w=>[w.start,w.end,w.displayWord]))!==JSON.stringify(expected))
      throw Error('The accepted literal residual changed at '+key);
    const local=records.filter(record=>record.chapter===context.chapter&&record.verse===context.verse&&!record.sameVerseAlternate);
    const sourceRows=local.map(r=>({text:r.surface,morph:r.morphology}));
    const annotation=syntax.get(key)||[];
    const comparison=(alternateRecords(alternate,context,true)||[]).map(r=>({text:r.surface,morph:r.morphology,strong:r.strongsNumber}));
    const groups=result?.groups||[];
    const inline=engine.refineKjv(context,records,result)||result;
    const reviewed=includeReviewed&&await engine.lookupKjvReview?.(context,records,inline);
    const refined=reviewed?.alignment||inline;
    const currentRecords=reviewed?.records||records;
    if(groups.some((group,i)=>refined.groups[i]!==group&&!reviewed?.replacedGroups.includes(group))) throw Error('Accepted alignment changed at '+key);
    const words=unaligned.map(({start,end,displayWord})=>{
      const study={...context,displayWord,englishStart:start,englishEnd:end,alignmentTextVerified:true};
      const newOwners=engine.matchingGroups(refined,{start,end});
      if(newOwners.length){
        const definition=engine.contextualDefinition(study,currentRecords,refined)||engine.contextualGrammar(study,currentRecords,refined);
        if(newOwners.length!==1||!definition) throw Error('Direct adjudication lacks an exact owner and explanation at '+key+':'+start);
        const extent=newOwners[0].english;
        const shared=extent.length>1||extent[0].start!==start||extent[0].end!==end;
        const witness=newOwners[0].original.map(index=>currentRecords[index]);
        const status=witness.some(record=>record.adjacentReference)?'verified-adjacent':witness.some(record=>record.sameVerseAlternate)?'verified-alternate':
          shared||newOwners[0].grammatical?'verified-shared':'verified-direct';
        const sourcePositions=witness.map(record=>({chapter:record.chapter,verse:record.verse,
          token:record.sourceTokenIndex??record.tokenIndex,...(record.sameVerseAlternate&&{edition:'Scrivener 1894'}),
          ...(record.adjacentReference&&{adjacent:record.adjacentReference})}));
        return {start,end,displayWord,status,positions:newOwners[0].original,sourcePositions,definition};
      }
      const explanation=engine.contextualImplicit(study,records,refined);
      return {start,end,displayWord,status:explanation?'verified-implicit':'pending-review',...(explanation&&{explanation})};
    });
    rows.push({key,text:context.verseText,words,
      records:records.map(r=>[r.panelTokenIndex??r.tokenIndex,r.chapter,r.verse,r.sourceTokenIndex??r.tokenIndex,r.surface,r.morphology,r.source]),
      groups:groups.map(group=>[group.english.map(span=>[span.start,span.end]),group.original]),
      macula:annotation,maculaToReader:[...exactMorphologicalPositions(annotation,sourceRows)],
      scrivener:comparison,scrivenerToReader:[...exactMorphologicalPositions(comparison,sourceRows)],
      nextScrivener:(alternateRecords(nextAlternate,{...context,verse:context.verse+1},true)||[])
        .map(r=>({text:r.surface,morph:r.morphology,strong:r.strongsNumber}))});
    present.add(key);
  },{cohort});
  if(present.size!==cohort.size) throw Error('At least one accepted residual verse was not verified against the installed catalogs');
  const words=rows.flatMap(row=>row.words);
  return {source:{maculaRevision,maculaSha256,positions:'Zero-based. Reader mapping applies only to the same-verse local witness.'},
    summary:{verses:rows.length,baselineLiteralResidual:words.length,literalResidual:words.filter(w=>['verified-implicit','pending-review'].includes(w.status)).length,
      verifiedDirect:words.filter(w=>w.status==='verified-direct').length,verifiedImplicit:words.filter(w=>w.status==='verified-implicit').length,
      verifiedShared:words.filter(w=>w.status==='verified-shared').length,
      verifiedAlternate:words.filter(w=>w.status==='verified-alternate').length,verifiedAdjacent:words.filter(w=>w.status==='verified-adjacent').length,
      pendingReview:words.filter(w=>w.status==='pending-review').length,maculaVerses:rows.filter(row=>row.macula.length).length,
      forcedMaculaPositions:rows.reduce((total,row)=>total+row.maculaToReader.length,0),
      forcedScrivenerPositions:rows.reduce((total,row)=>total+row.scrivenerToReader.length,0)},rows};
}

if(require.main===module){
  const includeReviewed=!process.argv.includes('--baseline-only');
  const [osis,scrivener,notice,macula,output,statusOutput]=process.argv.slice(2).filter(arg=>arg!=='--baseline-only');
  if(!output) throw Error('Expected CrossWire OSIS, Scrivener JSON and notice, MACULA SBLGNT TSV, and evidence filename');
  adjudicationEvidence(osis,scrivener,notice,macula,{includeReviewed}).then(report=>{
    fs.writeFileSync(output,JSON.stringify(report)+'\n');
    if(statusOutput){
      const index={summary:report.summary,positions:'Zero-based KJV character spans and Reader Greek token indexes.',
        verses:Object.fromEntries(report.rows.map(row=>[row.key,row.words.map(word=>({
          start:word.start,end:word.end,word:word.displayWord,status:word.status,
          ...(word.positions&&{positions:word.positions,sourcePositions:word.sourcePositions})
        }))]))};
      fs.writeFileSync(statusOutput,JSON.stringify(index)+'\n');
    }
    console.log(JSON.stringify(report.summary));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports={adjudicationEvidence,exactMorphologicalPositions};
