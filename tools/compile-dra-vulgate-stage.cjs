'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {performance}=require('node:perf_hooks');
const {loadBibleLibrary}=require('./audit-word-study-coverage');
const {runtime,tokens}=require('./audit-word-study-corpus');
const {hash}=require('./build-word-study-chapter-packages.cjs');
const pins=require('./dra-vulgate-batch-pins.json');
const referenceOverrides=require('./dra-vulgate-reference-overrides.json');

function ordinals(value){
 if(!value)return [];
 const out=value.split(',').flatMap(item=>{
  assert.match(item,/^\d+(?:-\d+)?$/);
  const [start,end=start]=item.split('-').map(Number);
  assert.ok(end>=start&&end-start<120);
  return Array.from({length:end-start+1},(_,i)=>start+i);
 });
 assert.equal(new Set(out).size,out.length);
 return out.sort((a,b)=>a-b);
}

function decisions(filename){
 const verses=new Map();
 let current;
 for(const [index,raw] of fs.readFileSync(filename,'utf8').trim().split(/\r?\n/).entries()){
  const line=raw.trim();
  if(!line||line.startsWith('#'))continue;
  const heading=/^\[([\w-]+) (\d+):(\d+)\]$/.exec(line);
  if(heading){
   const key=heading.slice(1).join(':');
   assert.ok(!verses.has(key),'Repeated decision verse '+key);
   current=[];verses.set(key,current);
  }else{
   assert.ok(current,'Missing verse header');
   const fields=line.split('|');
   assert.equal(fields.length,4,'Decision line '+(index+1));
   const [english,original,disposition,definition]=fields;
   assert.ok(['literal','implicit','interpretive'].includes(disposition)&&definition.trim());
   const positions=ordinals(original);
   assert.equal(Boolean(positions.length),disposition==='literal','Unlinked explanations must have no Latin gold');
   current.push({english:ordinals(english),positions,disposition,definition});
  }
 }
 return verses;
}

