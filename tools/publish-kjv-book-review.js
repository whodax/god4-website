'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {run,runtime,tokens}=require('./audit-word-study-corpus');
const {build:buildRoute}=require('./build-kjv-catalog-route');
const canon=require('../js/bible/canon');
const {reviewedHebrewWitness}=require('../js/word-study/alignment');
const baselineInventory=require('../docs/shell-105-kjv-inventory.json');
const baselineAdjudication=require('../docs/shell-105-kjv-ot-adjudication.json');
const baselinePublication=require('../docs/shell-105-kjv-review-publication.json');

const root=path.resolve(__dirname,'../data/word-study/alignment');
const baselineCommit='67ac6e4907069a02a2204a27614042b2c2cf8090';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=file=>fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const json=file=>JSON.parse(read(file));
const serialize=value=>JSON.stringify(value)+'\n';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sort=values=>[...new Set(values)].sort((a,b)=>a-b);
const tuple=row=>[row.surface,row.strongsNumber,row.morphology,row.language];
const witnessHash=(text,witness)=>hash(JSON.stringify([text,witness]));
const protectedEvidence=()=>Map.groupBy([...require('../docs/shell-101-kjv-comparison-disputes.json').conflicts,
  ...require('../docs/shell-102-kjv-circular-anchor-withheld.json').occurrences],row=>[row.bookId,row.chapter,row.verse].join(':'));
const scope=word=>[word.start,word.end];
const ownerOf=(groups,word)=>sort(groups.filter(group=>group.english.some(span=>span.start<=word.start&&span.end>=word.end))
  .flatMap(group=>group.original));
const lexical=new Set(['noun','proper noun','verb','adjective','adverb','title','verb phrase','noun phrase','participle',
  'adjective used as a noun','numeral','interjection','whole expression']);
const rankedBooks=canon.order('kjv').filter(book=>canon.book(book).testament==='old').sort((a,b)=>
  baselineInventory.books[a].totals[0]-baselineInventory.books[b].totals[0]);

function indices(value,limit){
  assert.match(value,/^\d+(?:-\d+)?(?: \d+(?:-\d+)?)*$/);
  const out=value.split(' ').flatMap(part=>{
    const [first,last=first]=part.split('-').map(Number);
    assert.ok(first<=last&&last<limit,value);
    return Array.from({length:last-first+1},(_,offset)=>first+offset);
  });
  assert.deepEqual(out,sort(out),value);
  return out;
}

