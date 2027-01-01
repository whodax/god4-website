'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const canon=require('../js/bible/canon');
const {form}=require('./word-study-berean');

const alternateCodes={'1SA':'SA1','2SA':'SA2','1KI':'KI1','2KI':'KI2','1CH':'CH1','2CH':'CH2',EZK:'EZE',JON:'JNA',NAM:'NAH'};
const bookCodes=new Map(canon.sourceBooks('kjv').map(([code,book])=>[book,[code,alternateCodes[code]||code]]));
const tableName='OET-LV_OT_word_table.tsv';
const lexical=/^[a-z]+(?:['’-][a-z]+)*(?:\/[a-z]+(?:['’-][a-z]+)*){0,4}$/i;
const readJSON=file=>JSON.parse(fs.readFileSync(file,'utf8'));

function readSource(directory){
  const manifest=readJSON(path.join(directory,'manifest.json'));
  assert.deepEqual(manifest,require('../docs/shell-105-kjv-oet-sources.json'),'Unverified OET source set');
  function file(name){
    const bytes=fs.readFileSync(path.join(directory,name)), pin=manifest.files[name];
    assert.equal(bytes.length,pin.bytes,name);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),pin.sha256,name);
    return bytes;
  }
  const version=JSON.parse(file('version.json')).version;
  file('LICENSE');
  const table=file(tableName), columns=table.subarray(0,table.indexOf(10)).toString('utf8').replace(/\r$/,'').split('\t');
  const fields=['Ref','RowType','Strongs','Morphology','NoCantillations','ContextualMorphemeGlosses','ContextualWordGloss','Role','Nesting'];
  const keys=Object.fromEntries(fields.map(name=>[name,columns.indexOf(name)]));
  assert.ok(Object.values(keys).every(index=>index>=0),'Unexpected OET table schema');
  const offsets=new Map();
  let activeCode, index=1;
  for(let line=table.indexOf(10)+1;line<table.length;index++){
    const end=table.indexOf(10,line);
    assert.ok(end>=0,'Incomplete OET table row');
    const code=table.toString('ascii',line,line+3);
    if(code!==activeCode){
      if(activeCode)offsets.get(activeCode).end=line;
      assert.match(code,/^[A-Z0-9]{3}$/);
      assert.ok(!offsets.has(code),'OET table books are not contiguous');
      offsets.set(code,{start:line,index});
      activeCode=code;
    }
    line=end+1;
  }
  offsets.get(activeCode).end=table.length;
  assert.equal(offsets.size,39);
  const stats={sourceVerses:0,exactVerses:0,shiftedVerses:0,positionedTerms:0,hebrewWords:0,aramaicWords:0};
  let book, bookRows, english;
  function loadBook(bookId){
    book=bookId;
    const [osis,code]=bookCodes.get(book), {start,end,index}=offsets.get(code)||{};
    assert.ok(end>start,'OET table is missing '+book+' ('+code+')');
    bookRows=new Map();
    for(const [line,record] of table.subarray(start,end).toString('utf8').split(/\r?\n/).entries()){
      if(!record)continue;
      const row=record.split('\t'), ref=row[keys.Ref];
      const [,chapter,verse,ordinal]=/^[A-Z0-9]{3}_(\d+):(\d+)w(\d+)$/.exec(ref)||[];
      const type=row[keys.RowType];
      if(!ordinal||type==='seg'||type==='note')continue;
      assert.equal(row.length,columns.length,'OET word row '+(index+line));
      const local=chapter+':'+verse;
      const rows=bookRows.get(local)||[];
      const native=row[keys.NoCantillations].split(',');
      const morph=row[keys.Morphology].split(',');
      const numbers=row[keys.Strongs].split(',').flatMap(term=>/^\d+(?: [a-z]+)?$/i.test(term)?['H'+parseInt(term,10)]:[]);
      rows.push({id:index+line,ordinal:Number(ordinal),type,language:type.startsWith('A')?'aramaic':'hebrew',
        native:native.map(part=>form(part,'hebrew')),morph,numbers,gloss:row[keys.ContextualMorphemeGlosses].split(','),
        wordGloss:row[keys.ContextualWordGloss],role:row[keys.Role],nesting:row[keys.Nesting]});
      bookRows.set(local,rows);
    }
    english=verseText(file('OET-LV_'+code+'.ESFM').toString('utf8'),osis);
  }
  function forVerse(context,records){
    if(book!==context.bookId)loadBook(context.bookId);
    if(!records.length||records.some(record=>record.status!=='authoritative'||record.sameVerseAlternate||record.adjacentReference))return null;
    const ref=offset=>context.chapter+':'+(context.verse+offset);
    if(english.has(ref(0)))stats.sourceVerses++;
    const offsets=records.length>=4?[0,-1,1]:[0];
    const candidates=offsets.filter(offset=>english.has(ref(offset))&&sameWitness(bookRows.get(ref(offset)),records));
    if(candidates.length!==1)return null;
    const [offset]=candidates, native=bookRows.get(ref(offset));
    const positions=new Map(native.map((row,i)=>[row.id,i]));
    const printed=english.get(ref(offset));
    const terms=printed.map(({term,id})=>positions.has(id)?term:null);
    const indices=new Map();
    for(const [i,{id}] of printed.entries())if(terms[i]){
      const position=positions.get(id), group=indices.get(position)||[];
      group.push(i);
      indices.set(position,group);
    }
    if(!indices.size)return null;
    stats.exactVerses++;
    if(offset)stats.shiftedVerses++;
    for(const row of native)stats[row.language+'Words']++;
    stats.positionedTerms+=terms.filter(Boolean).length;
    const groups=[...indices].map(([position,indices])=>({positions:[position],indices}));
    return {id:'oet',terms,groups,printed,native,ref:ref(offset)};
  }
  return {revision:manifest.revision,version,stats,forVerse};
}

