'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {run}=require('./audit-word-study-corpus');
const canon=require('../js/bible/canon');
const pins=require('../docs/shell-100-kjv-review-publication.json').checksums;

const destination=path.resolve(__dirname,'../data/word-study/alignment/kjv-reviewed');
const catalogPath='kjv-reviewed';
const key=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const oldBooks=canon.order('kjv').filter(bookId=>canon.book(bookId).testament==='old');
const attachments=new Set(['sequence-affix','sequence-construct','sequence-bound-morpheme']);
const methods=new Set([...attachments,'sequence-scope','sequence-tagged','sequence-repeated','sequence-compound','sequence-particle','sequence-historical','sequence-untagged']);
const sourceNames=new Set(['step','clear','berean','ult','asv']);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const tuple=row=>[row.surface,row.strongsNumber,row.morphology,row.language];

function verifyEvaluation(byVerse){
  const data=require('../docs/shell-101-kjv-ot-evaluation.json');
  for(const [bookId,chapter,verse,english,positions,method] of data.positives){
    const address=key({bookId,chapter,verse});
    if(!byVerse.get(address)?.some(row=>row.english===english&&row.method===method&&JSON.stringify(row.positions)===JSON.stringify(positions)))
      throw Error('Editorial positive missing at '+address+' '+english);
  }
  for(const [bookId,chapter,verse,english,position] of data.negatives){
    const address=key({bookId,chapter,verse});
    if(byVerse.get(address)?.some(row=>row.english.toLowerCase().split(/\s+/).includes(english.toLowerCase())&&
      (position===null||row.positions.includes(position))))
      throw Error('Editorial exclusion returned at '+address+' '+english);
  }
  return {positives:data.positives.length,negatives:data.negatives.length};
}

