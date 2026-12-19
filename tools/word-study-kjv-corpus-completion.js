'use strict';

const {createHash}=require('node:crypto');
const {tokens}=require('./audit-word-study-corpus');
const {projectKjvClauses}=require('./word-study-kjv-convergence');
const {wholeWordGroups,conflict}=require('./word-study-extension-evidence');

const hash=value=>createHash('sha256').update(value).digest('hex');
const spellings=new Map([
  ['Cæsarea','Cesarea'],['Cæsar','Cesar'],['Judæa','Judea'],['Galilæans','Galileans'],
  ['Zacchæus','Zaccheus'],['Arimathæa','Arimathea'],
  ['Caesarea','Cesarea'],['Caesar','Cesar'],['Judaea','Judea'],
  ['Galilaeans','Galileans'],['Zacchaeus','Zaccheus'],['Arimathaea','Arimathea'],
  ['instructers','instructors'],['Maran-atha','Maranatha'],
  ['can not','cannot'],['Can not','Cannot']
]);
const typography=/\b(?:Cæsarea|Cæsar|Caesarea|Caesar|Judæa|Judaea|Galilæans|Galilaeans|Zacchæus|Zacchaeus|Arimathæa|Arimathaea|instructers|Maran-atha|can not|Can not)\b|[\u00e6\u00c6\u2013\u2018\u2019]|\bLORD(?= said unto my Lord)/g;

function spellingFrame(text,editorial=false,morphological=false){
  let value='',start=0;
  const boundaries=new Map([[0,0]]);
  const append=(from,to)=>{
    for(let i=from;i<to;i++){
      value+=text[i];
      boundaries.set(value.length,i+1);
    }
  };
  const equivalents=new Map([['what soever','whatsoever'],['What soever','Whatsoever'],['Where unto','Whereunto'],['Where in','Wherein'],['evil doer','evildoer'],['Hymenaeus','Hymeneus']]);
  const extra=morphological?[['where unto','whereunto'],['where in','wherein'],['where of','whereof'],['where by','whereby'],['here in','herein'],['cloke','cloak'],['shew','show'],['shewed','showed'],['sheweth','showeth'],['throughly','thoroughly']]:[];
  for(const [from,to] of extra)equivalents.set(from,to);
  const pattern=editorial?new RegExp(typography.source+'|\\b(?:what soever|What soever|Where unto|Where in|evil doer|Hymenaeus'+(extra.length?'|'+extra.map(([word])=>word).join('|'):'')+')\\b','g'):typography;
  for(const match of text.matchAll(pattern)){
    const [word]=match;
    append(start,match.index);
    value+=spellings.get(word)||(editorial&&equivalents.get(word))||({'æ':'ae','Æ':'Ae','–':'-','‘':"'",'’':"'",'LORD':'Lord'})[word];
    start=match.index+word.length;
    boundaries.set(value.length,start);
  }
  append(start,text.length);
  return {value,boundaries};
}

function projectKjvHistoricalSpelling(source,target,groups){
  const a=spellingFrame(source),b=spellingFrame(target);
  if(a.value!==b.value) return projectKjvClauses(source,target,groups);
  const offsets=new Map([...a.boundaries].map(([normalized,original])=>[original,normalized]));
  return wholeWordGroups(target,wholeWordGroups(source,groups).flatMap(([spans,positions])=>{
    const mapped=spans.map(([start,end])=>[b.boundaries.get(offsets.get(start)),b.boundaries.get(offsets.get(end))]);
    return mapped.every(([left,right])=>Number.isInteger(left)&&Number.isInteger(right)&&left<right)?[[mapped,positions]]:[];
  }));
}

