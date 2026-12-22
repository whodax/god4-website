'use strict';

const {wholeWordGroups}=require('./word-study-extension-evidence');
const {projectExactTypography}=require('./audit-kjv-expansion');
const {readOriginal,readAlignment,positionedVerse,manuscriptMatches}=require('./import-web-alignment');
const {morphology,form}=require('./word-study-berean');
const {tokens}=require('./audit-word-study-corpus');

// An edge survives only if it belongs to every maximum ordered matching.
// Position uniqueness by itself is insufficient when the source token might
// be omitted in an equally good solution.
function forcedPositions(source,target,matches,{minimumShared=0.75}={}){
  const m=source.length,n=target.length;
  if(!m||!n||m*n>65536) return new Map();
  const equal=source.map(a=>Uint8Array.from(target,b=>matches(a,b)?1:0));
  const forward=Array.from({length:m+1},()=>new Uint16Array(n+1));
  const backward=Array.from({length:m+1},()=>new Uint16Array(n+1));
  for(let i=0;i<m;i++) for(let j=0;j<n;j++){
    forward[i+1][j+1]=Math.max(forward[i][j+1],forward[i+1][j],forward[i][j]+equal[i][j]);
  }
  for(let i=m-1;i>=0;i--) for(let j=n-1;j>=0;j--){
    backward[i][j]=Math.max(backward[i+1][j],backward[i][j+1],backward[i+1][j+1]+equal[i][j]);
  }
  const score=forward[m][n],forced=new Map();
  // Require a substantially shared witness, even when a small island matches.
  if(score<Math.ceil(Math.max(m,n)*minimumShared)) return forced;
  for(let i=0;i<m;i++){
    let destination=-1,canOmit=false;
    for(let j=0;j<=n;j++){
      if(forward[i][j]+backward[i+1][j]===score){canOmit=true;break;}
      if(j<n&&equal[i][j]&&forward[i][j]+1+backward[i+1][j+1]===score){
        if(destination>=0){canOmit=true;break;}
        destination=j;
      }
    }
    if(!canOmit&&destination>=0) forced.set(i,destination);
  }
  return forced;
}

function anchoredGroups(groups,pairs,m,n){
  return groups.flatMap(([spans,positions])=>{
    const sorted=[...positions].sort((a,b)=>a-b);
    if(!sorted.length||sorted.some(position=>!pairs.has(position))) return [];
    const first=sorted[0],last=sorted.at(-1),start=pairs.get(first),end=pairs.get(last);
    // Every native position within the group and its immediately enclosing
    // native frame must remain consecutive. A true shared verse edge is an anchor.
    if(first===0?start!==0:pairs.get(first-1)!==start-1) return [];
    if(last===m-1?end!==n-1:pairs.get(last+1)!==end+1) return [];
    for(let i=first;i<=last;i++) if(pairs.get(i)!==start+i-first) return [];
    return [[spans,positions.map(position=>pairs.get(position))]];
  });
}

const fold=word=>word.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/\u03c2/g,'\u03c3');
function greekCrosswalk(text,parsed,records,project=projectExactTypography,morphologyKey=value=>value){
  if(!parsed||parsed.reason||!Array.isArray(parsed.tags)||!records.length||
    records.some((record,i)=>record.tokenIndex!==i||record.status!=='authoritative'||record.language!=='greek')) return [];
  const native=[],owners=new Map(),groups=new Map();
  for(const tag of parsed.tags){
    const {indexes,ids,forms,morphology,split,start,end}=tag;
    if(!indexes.length||new Set(indexes).size!==indexes.length||
      [ids,forms,morphology].some(values=>values.length!==indexes.length)) return [];
    const positions=indexes.map(n=>n-1),key=positions.join(',');
    if(positions.some(n=>!Number.isInteger(n)||n<0||n>160)) return [];
    const entry=groups.get(key)||{spans:[],positions,split};
    for(const [offset,position] of positions.entries()){
      const tuple=[fold(forms[offset]),ids[offset],morphologyKey(morphology[offset],ids[offset])].join('|');
      if(owners.has(position)&&(owners.get(position)!==key||native[position]!==tuple||
        entry.split!==split||!/^x-split-\d+$/.test(split))) return [];
      native[position]=tuple;
      owners.set(position,key);
    }
    if(start<end) entry.spans.push([start,end]);
    groups.set(key,entry);
  }
  if(native.length!==owners.size) return [];
  const pairs=forcedPositions(native,records,(a,b)=>a===[fold(b.surface),b.strongsNumber,morphologyKey(b.morphology,b.strongsNumber)].join('|'));
  const eligible=wholeWordGroups(parsed.text,[...groups.values()].filter(g=>g.spans.length).map(g=>[g.spans,g.positions]));
  const mapped=project(parsed.text,text,eligible);
  if(!mapped) return [];
  return wholeWordGroups(text,anchoredGroups(mapped,pairs,native.length,records.length));
}