function sameWitness(native,records){
  return native?.length===records.length&&native.every((row,i)=>{
    const record=records[i], pieces=record.surface.split('/').map(part=>form(part,'hebrew'));
    return row.ordinal===i+1&&row.language===record.language&&pieces.length===row.native.length&&
      pieces.every((piece,index)=>piece===row.native[index])&&
      record.morphology.slice(1)===row.morph.join('/')&&(!row.numbers.length||row.numbers.includes(record.strongsNumber));
  });
}

function verseText(source,code){
  assert.ok(source.startsWith('\\id '+code+'\n')||source.startsWith('\\id '+code+'\r\n'),'Unexpected OET book header');
  const verses=new Map();
  let chapter;
  for(const line of source.split(/\r?\n/)){
    const c=/^\\c (\d+)$/.exec(line);
    if(c){chapter=Number(c[1]);continue;}
    const v=/^\\v (\d+) (.+)$/.exec(line);
    if(!v||!chapter)continue;
    const ref=chapter+':'+v[1];
    assert.ok(!verses.has(ref),'Duplicate OET verse '+code+' '+ref);
    verses.set(ref,printedWords(v[2]));
  }
  return verses;
}

function printedWords(text){
  const cleaned=text.replace(/\\(f|fe|x)\s.*?\\\1\*/g,'').replace(/\\(?:nd|wj|bdit|it|em)\*?\s*/g,'');
  const words=[];
  let hidden=null;
  for(const match of cleaned.matchAll(/\\(add|untr|sup)(\*|\s+)|([\p{L}][\p{L}'’/\[\]-]*)(?:¦(\d+))?|([.!?:;,])/gu)){
    const [,marker,edge,printed,id,punctuation]=match;
    if(marker){hidden=edge==='*'?null:marker;continue;}
    if(punctuation){
      if(words.length&&/[.!?:;]/.test(punctuation))words[words.length-1].boundary=true;
      continue;
    }
    if(hidden==='untr')continue;
    words.push({term:!hidden&&id&&lexical.test(printed)?printed.toLowerCase():null,
      id:id?Number(id):null,added:hidden==='add',text:printed});
  }
  return words;
}

module.exports={readSource,printedWords,sameWitness};