function projectKjvMixedEditorial(source,target,groups,morphological=false){
  const previous=projectKjvHistoricalSpelling(source,target,groups);
  const a=spellingFrame(source,true,morphological), b=spellingFrame(target,true,morphological);
  if(a.value===source&&b.value===target) return previous;
  const offsets=new Map([...a.boundaries].map(([normalized,original])=>[original,normalized]));
  const remap=(rows,get)=>rows.flatMap(([spans,positions])=>{
    const mapped=spans.map(([start,end])=>[get(start),get(end)]);
    return mapped.every(([left,right])=>Number.isInteger(left)&&Number.isInteger(right)&&left<right)?[[mapped,positions]]:[];
  });
  const normalized=remap(wholeWordGroups(source,groups),offset=>offsets.get(offset));
  const projected=a.value===b.value?normalized:projectKjvClauses(a.value,b.value,normalized);
  const extra=wholeWordGroups(target,remap(projected,offset=>b.boundaries.get(offset)));
  return previous.concat(extra.filter(group=>!previous.some(older=>conflict(older,group))));
}

// Compare the lexical phrase separately from grammatical English added around
// the same native owner. Only the independently matched core is published.
function coreFrame(text,spans,kind){
  if(!spans.length) return null;
  const [start,end]=[spans[0][0],spans.at(-1)[1]];
  const lower=value=>value.toLowerCase().trim().replace(/\s+/g,' ');
  const phrase=lower(text.slice(start,end));
  if(phrase!==spans.map(([a,b])=>lower(text.slice(a,b))).join(' ')||
    !/^[a-z]+(?: [a-z]+){0,4}$/.test(phrase)) return null;
  const prefix=(kind==='noun'?
    /^(?:(?:out of|unto|upon|from|with|into|of|to|in|on|by|for)\s+)?(?:(?:the|a|an)\s+)?/i:
    /^(?:(?:and|then)\s+)?(?:(?:he|she|they|thou)\s+)?/i).exec(text.slice(start,end))[0];
  const left=start+prefix.length;
  const core=lower(text.slice(left,end));
  if(!/[a-z]{3}/.test(core)||/\b(?:not|but|if|only|no|none|never|neither|nor|unless|without|except)\b/.test(core)) return null;
  return {core,span:[left,end],prefix:lower(prefix)};
}

function wordCounts(text){
  const result=new Map(),words=tokens(text).map(word=>word.term);
  for(let i=0;i<words.length;i++) for(let j=i+1;j<=Math.min(i+5,words.length);j++){
    const phrase=words.slice(i,j).join(' ');
    result.set(phrase,(result.get(phrase)||0)+1);
  }
  return result;
}