async function build(reviewCatalog,evidence,checkEvaluation=true){
  assert.deepEqual(Object.keys(evidence.books),oldBooks);
  const byVerse=Map.groupBy(evidence.candidates,key);
  const evaluation=checkEvaluation?verifyEvaluation(byVerse):null;
  const files=new Map();
  for(const [name,expected] of Object.entries(pins)){
    const input=fs.readFileSync(path.join(reviewCatalog,catalogPath,name));
    const canonical=input.toString('utf8').replace(/\r\n/g,'\n');
    if(hash(canonical)!==expected)throw Error('Accepted Shell 100 shard differs at '+name);
    files.set(name,JSON.parse(canonical));
  }
  const index=files.get('index.json').kjv;
  const stats={methods:{},languages:{},books:{},notes:0};
  for(const {bookId} of evidence.candidates)if(!oldBooks.includes(bookId))throw Error('Unexpected Old Testament address '+bookId);
  const notes=require('../docs/shell-101-kjv-ot-implicit.json');
  for(const address of Object.keys(notes))if(!byVerse.has(address))byVerse.set(address,[]);
  await run({reviewCatalog,kjvBooks:new Set(oldBooks),inspectKjvVerse(context,records,alignment,eligible){
    const address=key(context);
    const candidates=byVerse.get(address);
    if(!candidates)return;
    byVerse.delete(address);
    const {bookId,chapter,verse,verseText}=context;
    const file=bookId+'/'+chapter+'.json';
    const chapterRows=files.get(file)||{};
    const witness=records.map(tuple);
    if(!witness.length||records.some((r,i)=>r.status!=='authoritative'||r.tokenIndex!==i||r.sameVerseAlternate||r.adjacentReference||
      !['hebrew','aramaic'].includes(r.language)))throw Error('Unexpected Reader witness in '+address);
    const row=chapterRows[verse]||[verseText,witness,[],[]];
    assert.equal(row[0],verseText,address);
    assert.deepEqual(row[1],witness,address);
    const accepted=(alignment?.groups||[]).map(group=>[group.english.map(span=>[span.start,span.end]),group.original]);
    const available=new Map(eligible.map(w=>[w.start,w]));
    const covering=(start,end)=>accepted.some(([spans])=>spans.some(([a,b])=>a<end&&start<b));
    for(const candidate of candidates){
      const {spans,positions,method,sources,english}=candidate;
      if(!methods.has(method)||!sources.length||new Set(sources).size!==sources.length||sources.some(source=>!sourceNames.has(source))||
        !spans.length||!positions.length||new Set(positions).size!==positions.length||
        positions.some(i=>!Number.isInteger(i)||!witness[i])||
        spans.some(([a,b],i)=>available.get(a)?.end!==b||(i>0&&spans[i-1][1]>a)||covering(a,b))||
        spans.map(([a,b])=>verseText.slice(a,b)).join(' ')!==english)
        throw Error('Scope validation failed at '+address+' '+english);
      if(JSON.stringify(positions.map(i=>witness[i]))!==JSON.stringify(candidate.witness))
        throw Error('Native token identity changed at '+address+' '+english);
      const recent=Object.fromEntries(positions.map(i=>[i,accepted.flatMap(([spans,o])=>o.includes(i)?spans:[])]));
      if(attachments.has(method)?
        positions.length!==1||spans.length!==1||!recent[positions[0]].length:
        positions.some(i=>recent[i].length))
        throw Error('Unverified overlap with earlier ownership at '+address+' '+english);
      const marker=sources.includes('ult')?'ot-sequence-ult':'ot-sequence';
      row[2].push(attachments.has(method)?[spans,positions,marker,null,null,recent]:[spans,positions,marker]);
      accepted.push([spans,positions]);
      for(const [dict,name] of [[stats.methods,method],[stats.languages,witness[positions[0]][3]],[stats.books,bookId]]){
        const count=dict[name]??={groups:0,words:0};
        count.groups++;
        count.words+=spans.length;
      }
    }
    for(const entry of notes[address]||[]){
      const {start,end,word,explanation,morphology,evidence:reference}=entry;
      if(!reference||!explanation||available.get(start)?.end!==end||verseText.slice(start,end)!==word||
        covering(start,end)||morphology.some(([i,form,code])=>witness[i]?.[0]!==form||witness[i]?.[2]!==code))
        throw Error('Implicit rendering no longer fits the exact Reader witness at '+address);
      if(!accepted.length)throw Error('Expected valid original-language context for '+address);
      row[3].push([start,end,'implicit rendering',explanation]);
      stats.notes++;
    }
    chapterRows[verse]=row;
    files.set(file,chapterRows);
    const verses=(index[bookId]??={})[chapter]??=[];
    if(!verses.includes(verse))verses.push(verse);
    verses.sort((a,b)=>a-b);
  }});
  assert.equal(byVerse.size,0,'Unvisited review coordinates');
  return {files,stats,evaluation};
}

if(require.main===module){
  const [baseline,input,report,mode,snapshot]=process.argv.slice(2);
  if(!baseline||!input||!report||!['--write','--check','--snapshot'].includes(mode))
    throw Error('Expected baseline, audit evidence, manifest and --write, --check or --snapshot <fresh directory>');
  const staging=mode==='--snapshot';
  if(staging&&(!snapshot||fs.existsSync(snapshot)))throw Error('An intermediate snapshot needs a fresh directory');
  const output=staging?path.resolve(snapshot,catalogPath):destination;
  build(baseline,json(input),!staging).then(({files,stats,evaluation})=>{
    const checksums={};
    for(const [relative,row] of files){
      const file=path.join(output,relative),bytes=JSON.stringify(row)+'\n';
      if(mode==='--write'||staging){
        fs.mkdirSync(path.dirname(file),{recursive:true});
        if(!fs.existsSync(file)||fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==bytes)fs.writeFileSync(file,bytes);
      }else if(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==bytes)throw Error('Compiled runtime bytes differ at '+relative);
      checksums[relative]=hash(bytes);
    }
    if(staging){
      const folder=path.resolve(snapshot,'kjv-catalog-route');
      fs.mkdirSync(folder,{recursive:true});
      const route=require('./build-kjv-catalog-route').build(files.get('index.json'));
      fs.writeFileSync(path.join(folder,'index.json'),JSON.stringify(route)+'\n');
    }
    fs.writeFileSync(report,JSON.stringify({stats,evaluation,checksums})+'\n');
    console.log(JSON.stringify({methods:stats.methods,languages:stats.languages,notes:stats.notes,evaluation,files:files.size}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports={build};
