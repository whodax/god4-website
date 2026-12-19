'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {order,book}=require('../js/bible/canon');
const {osisCodes}=require('./import-crosswire-kjv-alignment');
const {loadGreek,pin}=require('./word-study-step');
const {forcedPositions}=require('./word-study-positional-growth');
const {tokens,supplied}=require('./audit-word-study-corpus');
const original=require('../docs/shell-98-kjv-pending.json');
const ledger=require('../docs/shell-99-kjv-nt-adjudication-status.json');
const corpus=require('../docs/shell-99-kjv-inventory.json');

const canon=order('kjv');
const nt=canon.filter(id=>book(id).testament==='new');
const osis=new Map(canon.map((id,i)=>[id,osisCodes[i]]));
const coordinate=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const folds=surface=>surface.normalize('NFD').replace(/\p{Mark}|['’]/gu,'').toLowerCase().replace(/ς/g,'σ');
const roles=new Map([['COND','CONJ'],['D','P-DEM'],['T','ART']]);
function sameParsing(a,b){
  return a===b||(roles.has(a)&&roles.get(a)===b)||(roles.has(b)&&roles.get(b)===a);
}

function verify(evidence,stepDirectory,checkpoint){
  const step=loadGreek(stepDirectory);
  const accepted=new Map([...original.missing,...original.partial].map(row=>[coordinate(row),row.unresolvedWords]));
  const prior=new Map(checkpoint?.rows.map(row=>[row.key,row.words])||[]);
  const latest={literal:0,implicit:0,tagntOrdered:0,tagntSurfaceOnly:0};
  const books=Object.fromEntries(nt.map(id=>{
    const [eligible,literalAligned,,verses,,withAlignment]=corpus.books[id].totals;
    return [id,{book:book(id).name,eligible,literalAligned,verses,withAlignment,reviewed:0,
      direct:0,shared:0,alternate:0,adjacent:0,implicit:0,pending:0,tagntOrdered:0,tagntSurfaceOnly:0}];
  }));
  const checked={};
  const baselineRows=new Set();
  for(const row of evidence.rows){
    const [id,chapter,verse]=row.key.split(':');
    const c=Number(chapter),v=Number(verse), inventory=books[id];
    assert(inventory&&accepted.has(row.key)&&!baselineRows.has(row.key),'Unexpected review verse '+row.key);
    assert.deepEqual(row.words.map(w=>[w.start,w.end,w.displayWord]),accepted.get(row.key),row.key);
    baselineRows.add(row.key);
    const local=row.records.filter((r,i)=>r[0]===i&&r[1]===c&&r[2]===v&&r[3]===i);
    const sameVerse=step.get([osis.get(id),c,v].join('.'))||[];
    const nextVerse=step.get([osis.get(id),c,v+1].join('.'))||[];
    const positions=(witness,native)=>new Map([...forcedPositions(witness,native,(a,b)=>
      a.supported&&a.form&&a.form===folds(b.text)&&sameParsing(a.morphology,b.morph))]
      .map(([source,target])=>[target,witness[source].position-1]));
    const tagntReader=positions(sameVerse,local.map(r=>({text:r[4],morph:r[5]})));
    const tagntScrivener=positions(sameVerse,row.scrivener);
    const tagntAdjacent=positions(nextVerse,row.nextScrivener);
    const words=tokens(row.text);
    const editorial=supplied(row.text,'kjv');
    const finalLedger=ledger.verses[row.key];
    assert.equal(finalLedger.length,row.words.length,row.key);
    checked[row.key]=[];
    for(const [i,word] of row.words.entries()){
      const {displayWord,start,end,status,sourcePositions,positions}=word;
      const initial=prior.get(row.key)?.[i];
      if(checkpoint){
        assert(initial&&initial.start===start&&initial.end===end&&initial.displayWord===displayWord,row.key);
        if(initial.status!=='pending-review')assert.equal(initial.status,status,row.key);
      }
      const inLatestBatch=initial?.status==='pending-review';
      assert(words.some(w=>w.start===start&&w.end===end&&w.displayWord===displayWord)&&
        editorial.every(([a,b])=>end<=a||start>=b),row.key+' '+start);
      assert.deepEqual(finalLedger[i],{start,end,word:displayWord,status,...(positions&&{positions,sourcePositions})},row.key);
      inventory.reviewed++;
      const type=status==='pending-review'?'pending':status.replace('verified-','');
      assert(Object.hasOwn(inventory,type),row.key+' '+status);
      inventory[type]++;
      if(type==='implicit'){
        assert(!positions&&!sourcePositions&&word.explanation?.source==='Scripture context · KJV implicit rendering',row.key);
        if(inLatestBatch)latest.implicit++;
        checked[row.key].push({start,status,...(inLatestBatch&&{closeoutBatch:true}),explanation:word.explanation});
        continue;
      }
      assert.notEqual(type,'pending',row.key);
      assert(positions.length&&positions.length===sourcePositions.length&&new Set(positions).size===positions.length&&word.definition?.definition,row.key);
      const sources=sourcePositions.map((source,index)=>{
        const nativeIndex=source.token,panelIndex=positions[index];
        let owner,tagnt,candidates;
        if(type==='adjacent'){
          assert(source.chapter===c&&source.verse===v+1&&panelIndex>=local.length&&source.adjacent,row.key);
          owner=row.nextScrivener[nativeIndex];
          if(tagntAdjacent.has(nativeIndex)) tagnt=tagntAdjacent.get(nativeIndex);
          candidates=nextVerse;
        }else if(type==='alternate'){
          assert(source.chapter===c&&source.verse===v&&panelIndex>=local.length&&source.edition==='Scrivener 1894',row.key);
          owner=row.scrivener[nativeIndex];
          if(tagntScrivener.has(nativeIndex)) tagnt=tagntScrivener.get(nativeIndex);
          candidates=sameVerse;
        }else{
          const record=local[panelIndex];
          assert(record&&record[0]===panelIndex&&record[3]===nativeIndex&&record[1]===source.chapter&&record[2]===source.verse&&record[6],row.key);
          owner={text:record[4],morph:record[5],edition:record[6]};
          if(tagntReader.has(nativeIndex)) tagnt=tagntReader.get(nativeIndex);
          candidates=sameVerse;
        }
        assert(owner?.text&&owner.morph&&/^\p{Script=Greek}/u.test(folds(owner.text)),row.key);
        const sameSurface=candidates.filter(line=>line.supported&&line.form===folds(owner.text));
        return {...source,surface:owner.text,morphology:owner.morph,
          ...(owner.edition&&{witness:owner.edition}),...(tagnt!==undefined?{tagntPosition:tagnt}:
            sameSurface.length===1?{tagntUniqueSurface:sameSurface[0].position-1}:{})};
      });
      const ordered=sources.every(s=>s.tagntPosition!==undefined);
      const surface=!ordered&&sources.every(s=>s.tagntPosition!==undefined||s.tagntUniqueSurface!==undefined);
      inventory.tagntOrdered+=Number(ordered);
      inventory.tagntSurfaceOnly+=Number(surface);
      if(inLatestBatch){
        latest.literal++;
        latest.tagntOrdered+=Number(ordered);
        latest.tagntSurfaceOnly+=Number(surface);
      }
      checked[row.key].push({start,status,...(inLatestBatch&&{closeoutBatch:true}),sources,explanation:word.definition});
    }
  }
  assert.equal(baselineRows.size,accepted.size);
  const totals={};
  for(const inventory of Object.values(books)){
    assert.equal(inventory.eligible-inventory.literalAligned,inventory.implicit,inventory.book);
    for(const key of Object.keys(inventory).filter(key=>key!=='book')) totals[key]=(totals[key]||0)+inventory[key];
  }
  const literalNew=totals.direct+totals.shared+totals.alternate+totals.adjacent;
  assert.deepEqual([nt.length,totals.eligible,totals.literalAligned,totals.reviewed,literalNew,totals.implicit,totals.pending],
    [27,176306,176225,508,427,81,0]);
  if(checkpoint)assert.deepEqual([latest.literal,latest.implicit],[392,47]);
  return {positionBasis:'Zero-based English offsets, native witness positions and TAGNT row positions.',
    tagnt:pin.revision,totals:{...totals,literalNew},...(checkpoint&&{closeoutBatch:latest}),books,checked};
}

if(require.main===module){
  const [evidence,stepDirectory,output,checkpoint]=process.argv.slice(2);
  if(!evidence||!stepDirectory||!output)throw Error('Expected the fresh Reader evidence, pinned STEP directory and inventory filename');
  const report=verify(JSON.parse(fs.readFileSync(evidence,'utf8')),stepDirectory,
    checkpoint&&JSON.parse(fs.readFileSync(checkpoint,'utf8')));
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({totals:report.totals,closeoutBatch:report.closeoutBatch}));
}

module.exports={verify};