function mapWitnessRows(rows){
 const coordinates=new Map(rows.map(row=>[row.bookId+':'+row.chapter+':'+row.verse,row]));
 const assigned=new Set();
 // A Reader verse can start inside the preceding witness verse without
 // having its own witness address. Never register it as a Latin source.
 const targets=rows.flatMap(row=>{
  const key=row.bookId+':'+row.chapter+':'+row.verse;
  const next=row.bookId+':'+row.chapter+':'+(row.verse+1);
  // A split earlier in the chapter can shift the final complete verse
  // into a Reader-only address. Require an unbroken, exhaustive chain.
  const start=referenceOverrides[next]?.shiftedAfterSplit;
  if(start!==undefined){
   assert.ok(!coordinates.has(next)&&Number.isInteger(start)&&start>0&&start<row.verse,next);
   const prefix=row.bookId+':'+row.chapter+':';
   for(let n=start;n<=row.verse;n++){
    const source=coordinates.get(prefix+n);
    assert.ok(source?.matchingReaderAddress,prefix+n);
    const address=row.chapter+':'+n;
    const moved=referenceOverrides[prefix+(n+1)]?.parts;
    let offset=0;
    if(n===start){
     const first=referenceOverrides[prefix+n]?.parts;
     offset=first?.[0]?.[2];
     assert.ok(Number.isInteger(offset)&&offset>0&&offset<source.tokens.length,next);
     assert.deepEqual(first,[[address,0,offset]]);
    }
    assert.deepEqual(moved,[[address,offset,source.tokens.length]]);
   }
   return [row,{...row,verse:row.verse+1,matchingReaderAddress:true}];
  }
  if(!referenceOverrides[next]?.splitFromPrevious)return [row];
  assert.ok(!coordinates.has(next)&&referenceOverrides[key],next);
  const parts=referenceOverrides[next].parts;
  assert.ok(parts.length===1&&parts[0][0]===row.chapter+':'+row.verse,next);
  assert.equal(parts[0][1],referenceOverrides[key].parts.at(-1)[2],next);
  assert.equal(parts[0][2],row.tokens.length,next);
  return [row,{...row,verse:row.verse+1,matchingReaderAddress:true}];
 });
 return targets.map(row=>{
  const key=row.bookId+':'+row.chapter+':'+row.verse,override=referenceOverrides[key];
  if(!override)return row;
  assert.ok(override.parts.length&&override.evidence,key);
  const tokens=[],witnessParts=[];
  let text='';
  for(const [address,first,stop] of override.parts){
   const source=coordinates.get(row.bookId+':'+address);
   assert.ok(source&&Number.isInteger(first)&&Number.isInteger(stop)&&first>=0&&stop>first&&stop<=source.tokens.length,key);
   assert.ok(!source.matchingReaderAddress||referenceOverrides[row.bookId+':'+address],'A mapped Latin verse cannot also be served at its default Reader address');
   const originalStart=source.tokens[first].start,originalEnd=source.tokens[stop-1].end;
   if(text)text+=' ';
   const offset=text.length-originalStart;
   text+=source.text.slice(originalStart,originalEnd);
   witnessParts.push([source.sourceRef,first,stop-first]);
   for(const token of source.tokens.slice(first,stop)){
    const owner=row.bookId+':'+address+':'+token.i;
    assert.ok(!assigned.has(owner),'A displaced Latin token belongs to two Reader verses '+owner);
    assigned.add(owner);
    tokens.push({...token,i:tokens.length,start:token.start+offset,end:token.end+offset});
   }
  }
  const parts=witnessParts.map(([ref])=>ref);
  const [book,chapter,verse]=parts[0],last=parts.at(-1);
  const sourceRef=parts.length===1?parts[0]:[book,chapter,verse+'–'+(last[1]===chapter?last[2]:last[1]+':'+last[2])];
  return {...row,sourceRef,witnessParts,text,textSha256:hash(text),tokens};
 });
}

function validateVerse(text,witness,annotation,engine){
 const english=tokens(text),englishOwnership=new Set(),latinOwnership=new Set();
 const annotations=annotation.map(a=>{
  assert.ok(a.english.length&&a.english.every(i=>english[i]));
  assert.ok(a.positions.every(i=>witness.tokens[i]?.i===i&&
    witness.text.slice(witness.tokens[i].start,witness.tokens[i].end)===witness.tokens[i].surface));
  for(const i of a.english){assert.ok(!englishOwnership.has(i),'Overlapping English ownership '+i);englishOwnership.add(i);}
  for(const i of a.positions){assert.ok(!latinOwnership.has(i),'Separate groups claim the same Latin token '+i);latinOwnership.add(i);}
  return {...a,english:a.english.map(i=>[english[i].start,english[i].end]),
    rendering:a.english.map(i=>english[i].displayWord).join(' ')};
 });
 assert.equal(englishOwnership.size,english.length,'An eligible occurrence lacks an adjudication');
 const alignment={status:'available',groups:annotations.filter(a=>a.disposition==='literal').map(a=>({
  english:a.english.map(([start,end])=>({start,end})),original:a.positions
 }))};
 for(const a of annotations){
  for(const [start,end] of a.english){
   const match=engine.matchingGroups(alignment,{start,end});
   assert.equal(hash(Array.from(match.flatMap(g=>g.original))),hash(a.positions));
  }
  for(const tokenIndex of a.positions){
   const actual=Array.from(engine.matchingGroups(alignment,{tokenIndex}).flatMap(g=>g.english),s=>[s.start,s.end]);
   assert.deepEqual(actual,a.english);
  }
 }
 return {text,englishSha256:hash(text),nativeSha256:witness.textSha256,sourceRef:witness.sourceRef,
  latinText:witness.text,tokens:witness.tokens,annotations,...(witness.witnessParts?{witnessParts:witness.witnessParts}:{})};
}