function positionedConsensus(raw,original,bible,records){
  const first=readAlignment(raw), witness=readOriginal(original);
  if(first.reason||bible.rows.some((row,i)=>i&&row.englishOrder<=bible.rows[i-1].englishOrder)) return null;
  const left=positionedVerse(first.english,first,witness);
  if(!left.alignments) return null;
  const u=forcedPositions(witness,records,(a,b)=>manuscriptMatches(a,b,b.language));
  const right=positionedBerean(bible,records);
  if(!right) return null;
  return [{text:first.english,groups:anchoredGroups(left.alignments,u,witness.length,records.length)},right];
}

function positionedBerean(bible,records,morphologyCheck=morphology,greek=false){
  if(bible.rows.some((row,i)=>i&&row.englishOrder<=bible.rows[i-1].englishOrder)) return null;
  const native=bible.rows.filter(row=>row.form).sort((a,b)=>a.order-b.order);
  if(native.some((row,i)=>!Number.isSafeInteger(row.order)||row.order<1||i&&row.order<=native[i-1].order)) return null;
  const pairs=forcedPositions(native,records,(a,b)=>a.language===b.language&&
    /^\d+$/.test(a.id)&&(greek?a.language==='greek'&&'G'+Number(a.id):a.language!=='greek'&&'H'+Number(a.id))===b.strongsNumber&&
    form(a.form,a.language)===form(b.surface,b.language));
  if(!pairs.size) return null;
  const right=native.flatMap((row,i)=>{
    const actual=records[pairs.get(i)];
    if(!actual||!morphologyCheck(row,actual,true)) return [];
    const spans=tokens(bible.english.slice(row.start,row.end)).map(w=>[row.start+w.start,row.start+w.end]);
    return spans.length&&!/[\[\]{}<>]/.test(row.words)?[[spans,[i]]]:[];
  });
  return {text:bible.english,groups:anchoredGroups(right,pairs,native.length,records.length)};
}

