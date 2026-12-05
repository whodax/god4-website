'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const canon=require('../js/bible/canon');
const {form}=require('./word-study-berean');

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const normalized=word=>word.toLowerCase();
const same=(a,b)=>a.length===b.length&&a.every((value,i)=>value===b[i]);
const bookNumbers=new Map(canon.order('kjv').slice(0,39).map((book,i)=>[book,String(i+1).padStart(2,'0')]));
const codeByBook=new Map(canon.sourceBooks('kjv').map(([code,book])=>[book,code]));
const layout=/^(?:q\d?|m|p|pi\d?|li\d?|nb|mi|b|pc|pr|cls)$/;

function usfm(text){
  const chapters={};
  let chapter,verse;
  for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
    const chapterMark=/^\\c (\d+)/.exec(line);
    if(chapterMark){chapter=chapters[chapterMark[1]]={};verse=null;continue;}
    if(!chapter)continue;
    const verseMark=/^\\v (\d+)(?:-\d+)?\s*(.*)/.exec(line);
    if(verseMark){verse=chapter[verseMark[1]]=[verseMark[2]];continue;}
    const marker=/^\\([a-z]\d?)(?:\s+|$)(.*)/.exec(line);
    if(marker){
      if(!layout.test(marker[1]))verse=null;
      else if(verse&&marker[2])verse.push(marker[2]);
    }else if(verse&&line.trim())verse.push(line);
  }
  return chapters;
}

function editionTokens(chapters,tokenize){
  const verses=new Map(),index=[];
  for(const [chapter,rows] of Object.entries(chapters)){
    const lines=[];
    for(const [verse,parts] of Object.entries(rows)){
      const text=parts.join(' ').replace(/\\(?:f|x)\s[\s\S]*?\\(?:f|x)\*/g,'').replace(/\\[a-z0-9]+\*?/gi,'');
      const terms=tokenize(text);
      if(!terms.length)continue;
      verses.set(chapter+':'+verse,terms);
      lines.push(verse+':'+terms.join(' '));
    }
    if(lines.length)index.push(chapter+':'+sha(lines.join('\n')));
  }
  return {verses,fingerprint:sha(index.join('\n'))};
}

function targetSlots(terms,reader,tokenize){
  const wordTokens=reader.map(word=>tokenize(word.displayWord||word.term).map(normalized));
  if(!same(terms.map(normalized),wordTokens.flat()))return null;
  return wordTokens.flatMap((pieces,i)=>pieces.map(()=>pieces.length===1?i:null));
}

function sourcePosition(key,identity,prefix,records,structure){
  if(!key?.startsWith(prefix)||!/^\d{12}$/.test(key)||!/^\d+[a-z]*$/i.test(identity))return null;
  const nativeOrdinal=Number(key.slice(8,11)),morpheme=Number(key.at(-1));
  if(!morpheme)return null;
  const p=nativeOrdinal-1, record=records[p], trusted=structure.trusted[p];
  const part=trusted?.parts[morpheme-1];
  if(!trusted?.exact||record?.tokenIndex!==p||record.strongsNumber!=='H'+Number(/^\d+/.exec(identity)[0])||
    !part||part[4]!==identity||!/^([NAVD]|T[nr]|P[demif])/.test(part[2])||
    !same(record.surface.split('/').map(piece=>form(piece,'hebrew')),trusted.parts.map(item=>form(item[0],'hebrew'))))return null;
  return p;
}

