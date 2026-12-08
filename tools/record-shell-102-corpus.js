'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {run,runtime}=require('./audit-word-study-corpus');
const {inventoryFor}=require('./word-study-kjv-inventory');
const fields=['eligible','direct','sharedOrGrammatical','multiTokenOrCompound','alternateOrAdjacentWitness','implicit','unresolved'];
const fresh=()=>fields.map(()=>0);
const sum=(a,b)=>a.map((value,i)=>value+b[i]);
const key=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));

async function record(snapshot,publication,evidence,contextCatalog){
  const scalable=evidence.strategy==='scalable';
  const residual=evidence.strategy==='residual';
  const syntax=evidence.strategy==='syntax'||residual||scalable;
  const baseline=scalable?require('../docs/shell-104-kjv-inventory.json'):residual?require('../docs/shell-103-kjv-inventory.json'):
    syntax?require('../docs/shell-102-kjv-inventory.json'):require('../docs/shell-101-kjv-inventory.json');
  const baselineRuntime=scalable?'f800e7eb6af117c33d6619a2566fdb03700956bf':residual?'ce01857e52ba30c4d1ac8698b35b9084402461ac':
    syntax?'323789876263272ed75aa35d547cbf7f86161376':'5546dd284538294d6cc13348e799351cf05542bb';
  const priorNotes=scalable?require('../docs/shell-104-kjv-ot-adjudication.json').corpus[5]:
    residual?require('../docs/shell-103-kjv-ot-adjudication.json').corpus[5]:syntax?require('../docs/shell-102-kjv-ot-adjudication.json').corpus[5]:2;
  const sourceBits={step:1,berean:2,asv:4,ult:8,clear:16,...(syntax?{macula:32,crosswire:64}:{}),
    ...(residual||scalable?{reader:128,tipnr:256,ubs:512}:{}),...(scalable?{oet:1024,cpb:2048}:{})};
  const engine=runtime();
  const precedence=fs.readFileSync(path.join(snapshot,'alignment.js'),'utf8');
  const byBook={};
  const notesByVerse=Map.groupBy(evidence.notes,key);
  const wholePhrases={corpus:0,books:{}};
  const unresolved=scalable?{baseline:baselineRuntime,baselineCount:318111,labels:['unresolved','verified','implicit','ambiguous'],
    fields:['UTF-16 English start','UTF-16 English length','disposition code'],totals:[0,0,0,0],books:{},competingScopes:{}}:null;
  const conflicts=Map.groupBy(evidence.ambiguous||[],key);
  let verifiedNotes=0;
  const audit=await run({definitionBaseline:precedence,definitionBaselineStage:scalable?105:residual?104:syntax?103:102,
    definitionBaselineCatalog:snapshot,definitionBaselineContext:scalable?path.join(snapshot,'kjv-context'):null,contextCatalog,
    inspectKjvVerse(context,records,alignment,eligible,before){
      const {bookId,chapter,verse}=context;
      if(!Object.hasOwn(baseline.books,bookId)||!Object.hasOwn(evidence.books,bookId))return;
      const book=byBook[bookId]??={totals:fresh(),chapters:{}};
      const counts=book.chapters[chapter]??=fresh();
      counts[0]+=eligible.length;
      const byOwner=new Map(), matched=new Map();
      for(const word of eligible){
        const groups=engine.matchingGroups(alignment,{start:word.start,end:word.end});
        const positions=[...new Set(groups.flatMap(group=>group.original))];
        matched.set(word.start,{positions,groups});
        for(const position of positions)byOwner.set(position,1+(byOwner.get(position)||0));
      }
      const notes=notesByVerse.get(key(context))||[];
      for(const word of eligible){
        const {positions,groups}=matched.get(word.start);
        const note=notes.find(entry=>entry.start===word.start&&entry.end===word.end);
        const lockedNote=alignment?.reviewNotes?.some(([a,b])=>a===word.start&&b===word.end);
        if(unresolved&&!engine.matchingGroups(before?.alignment,{start:word.start,end:word.end}).length&&
          !before?.alignment?.reviewNotes?.some(([a,b])=>a===word.start&&b===word.end)){
          const alternatives=(conflicts.get(key(context))||[]).filter(row=>row.start===word.start&&row.end===word.end);
          const code=positions.length?1:note||lockedNote?2:alternatives.length?3:0;
          const row=unresolved.books[bookId]??={totals:[0,0,0,0],chapters:{}};
          const verses=row.chapters[chapter]??={};
          (verses[verse]??=[]).push(word.start,word.end-word.start,code);
          row.totals[code]++;
          unresolved.totals[code]++;
          if(code===3)(unresolved.competingScopes[key(context)]??=[]).push(
            [word.start,[...new Set(alternatives.flatMap(item=>item.positions))].sort((a,b)=>a-b),[...new Set(alternatives.map(item=>item.kind))]]);
        }
        if(note||lockedNote){
          assert.equal(positions.length,0,key(context)+' implicit rendering gained native ownership');
          assert.equal(context.verseText.slice(word.start,word.end),word.displayWord,key(context)+' implicit English offset differs');
          const study={...context,displayWord:word.displayWord,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true};
          const result=engine.contextualImplicit(study,records,alignment);
          assert.ok(result,key(context)+' implicit rendering is missing');
          if(note){
            assert.equal(result.definition,note.explanation,key(context)+' implicit rendering differs');
            assert.equal(result.partOfSpeech,note.kind,key(context)+' implicit label differs');
            verifiedNotes++;
          }
          counts[5]++;
        }else if(!positions.length)counts[6]++;
        else if(positions.some(i=>records[i]?.sameVerseAlternate||records[i]?.adjacentReference))counts[4]++;
        else if(positions.length>1){
          counts[3]++;
          if(groups.some(group=>group.completePhrase)){
            const chapters=wholePhrases.books[bookId]??={};
            chapters[chapter]=(chapters[chapter]||0)+1;
            wholePhrases.corpus++;
          }
        }else if(groups.some(group=>group.grammatical||group.tenseAuxiliary)||byOwner.get(positions[0])>1)counts[2]++;
        else counts[1]++;
      }
    }
  });
  assert.equal(verifiedNotes,evidence.notes.length);
  assert.equal(publication.stats.notes,evidence.notes.length);
  const inventory=inventoryFor(audit,publication,baseline,baselineRuntime);
  let corpus=fresh();
  for(const [name,row] of Object.entries(byBook)){
    for(const [chapter,counts] of Object.entries(row.chapters)){
      assert.equal(counts.slice(1).reduce((n,value)=>n+value,0),counts[0],name+' '+chapter);
      assert.equal(counts[0],inventory.books[name].chapters[chapter][0],name+' '+chapter);
      assert.equal(counts.slice(1,5).reduce((n,value)=>n+value,0),inventory.books[name].chapters[chapter][1],name+' '+chapter);
      row.totals=sum(row.totals,counts);
    }
    corpus=sum(corpus,row.totals);
  }
  assert.equal(Object.keys(byBook).length,39);
  assert.equal(corpus[0],inventory.testaments.old[0]);
  assert.equal(corpus[5],evidence.notes.length+priorNotes);
  if(unresolved){
    assert.equal(unresolved.totals.reduce((n,value)=>n+value,0),unresolved.baselineCount);
    assert.equal(unresolved.totals[1],publication.stats.books&&Object.values(publication.stats.books).reduce((n,row)=>n+row.words,0));
    assert.equal(unresolved.totals[2],evidence.notes.length);
    assert.equal(unresolved.totals[0]+unresolved.totals[3],corpus[6]);
  }
  const inventoryByScope={baseline:baselineRuntime,fields,corpus,books:byBook,...(syntax?{wholePhrases}:{})};
  const methods=Object.keys(publication.stats.methods);
  const passNames=evidence.passes.map(row=>row.name);
  const mapped={};
  for(const row of evidence.candidates){
    const bits=row.sources.reduce((mask,source)=>mask|sourceBits[source],0);
    const method=methods.indexOf(row.method),pass=residual||scalable?0:passNames.indexOf(row.pass);
    assert.ok(bits&&method>=0&&pass>=0);
    const chapter=(mapped[row.bookId]??={})[row.chapter]??={};
    (chapter[row.verse]??=[]).push([row.spans,row.positions,bits,method,pass]);
  }
  const scopeEvidence={baseline:baselineRuntime,
    positions:'Zero-based installed Reader English character offsets and native indexes.',
    fields:['English spans','native positions','source mask','method index','review pass index'],
    sources:sourceBits,methods,passes:evidence.passes,protectedSourceComparisons:evidence.protectedCases,
    ...(syntax?{protectedPriorCircularOccurrences:evidence.protectedCircularWords,syntaxRevision:evidence.syntaxRevision}:{}),
    publication:publication.stats,books:mapped};
  if(residual){
    const inventory=require('../docs/shell-104-kjv-ot-residual.json');
    const populations=Object.fromEntries(Object.keys(inventory.categories).map(name=>[name,{aligned:0,implicit:0}]));
    function compare(row,span,kind){
      const unresolved=inventory.books[row.bookId]?.chapters[row.chapter]?.[row.verse]||[];
      let point=-1;
      for(let i=0;i<unresolved.length;i+=3)if(unresolved[i]===span[0]&&unresolved[i]+unresolved[i+1]===span[1]){point=i;break;}
      assert.ok(point>=0,key(row)+' did not belong to the exact accepted residual');
      for(const [name,flag] of Object.entries(inventory.flags))if(unresolved[point+2]&flag)populations[name][kind]++;
    }
    for(const row of evidence.candidates)for(const span of row.spans)compare(row,span,'aligned');
    for(const row of evidence.notes)compare(row,[row.start,row.end],'implicit');
    scopeEvidence.categories=populations;
    scopeEvidence.semanticRevision=evidence.semanticRevision;
    scopeEvidence.tipnr=evidence.tipnr;
  }
  if(scalable){
    scopeEvidence.oet=evidence.oet;
    scopeEvidence.cambridge=evidence.cambridge;
  }
  const notes={baseline:baselineRuntime,kind:'Established English renderings without individual native owners',
    notes:Object.fromEntries(notesByVerse)};
  return {inventory,scopeEvidence,inventoryByScope,notes,unresolved};
}