function compileVerse({context,records,alignment,eligible,plan,corrections,fingerprint,row,priorMeanings,retainedMeanings,updatedMeanings=[],alternateWitness,protectedCases=[],verifiedDisputes=[]}){
  const {chapter,verse,verseText}=context;
  const where=[context.bookId,chapter,verse].join(':');
  const witness=records.map(tuple);
  assert.equal(witnessHash(verseText,witness),fingerprint,where+' verse or native witness changed');
  assert.ok(witness.length&&records.every((r,i)=>r.tokenIndex===i&&r.status==='authoritative'&&
    ['hebrew','aramaic'].includes(r.language)&&!r.sameVerseAlternate&&!r.adjacentReference),where);
  const original=row||[verseText,witness,[],[]];
  assert.equal(original[0],verseText,where);
  assert.deepEqual(original[1],witness,where);
  const supplemental=structuredClone(original);
  const slots=tokens(verseText),known=new Set(eligible.map(w=>w.start));
  const groups=(alignment?.groups||[]).map(group=>({original:[...group.original],english:group.english.map(span=>({...span}))}));
  const previousOwners=new Map(eligible.map(word=>[word.start,ownerOf(groups,word)]));
  const positionsFor=value=>indices(value,records.length);
  const wordsFor=value=>indices(value,slots.length).map(i=>slots[i]);
  const decisions=new Map();
  const documentedCorrections=[];
  const alternateIds=[alternateWitness].flat().filter(Boolean);
  const alternateRows=plan.filter(([,position])=>position==='alternate').map(([range])=>wordsFor(range).map(scope));
  const alternateScopes=alternateIds.length===1&&alternateRows.length?[alternateRows.flat()]:alternateRows;
  assert.equal(alternateScopes.length,alternateIds.length,where+' missing reviewed alternate scope');
  const alternateOwners=new Map();
  for(const [index,spans] of alternateScopes.entries()){
    assert.equal(reviewedHebrewWitness(context,records,spans)?.id,alternateIds[index],
      where+' alternate witness or English scope changed');
    for(const [start] of spans)alternateOwners.set(start,records.length+index);
  }
  const removedScopes=[];
  const acceptedDisputes=verifiedDisputes.map(([withheldEnglish,verifiedEnglish,native,evidence])=>{
    const withheld=wordsFor(withheldEnglish).map(scope), spans=wordsFor(verifiedEnglish).map(scope), positions=positionsFor(native);
    const matches=protectedCases.filter(item=>same(item.spans,withheld)&&same(item.positions,positions));
    assert.ok(matches.length,where+' verified dispute must match an exact previously withheld scope');
    assert.ok(evidence?.trim().length>=40&&matches.every(item=>same(item.witness,positions.map(position=>witness[position]))),where);
    return {matches,spans,evidence,used:new Set()};
  });
  for(const [beforeEnglish,beforeNative,afterEnglish,afterNative,evidence] of corrections){
    const alternate=afterEnglish===null&&afterNative===null;
    const before=wordsFor(beforeEnglish),retained=alternate?[]:wordsFor(afterEnglish);
    const from=positionsFor(beforeNative),to=alternate?[]:positionsFor(afterNative);
    assert.ok(evidence&&before.every(word=>known.has(word.start))&&retained.every(word=>before.includes(word)),where);
    const found=groups.filter(group=>same(group.original,from)&&same(slots.filter(word=>group.english.some(span=>
      span.start<=word.start&&word.end<=span.end)).map(scope),before.map(scope)));
    assert.equal(found.length,1,where+' exact existing English group missing');
    const [selected]=found;
    const originalSpans=selected.english.map(span=>[span.start,span.end]);
    const replacement=retained.map(scope);
    (supplemental[8]??=[original[2].length,[]])[1].push([originalSpans,from,to,replacement]);
    if(alternate){
      groups.splice(groups.indexOf(selected),1);
      removedScopes.push(...before.map(scope));
    }else{
      selected.original=to;
      selected.english=replacement.map(([start,end])=>({start,end}));
    }
    documentedCorrections.push({original:originalSpans,retained:replacement,from,to,evidence});
  }
  const oldNotes=alignment?.reviewNotes||[];
  let added=0,newImplicit=0,explanations=0;
  for(const [range,position,part,meaning] of plan){
    assert.ok(typeof part==='string'&&typeof meaning==='string'&&meaning.trim().length>=12,where);
    const words=wordsFor(range), pending=[];
    const alternate=position==='alternate';
    for(const word of words){
      assert.ok(known.has(word.start)&&!decisions.has(word.start),where+' invalid or repeated occurrence '+word.displayWord);
      const existing=ownerOf(groups,word), oldImplicit=oldNotes.some(([a,b])=>a===word.start&&b===word.end);
      const owners=alternate?[alternateOwners.get(word.start)]:position==='*'?existing:['-','?'].includes(position)?[]:positionsFor(position);
      const status=position==='?'?'unresolved':oldImplicit||position==='-'?'implicit':'literal';
      if(position==='*')assert.ok(existing.length||oldImplicit,where+' missing inherited result '+word.displayWord);
      if(existing.length||oldImplicit)assert.ok(same(existing,owners)&&status!=='unresolved'&&(!oldImplicit||position==='*'||position==='-'),
        where+' accepted owner conflict '+word.displayWord);
      const checkedDisputes=acceptedDisputes.filter(entry=>same(owners,entry.matches[0].positions)&&entry.spans.some(span=>same(span,scope(word))));
      checkedDisputes.forEach(entry=>entry.used.add(word.start));
      if(!existing.length&&!oldImplicit&&status!=='unresolved'){
        for(const item of protectedCases.filter(row=>row.spans.some(([a,b])=>a<word.end&&b>word.start)||owners.some(p=>row.positions.includes(p)))){
          assert.ok(checkedDisputes.some(entry=>entry.matches.includes(item)),where+' protected evidence conflict '+word.displayWord);
        }
        if(status==='implicit'){
          supplemental[3].push([...scope(word),part,meaning]);
          newImplicit++;
        }else if(alternate)added++;
        else pending.push(word);
      }
      decisions.set(word.start,{word,owners,status,part,meaning});
    }
    if(pending.length){
      const owners=positionsFor(position), spans=pending.map(scope);
      const previous=Object.fromEntries(owners.map(p=>[p,groups.filter(group=>group.original.includes(p)).flatMap(group=>
        group.english.map(span=>[span.start,span.end]))]));
      supplemental[2].push([spans,owners,owners.length>1?'ot-book-phrase':'ot-book',null,null,previous]);
      groups.push({original:owners,english:spans.map(([start,end])=>({start,end}))});
      added+=pending.length;
    }
  }
  if(alternateScopes.length){
    assert.equal(original[9],undefined,where);
    supplemental[9]=alternateScopes.length===1?alternateScopes[0]:alternateScopes;
  }
  const alternateSpans=alternateScopes.flat();
  const implicitSpans=[...decisions.values()].filter(decision=>decision.status==='implicit').map(({word})=>scope(word));
  assert.ok(removedScopes.every(span=>alternateSpans.some(alternate=>same(span,alternate))||
    implicitSpans.some(implicit=>same(span,implicit))),where+' removed group lacks an exact alternate or implicit explanation');
  assert.ok(acceptedDisputes.every(({spans,used})=>spans.every(([start])=>used.has(start))),where+' unused disputed occurrence approval');
  assert.deepEqual(sort(decisions.keys()),eligible.map(w=>w.start),where+' review does not cover every eligible word');
  const retainedStarts=new Set(retainedMeanings?wordsFor(retainedMeanings).map(word=>word.start):[]);
  const updatedStarts=new Set();
  for(const [ordinal,expectedPart,expectedDefinition,evidence] of updatedMeanings){
    const [word]=wordsFor(String(ordinal)),prior=priorMeanings.get(word.start),decision=decisions.get(word.start);
    assert.ok(prior&&decision?.status==='literal'&&same(decision.owners,previousOwners.get(word.start))&&
      !updatedStarts.has(word.start)&&!retainedStarts.has(word.start)&&evidence?.trim().length>=40,
      where+' contextual correction requires its exact original scope and evidence');
    assert.equal(prior.partOfSpeech,expectedPart,where+' contextual correction part changed');
    assert.equal(prior.definition,expectedDefinition,where+' contextual correction prior wording changed');
    updatedStarts.add(word.start);
  }
  for(const start of retainedStarts){
    const decision=decisions.get(start);
    assert.ok(priorMeanings.has(start)&&decision?.status==='literal'&&same(decision.owners,previousOwners.get(start)),
      where+' retained meaning must have its original accepted scope');
  }
  for(const {word,owners,status,part,meaning} of decisions.values()){
    if(status==='implicit')continue;
    const prior=priorMeanings.get(word.start), former=previousOwners.get(word.start);
    const retained=retainedStarts.has(word.start);
    const updated=updatedStarts.has(word.start);
    if(prior&&same(owners,former)&&!retained&&!updated)continue;
    const identity=positions=>positions.map(p=>witness[p]?.slice(1));
    const preserve=!updated&&(retained||prior&&same(identity(owners),identity(former)));
    if(updated&&supplemental[7])supplemental[7]=supplemental[7].filter(note=>note[0]!==word.start||note[1]!==word.end);
    (supplemental[7]??=[]).push(preserve?
      [...scope(word),owners,prior.partOfSpeech,prior.definition,false,prior.source]:
      [...scope(word),owners,part,meaning,!lexical.has(part)]);
    if(!retained)explanations++;
  }
  supplemental[7]?.sort((a,b)=>a[0]-b[0]);
  return {row:supplemental,decisions,added,newImplicit,explanations,documentedCorrections,
    resolvedDisputes:acceptedDisputes.map(({matches:[item],spans,evidence})=>({previouslyWithheld:item.spans,spans,positions:item.positions,evidence}))};
}