function compile(root,files,{allowPartial=false}={}){
 const st=performance.now();
 const onlyScratch=path.resolve('.shell-111');
 assert.ok(path.resolve(root).startsWith(onlyScratch+path.sep),'Stage Latin-first work outside deployable assets');
 const bible=loadBibleLibrary('dra.js','draLibrary'),engine=runtime();
 const map=new Map(),books=new Set();
 for(const file of files)for(const [key,item] of decisions(file)){
  assert.ok(!map.has(key));map.set(key,item);books.add(key.split(':')[0]);
 }
 assert.ok(books.size);
 const reference=JSON.parse(fs.readFileSync(path.join(root,'reference-reconciliation.json')));
 const bytes=fs.readFileSync(path.join(root,'clementine.jsonl'));
 assert.equal(reference.sourceSha256,pins.sourceSha256);
 assert.equal(reference.witnessManifestSha256,pins.witnessManifestSha256);
 assert.equal(hash(bytes),pins.witnessManifestSha256);
 // Map witness positions before limiting output to Reader addresses.
 const rows=mapWitnessRows(bytes.toString().trim().split('\n').flatMap(line=>{
  const r=JSON.parse(line);return books.has(r.bookId)?[r]:[];
 })).filter(row=>row.matchingReaderAddress);
 const report={edition:pins.edition,witness:pins.witness,sourceSha256:pins.sourceSha256,books:{},
  completedScratchBooks:[],independentHumanApprovals:0,publishedRuntimeOccurrences:0};
 let seen=0;
 for(const bookId of books){
  const result={chapters:{},literal:0,implicit:0,interpretive:0,eligible:0,verses:0,unresolved:0};
  for(const r of rows.filter(v=>v.bookId===bookId)){
   const key=r.chapter+':'+r.verse, expected=pins.books[bookId]?.[key], decisions=map.get(bookId+':'+key);
   if(!decisions&&allowPartial)continue;
   const text=bible[bookId]?.[r.chapter]?.verses[r.verse-1];
   assert.ok(text&&expected&&decisions,bookId+':'+key);
   assert.equal(hash(text),expected.english);assert.equal(hash(r.text),expected.latin);
   assert.deepEqual(r.witnessParts,expected.witnessParts);
   let v;
   try{v=validateVerse(text,r,decisions,engine);}catch(error){throw Error(bookId+':'+key+' '+error.message,{cause:error});}
   (result.chapters[r.chapter]??={})[r.verse]=v;
   for(const a of v.annotations){result[a.disposition]+=a.english.length;result.eligible+=a.english.length;}
   result.verses++;seen++;
  }
  const installed=Object.values(bible[bookId]).filter(chapter=>Array.isArray(chapter?.verses));
  const allVerses=installed.flatMap(chapter=>chapter.verses);
  if(!allowPartial)assert.equal(result.verses,allVerses.length);
  result.unresolved=allVerses.reduce((count,text)=>count+tokens(text).length,0)-result.eligible;
  const {chapters,...counts}=result;
  const body=JSON.stringify({...result,edition:pins.edition,witness:pins.witness,bookId},null,2)+'\n';
  fs.writeFileSync(path.join(root,bookId+'-latin-stage.json'),body);
  report.books[bookId]={...counts,chapters:Object.keys(chapters).length,sha256:hash(body)};
  if(!result.unresolved)report.completedScratchBooks.push(bookId);
 }
 assert.equal(seen,map.size);
 report.elapsedMs=Math.round(performance.now()-st);
 fs.writeFileSync(path.join(root,'stage-compilation.json'),JSON.stringify(report,null,2)+'\n');
 console.log(report);
}
if(require.main===module)compile(process.argv[2],process.argv.slice(3).filter(arg=>arg!=='--partial'),{allowPartial:process.argv.includes('--partial')});
module.exports={compile,decisions,validateVerse,mapWitnessRows};