function hebrewLexicalCores(text,parsed,sources,records){
  if(!parsed||parsed.reason||!sources.length) return [];
  if(sources.length===1&&[text,sources[0].text].some(line=>/\b(?:not|no|never|neither|nor|none|without|unless|except|if|lest|only)\b|["?!\u201c\u201d]/i.test(line))) return [];
  const ks=wordCounts(parsed.text);
  const evidence=sources.map(source=>{
    const positions=new Map(), counts=wordCounts(source.text);
    for(const [spans,owners] of source.groups){
      if(owners.length!==1) continue;
      const native=records[owners[0]];
      const kind=/^[HA](?:[^/]+\/)*N/.test(native?.morphology)?'noun':
        /^[HA](?:[^/]+\/)*V[^/]*[pw][123]/.test(native?.morphology)?'verb':null;
      if(!kind) continue;
      const frame=coreFrame(source.text,spans,kind);
      if(!frame||counts.get(frame.core)!==1) continue;
      const [owner]=owners;
      if(!positions.has(owner)) positions.set(owner,[]);
      positions.get(owner).push(frame);
    }
    return positions;
  });
  const candidates=[];
  for(const tag of parsed.tags){
    if(tag.hebrewIds.length!==1) continue;
    const hits=records.flatMap((record,index)=>{
      if(record.strongsNumber!==tag.hebrewIds[0]) return [];
      const kind=/^[HA](?:[^/]+\/)*N/.test(record.morphology)?'noun':
        /^[HA](?:[^/]+\/)*V[^/]*[pw][123]/.test(record.morphology)?'verb':null;
      if(!kind) return [];
      const phrase=coreFrame(parsed.text,[[tag.start,tag.end]],kind);
      if(!phrase||ks.get(phrase.core)!==1) return [];
      const frames=evidence.map(pos=>pos.get(index));
      if(frames.some(set=>set?.length!==1||set[0].core!==phrase.core||set[0].prefix===phrase.prefix)) return [];
      return [{index,span:phrase.span}];
    });
    if(hits.length===1) candidates.push([[hits[0].span],[hits[0].index]]);
  }
  return projectKjvHistoricalSpelling(parsed.text,text,candidates);
}

function descendantVerseRepair(context,records,prior){
  if(context.translationId!=='kjv'||context.bookId!=='1-john'||context.chapter!==2||context.verse!==5||
    hash(context.verseText)!=='649a25a8a3c43102b1a8adef7342942504789233ea69b5ac8b0a20171f08a05d'||
    hash(JSON.stringify(records.map(r=>[r.tokenIndex,r.surface,r.strongsNumber,r.morphology])))!==
      '95a87b1785a53ea073e864dcbf51f1ef2cb9cd32d575ccc82011ce3015ffce37') return null;
  const text=context.verseText;
  const group=(frame,word,positions)=>{
    const start=text.indexOf(frame)+frame.indexOf(word);
    return [[[start,start+word.length]],positions];
  };
  const remove=[
    group('the love of God','God',[12,13]),
    group('hereby know we','hereby',[15]),
    group('that we are in him','we',[20]),
    group('that we are in him','are',[21]),
    group('we are in him','him',[16])
  ];
  const groups=[
    group('in him verily','him',[9]),
    group('the love of God','of God',[12,13]),
    group('hereby know we','hereby',[15,16]),
    group('that we are in him','we are',[21]),
    group('we are in him','him',[20])
  ];
  const removed=new Set(remove.map(item=>JSON.stringify(item)));
  if(remove.some(item=>!prior.some(old=>JSON.stringify(item)===JSON.stringify(old)))||
    prior.some(old=>!removed.has(JSON.stringify(old))&&groups.some(next=>conflict(old,next)))||
    wholeWordGroups(text,groups).length!==groups.length) return null;
  return {remove,groups};
}


function greekIndependentScopes(text,parsed,aligned,records){
  if(!parsed||parsed.reason||!aligned?.groups.length) return [];
  const grouped=new Map();
  for(const [spans,owners] of aligned.groups){
    const phrase=spans.map(([a,b])=>aligned.text.slice(a,b)).join(' ');
    if(!/^[a-z]+(?: [a-z]+){0,5}$/i.test(phrase)||
      phrase!==aligned.text.slice(spans[0][0],spans.at(-1)[1])) continue;
    const key=spellingFrame(phrase).value.toLowerCase();
    if(!grouped.has(key)) grouped.set(key,[]);
    grouped.get(key).push(owners);
  }
  const english=wordCounts(spellingFrame(parsed.text).value);
  const external=wordCounts(spellingFrame(aligned.text).value);
  const verified=parsed.tags.flatMap(tag=>{
    const phrase=spellingFrame(parsed.text.slice(tag.start,tag.end)).value.toLowerCase();
    if(!tag.ids.length||english.get(phrase)!==1||external.get(phrase)!==1) return [];
    const found=grouped.get(phrase);
    if(found?.length!==1||found[0].length!==tag.ids.length||
      !found[0].every((position,i)=>records[position]?.strongsNumber===tag.ids[i])) return [];
    return [[[[tag.start,tag.end]],found[0]]];
  });
  return projectKjvHistoricalSpelling(parsed.text,text,verified);
}

module.exports={projectKjvHistoricalSpelling,projectKjvMixedEditorial,hebrewLexicalCores,descendantVerseRepair,greekIndependentScopes};