async function build(baseline,files){
  const specs=new Map(files.map(file=>{const spec=json(file);return [spec.book,spec];}));
  assert.ok(specs.size&&specs.size===files.length&&[...specs.keys()].every(book=>rankedBooks.includes(book)),
    'Expected distinct ranked Old Testament book reviews');
  assert.deepEqual([...specs.keys()],rankedBooks.filter(book=>specs.has(book)),'Review files must follow the eligible-word ranking');
  const reviewIndex=json(path.join(baseline,'kjv-reviewed/index.json'));
  const contextDir=path.join(baseline,'kjv-context');
  const engine=runtime(null,baseline,contextDir);
  const chapters=new Map(),reports={},seen=new Map(),protectedRows=protectedEvidence();
  await run({reviewCatalog:baseline,contextCatalog:contextDir,kjvBooks:new Set(specs.keys()),inspectKjvVerse(context,records,alignment,eligible){
    const {bookId,chapter,verse}=context;
    const spec=specs.get(bookId);
    const plan=spec.chapters?.[chapter]?.[verse];
    if(!plan)return;
    const key=bookId+'/'+chapter+'.json';
    if(!chapters.has(key)){
      const file=path.join(baseline,'kjv-reviewed',key);
      const current=fs.existsSync(file)?read(file):null;
      if(current)assert.equal(hash(current),baselinePublication.checksums[key],key+' accepted checksum');
      chapters.set(key,current?JSON.parse(current):{});
    }
    const packet=seen.get(bookId)||[];
    seen.set(bookId,packet);
    packet.push({context,records,alignment,eligible});
  }});
  for(const [book,packets] of seen){
    const spec=specs.get(book), refs=spec.witnesses||{};
    assert.equal(packets.length,Object.values(spec.chapters).reduce((sum,chapter)=>sum+Object.keys(chapter).length,0),book+' unknown verse');
    const report=reports[book]={verses:{},ownership:{},chapters:{},added:0,newImplicit:0,explanations:0,corrections:[],unresolved:[]};
    for(const {context,records,alignment,eligible} of packets){
      const {chapter,verse}=context, ref=chapter+':'+verse;
      const meanings=new Map();
      for(const word of eligible){
        const study={...context,displayWord:word.displayWord,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true};
        const accepted=engine.contextualDefinition(study,records,alignment)||engine.contextualGrammar(study,records,alignment)||
          await engine.lookupKjvContext(study,records,alignment);
        if(accepted)meanings.set(word.start,accepted);
      }
      const chapterFile=chapters.get(book+'/'+chapter+'.json');
      const result=compileVerse({context,records,alignment,eligible,plan:spec.chapters[chapter][verse],
        corrections:spec.corrections?.[ref]||[],fingerprint:refs[ref],row:chapterFile[verse],priorMeanings:meanings,
        retainedMeanings:spec.retainedMeanings?.[ref],
        updatedMeanings:spec.updatedMeanings?.[ref],
        alternateWitness:spec.alternateWitnesses?.[ref],
        verifiedDisputes:spec.verifiedDisputes?.[ref],
        protectedCases:protectedRows.get(book+':'+ref)||[]});
      chapterFile[verse]=result.row;
      const chapterIndex=(reviewIndex.kjv[book]??={})[chapter]??=[];
      if(!chapterIndex.includes(verse))chapterIndex.push(verse);
      chapterIndex.sort((a,b)=>a-b);
      const counts={eligible:eligible.length,literal:0,implicit:0,unresolved:0};
      for(const decision of result.decisions.values()){
        counts[decision.status]++;
        if(decision.status==='unresolved')report.unresolved.push([chapter,verse,...scope(decision.word),decision.word.displayWord,decision.meaning]);
      }
      report.verses[ref]=counts;
      report.ownership[ref]=hash(JSON.stringify(eligible.map(word=>{
        const {owners,status}=result.decisions.get(word.start);
        return [...scope(word),owners,status];
      })));
      const current=report.chapters[chapter]??={verses:0,eligible:0,literal:0,implicit:0,unresolved:0};
      current.verses++;
      for(const [field,count] of Object.entries(counts))current[field]+=count;
      report.added+=result.added;
      report.newImplicit+=result.newImplicit;
      report.explanations+=result.explanations;
      report.corrections.push(...result.documentedCorrections.map(item=>({chapter,verse,...item})));
      if(result.resolvedDisputes.length)(report.resolvedDisputes??=[]).push(...result.resolvedDisputes.map(item=>({chapter,verse,...item})));
    }
  }
  const route=buildRoute(reviewIndex,json(path.join(contextDir,'index.json')).filter);
  const outputs=new Map([...chapters].map(([name,chapter])=>['kjv-reviewed/'+name,serialize(chapter)]));
  outputs.set('kjv-reviewed/index.json',serialize(reviewIndex));
  outputs.set('kjv-catalog-route/index.json',serialize(route));
  return {outputs,reports};
}

