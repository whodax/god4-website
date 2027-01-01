'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');

const address=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const width=rows=>rows.reduce((n,row)=>n+row.spans.length,0);
const manual=new Set(['clear','berean','ult']);
const grammar=new Set(['clause-article','clause-conjunction','clause-construct','clause-object',
  'clause-possession','clause-preposition','clause-subject']);

function consolidate(stages){
  if(!stages.length)throw Error('Expected at least one clause source pass');
  const first=stages[0].evidence;
  const report={strategy:'clause',section:'all',books:{},candidates:[],notes:[],protectedCases:first.protectedCases,passes:[]};
  const occurrences=new Map(),nativeScopes=new Map();
  for(const {name,checksum,evidence} of stages){
    assert.equal(evidence.strategy,'clause');
    assert.equal(evidence.section,'all');
    assert.equal(evidence.protectedCases,247);
    assert.deepEqual(Object.keys(evidence.books),Object.keys(first.books));
    const stats={name,checksum,groups:0,words:0,implicit:0,withheldWords:0,withheldNotes:0};
    const thisPass=new Map();
    for(const row of evidence.candidates){
      const ref=address(row);
      const added=nativeScopes.get(ref)||new Set();
      const registered=occurrences.get(ref)||new Set();
      const isGrammar=grammar.has(row.method);
      const unsupportedAnchor=row.proof.some(piece=>piece.source==='asv'&&piece.forced)&&
        !row.proof.some(piece=>manual.has(piece.source))&&
        !row.proof.some(piece=>piece.source==='asv'&&piece.forced&&piece.anchors?.some(([, ,position])=>!added.has(position)));
      const rejectedHead=isGrammar&&row.positions.some(position=>thisPass.get(ref)?.has(position));
      if(unsupportedAnchor||rejectedHead){
        if(!isGrammar){
          const excluded=thisPass.get(ref)||new Set();
          for(const position of row.positions)excluded.add(position);
          thisPass.set(ref,excluded);
        }
        stats.withheldWords+=row.spans.length;
        continue;
      }
      assert.ok(row.spans.every(([start])=>!registered.has(start)),ref+' repeated English occurrence');
      for(const [start] of row.spans)registered.add(start);
      occurrences.set(ref,registered);
      report.candidates.push({...row,pass:name});
      stats.groups++;
      stats.words+=row.spans.length;
    }
    for(const note of evidence.notes){
      const ref=address(note);
      const registered=occurrences.get(ref)||new Set();
      if(registered.has(note.start)||note.morphology.some(([position])=>thisPass.get(ref)?.has(position))){
        stats.withheldNotes++;
        continue;
      }
      registered.add(note.start);
      occurrences.set(ref,registered);
      report.notes.push({...note,pass:name});
      stats.implicit++;
    }
    // Positions newly installed by this stage may help the next pass. They
    // cannot be the sole support for a computed alignment in the next pass.
    for(const row of report.candidates.slice(report.candidates.length-stats.groups)){
      if(grammar.has(row.method))continue;
      const ref=address(row),added=nativeScopes.get(ref)||new Set();
      for(const position of row.positions)added.add(position);
      nativeScopes.set(ref,added);
    }
    report.passes.push(stats);
  }
  for(const book of Object.keys(first.books)){
    const rows=report.candidates.filter(row=>row.bookId===book);
    report.books[book]={groups:rows.length,words:width(rows),implicit:report.notes.filter(row=>row.bookId===book).length};
  }
  return report;
}

if(require.main===module){
  const [output,...inputs]=process.argv.slice(2);
  if(!output||inputs.some(item=>!item.includes('=')))throw Error('Expected output and pass-name=filename entries');
  const stages=inputs.map(input=>{
    const at=input.indexOf('=');
    const content=fs.readFileSync(input.slice(at+1));
    return {name:input.slice(0,at),checksum:createHash('sha256').update(content).digest('hex'),evidence:JSON.parse(content)};
  });
  const result=consolidate(stages);
  fs.writeFileSync(output,JSON.stringify(result)+'\n');
  console.log(JSON.stringify(result.passes));
}
module.exports={consolidate};