const normalized=text=>text.trim().replace(/\s+/g,' ').replace(/[\u2018\u2019]/g,"'").toLowerCase();
const protectedScope=/\b(?:not|no|none|never|neither|nor|without|unless|except|if|lest|only|cannot|nothing|nobody)\b|n['\u2019]t\b|[?!\u201c\u201d"]/i;
function independentlyTaggedHebrew(text,parsed,sources,records,project=projectExactTypography,nativeSupport){
  if(!parsed||parsed.reason||[text,...sources.map(s=>s.text)].some(t=>protectedScope.test(t))) return [];
  const proposed=[];
  for(const tag of parsed.tags){
    if(tag.hebrewIds.length!==1||tag.start>=tag.end) continue;
    const raw=parsed.text.slice(tag.start,tag.end);
    if(!/^[a-z]+(?: [a-z]+){0,4}$/i.test(raw)||!/[a-z]{3,}/i.test(raw)) continue;
    const ordinal=tag.hebrewIds[0];
    if(records.filter(record=>record.strongsNumber===ordinal).length!==1) continue;
    const phrase=normalized(raw),parts=phrase.split(' ');
    if(parts.every(w=>/^(?:and|the|but|for|with|from|unto|upon|are|was|were|him|them|that|this|there|have|shall|will)$/.test(w))) continue;
    const candidates=new Set();
    for(const [index,primary] of sources.entries()){
      const independentlyPositioned=nativeSupport||new Set(sources[1-index].groups.flatMap(([,p])=>p));
      for(const [spans,[position,...others]] of primary.groups){
        if(others.length||!independentlyPositioned.has(position)||records[position].strongsNumber!==ordinal) continue;
        const [start,end]=[spans[0][0],spans.at(-1)[1]];
        if(normalized(primary.text.slice(start,end))!==phrase||
          spans.map(([a,b])=>normalized(primary.text.slice(a,b))).join(' ')!==phrase) continue;
        if(tokens(primary.text).filter((word,i,array)=>word.term===parts[0]&&
          parts.every((part,j)=>array[i+j]?.term===part)).length!==1) continue;
        candidates.add(position);
      }
    }
    if(candidates.size!==1) continue;
    // A repeated tagged phrase in the same edition would make the link ambiguous.
    if(tokens(parsed.text).filter((word,i,array)=>word.term===parts[0]&&
      parts.every((part,j)=>array[i+j]?.term===part)).length!==1) continue;
    proposed.push([[[tag.start,tag.end]],[...candidates]]);
  }
  const groups=project(parsed.text,text,proposed)||[];
  return wholeWordGroups(text,groups);
}

function corroboratedKjvHebrew(text,parsed,bible,original,records,project){
  if(!parsed||parsed.reason||!records.length||records.some((record,i)=>record.status!=='authoritative'||record.tokenIndex!==i)) return [];
  const right=positionedBerean(bible,records);
  if(!right?.groups.length) return [];
  const witness=readOriginal(original);
  const pairs=forcedPositions(witness,records,(a,b)=>manuscriptMatches(a,b,b.language));
  const independent=new Set(anchoredGroups(witness.map((_,i)=>[[],[i]]),pairs,witness.length,records.length).flatMap(([,positions])=>positions));
  return independentlyTaggedHebrew(text,parsed,[right],records,project,independent);
}

function positionedUlt(raw,original,records){
  const alignment=readAlignment(raw), witness=readOriginal(original);
  if(alignment.reason) return null;
  const positioned=positionedVerse(alignment.english,alignment,witness);
  if(!positioned.alignments) return null;
  const pairs=forcedPositions(witness,records,(a,b)=>manuscriptMatches(a,b,b.language));
  const groups=anchoredGroups(positioned.alignments,pairs,witness.length,records.length);
  return {text:alignment.english,groups};
}

function corroboratedKjvUlt(text,parsed,raw,original,records,project){
  if(!parsed||parsed.reason) return [];
  const aligned=positionedUlt(raw,original,records);
  if(!aligned) return [];
  const {text:english,groups}=aligned;
  const supported=new Set(groups.flatMap(([,positions])=>positions));
  const singles=independentlyTaggedHebrew(text,parsed,[aligned],records,project,supported);
  if([text,english].some(t=>protectedScope.test(t))) return singles;
  const englishWords=tokens(english), kjvWords=tokens(parsed.text);
  const unique=(words,terms)=>words.filter((word,i)=>word.term===terms[0]&&terms.every((term,j)=>words[i+j]?.term===term)).length===1;
  const compound=parsed.tags.flatMap(tag=>{
    if(tag.hebrewIds.length<2||new Set(tag.hebrewIds).size!==tag.hebrewIds.length) return [];
    const phrase=normalized(parsed.text.slice(tag.start,tag.end));
    const terms=phrase.split(' ');
    if(!/^[a-z]+(?: [a-z]+)+$/.test(phrase)||!unique(kjvWords,terms)||!unique(englishWords,terms)) return [];
    const matches=groups.filter(([spans,positions])=>
      positions.length===tag.hebrewIds.length&&
      positions.every((position,i)=>records[position].strongsNumber===tag.hebrewIds[i])&&
      spans.map(([a,b])=>normalized(english.slice(a,b))).join(' ')===phrase&&
      normalized(english.slice(spans[0][0],spans.at(-1)[1]))===phrase);
    return matches.length===1?[[[[tag.start,tag.end]],matches[0][1]]]:[];
  });
  return singles.concat(wholeWordGroups(text,project(parsed.text,text,compound)||[]));
}

function sparseGreekCrosswalk(text,parsed,records,project,morphologyKey=value=>value){
  if(!parsed||parsed.reason||!Array.isArray(parsed.tags)||!records.length||
    records.some((record,i)=>record.tokenIndex!==i||record.status!=='authoritative'||record.language!=='greek')) return [];
  const candidates=[],owners=new Map(),blocked=new Set();
  let width=0;
  for(const tag of parsed.tags){
    const {indexes,ids,forms,morphology,start,end}=tag;
    const positions=indexes.map(n=>n-1);
    if(positions.some(n=>!Number.isInteger(n)||n<0||n>160)) return [];
    for(const p of positions) width=Math.max(width,p+1);
    if(!positions.length||new Set(positions).size!==positions.length||
      [ids,forms,morphology].some(values=>values.length!==positions.length)){
      for(const p of positions) blocked.add(p);
      continue;
    }
    for(const [i,p] of positions.entries()){
      if(owners.has(p)) blocked.add(p);
      owners.set(p,[fold(forms[i]),ids[i],morphologyKey(morphology[i],ids[i])].join('|'));
    }
    if(start<end) candidates.push([[[start,end]],positions]);
  }
  const native=Array.from({length:width},(_,i)=>blocked.has(i)?null:owners.get(i));
  const pairs=forcedPositions(native,records,(a,b)=>a===[fold(b.surface),b.strongsNumber,morphologyKey(b.morphology,b.strongsNumber)].join('|'));
  const eligible=wholeWordGroups(parsed.text,candidates);
  const mapped=project(parsed.text,text,eligible);
  if(!mapped) return [];
  // A trailing coordinate is a safe edge only when the final source token agrees.
  if(pairs.get(width-1)!==records.length-1) pairs.delete(width-1);
  return wholeWordGroups(text,anchoredGroups(mapped,pairs,width,records.length));
}

module.exports={forcedPositions,anchoredGroups,greekCrosswalk,positionedConsensus,positionedUlt,positionedBerean,independentlyTaggedHebrew,corroboratedKjvHebrew,corroboratedKjvUlt,sparseGreekCrosswalk};