if(require.main===module){
  const [mode,baseline,output,report,...files]=process.argv.slice(2);
  assert.ok(['--stage','--write','--check'].includes(mode)&&baseline&&output&&report&&files.length,
    'Pass --stage, --write or --check, the Shell 105 baseline, a destination, a report and ranked review files.');
  const destination=path.resolve(output);
  if(mode==='--write')assert.equal(destination,root,'Write must target the live catalog');
  if(mode==='--stage')assert.notEqual(destination,root,'Stage must use a separate catalog');
  build(baseline,files).then(({outputs,reports})=>{
    for(const [name,bytes] of outputs){
      const file=path.join(destination,name);
      if(mode==='--check')assert.equal(read(file),bytes,name);
      else{
        fs.mkdirSync(path.dirname(file),{recursive:true});
        fs.writeFileSync(file,bytes);
      }
    }
    const checksums=Object.fromEntries([...outputs].map(([name,bytes])=>[name,hash(bytes)]));
    fs.writeFileSync(report,JSON.stringify({baseline:baselineCommit,books:reports,checksums},null,2)+'\n');
    console.log(JSON.stringify({books:Object.fromEntries(Object.entries(reports).map(([id,book])=>[id,
      {verses:Object.keys(book.verses).length,added:book.added,implicit:book.newImplicit,explanations:book.explanations,
        unresolved:book.unresolved.length,corrections:book.corrections.length}])),files:outputs.size}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}

module.exports={compileVerse,build,rankedBooks,baselineInventory,baselineAdjudication,baselineCommit,
  fingerprint:(text,records)=>witnessHash(text,records.map(tuple)),protectedEvidence,ownerOf};
