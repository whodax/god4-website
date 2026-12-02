'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const address=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const human=new Set(['berean','clear','ult']);
const whole=new Set(['syntax-complete-phrase','syntax-compound']);
const attachment=/(?:article|conjunction|construct|object|possession|preposition|subject|tense-auxiliary)$/;
const protectedScopes=Map.groupBy([
  ...require('../docs/shell-101-kjv-comparison-disputes.json').conflicts,
  ...require('../docs/shell-102-kjv-circular-anchor-withheld.json').occurrences
],address);

function scopesOf(candidate,isNote){
  return isNote?{spans:[[candidate.start,candidate.end]],positions:candidate.morphology.map(([p])=>p)}:candidate;
}

function dependent(proof,previous){
  const owners=proof.flatMap(piece=>[
    ...(piece.anchors||[]).map(([, ,p])=>p),...(piece.anchor?[piece.anchor[2]]:[]),
    ...(piece.localOwners||[]).map(([,p])=>p)
  ]);
  if(!owners.some(p=>previous.has(p))||owners.some(p=>!previous.has(p)))return false;
  // Independent human position evidence can establish the English relation
  // even when the accepted neighboring host came from an earlier pass.
  return !proof.some(piece=>human.has(piece.source));
}

function merge(stages){
  const first=stages[0]?.evidence;
  assert.equal(first?.strategy,'syntax');
  const report={strategy:'syntax',section:'all',books:{},candidates:[],notes:[],protectedCases:247,
    protectedCircularWords:19,syntaxRevision:first.syntaxRevision,passes:[]};
  const earlierNative=new Map(),earlierWhole=new Map(),registration=new Map();
  for(const {name,checksum,evidence} of stages){
    assert.equal(evidence.section,'all');
    assert.equal(evidence.protectedCases,247);
    assert.deepEqual(Object.keys(evidence.books),Object.keys(first.books));
    if(evidence.strategy==='syntax'){
      assert.equal(evidence.protectedCircularWords,19);
      assert.equal(evidence.syntaxRevision,first.syntaxRevision);
    }else assert.equal(evidence.strategy,'clause');
    const stats={name,checksum,groups:0,words:0,implicit:0,withheldWords:0,withheldNotes:0};
    const select=(candidate,isNote)=>{
      const ref=address(candidate),{spans,positions}=scopesOf(candidate,isNote);
      const occupied=registration.get(ref)||new Set();
      const previous=earlierNative.get(ref)||new Set();
      const completePhrases=earlierWhole.get(ref)||new Set();
      const proof=isNote?candidate.evidence:candidate.proof;
      const protectedScope=(protectedScopes.get(ref)||[]).some(row=>positions.some(p=>row.positions.includes(p))||
        spans.some(([a,b])=>row.spans.some(([x,y])=>a<y&&x<b)));
      const attached=attachment.test(candidate.method||'');
      if(protectedScope||spans.some(([start])=>occupied.has(start))||positions.some(p=>completePhrases.has(p))||
        !isNote&&!attached&&positions.some(p=>previous.has(p))||dependent(proof,previous)){
        if(isNote)stats.withheldNotes++;
        else stats.withheldWords+=spans.length;
        return;
      }
      for(const [start] of spans)occupied.add(start);
      registration.set(ref,occupied);
      if(isNote){
        report.notes.push({...candidate,pass:name});
        stats.implicit++;
      }else{
        report.candidates.push({...candidate,pass:name});
        stats.groups++;
        stats.words+=spans.length;
      }
    };
    const passStart=report.candidates.length;
    for(const row of evidence.candidates)select(row,false);
    for(const row of evidence.notes)select(row,true);
    for(const row of report.candidates.slice(passStart)){
      if(attachment.test(row.method))continue;
      const ref=address(row);
      const native=earlierNative.get(ref)||new Set();
      for(const p of row.positions)native.add(p);
      earlierNative.set(ref,native);
      if(whole.has(row.method)){
        const scope=earlierWhole.get(ref)||new Set();
        for(const p of row.positions)scope.add(p);
        earlierWhole.set(ref,scope);
      }
    }
    report.passes.push(stats);
  }
  const byBook=Map.groupBy(report.candidates,row=>row.bookId),notes=Map.groupBy(report.notes,row=>row.bookId);
  for(const bookId of Object.keys(first.books)){
    const rows=byBook.get(bookId)||[];
    report.books[bookId]={groups:rows.length,words:rows.reduce((total,row)=>total+row.spans.length,0),
      implicit:notes.get(bookId)?.length||0};
  }
  return report;
}

if(require.main===module){
  const [output,...args]=process.argv.slice(2);
  if(!output||!args.length||args.some(arg=>!arg.includes('=')))throw Error('Expected output and pass-name=filename pairs');
  const stages=args.map(arg=>{
    const split=arg.indexOf('='),name=arg.slice(0,split),bytes=fs.readFileSync(arg.slice(split+1));
    return {name,checksum:createHash('sha256').update(bytes).digest('hex'),evidence:JSON.parse(bytes)};
  });
  const report=merge(stages);
  fs.writeFileSync(output,JSON.stringify(report)+'\n');
  console.log(JSON.stringify(report.passes));
}
module.exports={merge};