function readSource(directory,editionDirectory){
  const pin=require('../docs/shell-105-kjv-cpb-sources.json');
  function file(root,name){
    const raw=fs.readFileSync(path.join(root,name));
    assert.equal(sha(raw),pin.files[name],name);
    return raw;
  }
  const read=(root,name)=>JSON.parse(file(root,name));
  const books=read(directory,'manifest.json');
  file(directory,'tokenize.mjs');
  const {tokenize,TOKENIZER_VERSION}=require(path.resolve(directory,'tokenize.mjs'));
  assert.equal(TOKENIZER_VERSION,books.tokenizer_version);
  assert.equal(books.text_fp_version,1);
  const spine=read(directory,'_source.json');
  const edition=books.languages.eng.editions.eng_cpb;
  const map=read(directory,edition.verse_map).map;
  const stats={fingerprintedBooks:0,exactReaderVerses:0,differentReaderVerses:0,completeNativeVerses:0,checkedCandidates:0};
  let active;
  function loadBook(bookId){
    const code=codeByBook.get(bookId);
    const {usfmFile,part,patches,fingerprint}=pin.books[code];
    const chapters=usfm(file(editionDirectory,'usfm/'+usfmFile).toString('utf8'));
    for(const name of patches){
      const data=read(editionDirectory,'helloao/'+name).chapter;
      chapters[data.number]=Object.fromEntries(data.content.filter(row=>row.type==='verse').map(row=>
        [row.number,[row.content.map(piece=>typeof piece==='string'?piece:piece.text??(piece.lineBreak?' ':'')).join('')]]));
    }
    const parsed=editionTokens(chapters,tokenize);
    assert.equal(parsed.fingerprint,fingerprint,code);
    assert.equal(code+'_'+fingerprint.slice(0,8),part,code);
    stats.fingerprintedBooks++;
    const keys=read(directory,code+'_keys.json'),lexemes=read(directory,code+'_lexemes.json'),refs=Object.keys(keys);
    assert.deepEqual(Object.keys(lexemes),refs,code);
    assert.equal(pin.files[code+'_keys.json'],spine.books[code].keys_sha256,code);
    assert.equal(pin.files[code+'_lexemes.json'],spine.books[code].sha256,code);
    const links=read(directory,part+'.json'),meta=read(directory,part+'.meta.json');
    assert.ok([links,meta.method,meta.conf,meta.contested,meta.rule].every(rows=>rows.length===refs.length),code);
    const indices=new Map();
    for(const [i,ref] of refs.entries()){
      const target=map[ref]||ref;
      if(!/^\w{3} \d+:\d+$/.test(target)||!target.startsWith(code+' '))continue;
      const cv=target.slice(4);
      indices.set(cv,indices.has(cv)?null:i);
    }
    return {bookId,parsed,keys,lexemes,refs,links,meta,indices};
  }
  function forVerse({bookId,chapter,verse},reader,records,structure){
    if(active?.bookId!==bookId)active=loadBook(bookId);
    const cv=chapter+':'+verse,i=active.indices.get(cv), terms=active.parsed.verses.get(cv);
    if(i==null||!terms)return [];
    const slots=targetSlots(terms,reader,tokenize);
    if(!slots){stats.differentReaderVerses++;return [];}
    stats.exactReaderVerses++;
    if(!structure?.completeWitness)return [];
    stats.completeNativeVerses++;
    const ref=active.refs[i], [,c,v]=/ (\d+):(\d+)$/.exec(ref);
    const prefix=bookNumbers.get(bookId)+c.padStart(3,'0')+v.padStart(3,'0');
    const {meta}=active;
    const hits=[];
    const disagreements=new Set(meta.contested[i].split(' ').map(term=>term.split(':')[0]));
    const extensions=new Map(meta.rule[i].split(' ').filter(Boolean).map(term=>{
      const [ordinal,...rule]=term.split(':');
      return [ordinal,rule.join(':').split('+').map(item=>Number(item.split(':')[1]))];
    }));
    for(const [j,link] of active.links[i].split(' ').entries()){
      const match=/^(\d+):(\d+)(?:-(\d+))?$/.exec(link);
      if(!match||disagreements.has(match[1]))continue;
      const [,ordinal,start,end=start]=match;
      const method=meta.method[i][j], confidence=Number(meta.conf[i][j]);
      if(!/^[EGx]$/.test(method)||confidence<2||Number(end)-Number(start)>8)continue;
      const wide=method==='x'?extensions.get(ordinal):[];
      if(!wide||wide.some(value=>!Number.isInteger(value)))continue;
      const indices=Array.from({length:Number(end)-Number(start)+1},(_,k)=>Number(start)+k).filter(k=>!wide.includes(k));
      const english=indices.map(k=>slots[k]);
      if(!english.length||english.some((k,n)=>k==null||reader[k].blocked||n&&k!==english[n-1]+1))continue;
      const key=active.keys[ref][ordinal],identity=active.lexemes[ref][ordinal];
      const p=sourcePosition(key,identity,prefix,records,structure);
      if(p==null)continue;
      hits.push({p,english,indices,key,confidence,method,terms:indices.map(k=>terms[k]),editionRef:cv,sourceRef:ref});
    }
    stats.checkedCandidates+=hits.length;
    return hits;
  }
  return {forVerse,stats,revision:pin.revision};
}

module.exports={readSource,usfm,editionTokens,targetSlots,sourcePosition};