if(require.main===module){
  const [baselineDirectory,publication,evidence,mode,contextCatalog]=process.argv.slice(2);
  if(!baselineDirectory||!publication||!evidence||!['--write','--check'].includes(mode))
    throw Error('Expected previous-shell baseline folder, manifest, evidence and --write or --check');
  const source=json(evidence),shell=source.strategy==='scalable'?105:source.strategy==='residual'?104:source.strategy==='syntax'?103:102;
  if(shell>=104){
    assert.ok(contextCatalog,'Expected the generated KJV contextual catalog');
    source.passes=[{name:'Shell '+(shell-1)+' frozen baseline',checksum:createHash('sha256').update(fs.readFileSync(evidence)).digest('hex'),
      groups:source.candidates.length,words:source.candidates.reduce((n,row)=>n+row.spans.length,0),implicit:source.notes.length}];
  }
  record(baselineDirectory,json(publication),source,contextCatalog).then(({inventory,scopeEvidence,inventoryByScope,notes,unresolved})=>{
    for(const [name,record] of [['inventory',inventory],['ot-evidence',scopeEvidence],['ot-adjudication',inventoryByScope],['ot-implicit',notes],
      ...(unresolved?[['ot-residual',unresolved]]:[])]){
      const file=path.resolve(__dirname,'../docs/shell-'+shell+'-kjv-'+name+'.json');
      const bytes=JSON.stringify(record)+'\n';
      if(mode==='--check')assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),bytes,name);
      else fs.writeFileSync(file,bytes);
    }
    console.log(JSON.stringify({corpus:inventory.corpus,old:inventory.testaments.old,otAdjudication:inventoryByScope.corpus,
      definitions:inventory.definitionBaseline,completeBooks:inventory.fullyAlignedBooks.length,completeChapters:inventory.fullyAlignedChapterCount,
      passes:scopeEvidence.passes,...(unresolved&&{dispositions:unresolved.totals})}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports={record};
