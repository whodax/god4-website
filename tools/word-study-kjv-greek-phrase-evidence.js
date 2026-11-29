'use strict';

const {createHash}=require('node:crypto');
const {nativeTuple,wholeWordGroups,conflict}=require('./word-study-extension-evidence');
const {forcedPositions}=require('./word-study-positional-growth');
const {greekFormKey}=require('./word-study-kjv-greek-forms');
const {projectKjvMixedEditorial}=require('./word-study-kjv-corpus-completion');
const {reviewedMorphology}=require('./word-study-kjv-reviewed-morphology');
const {positionedManuscriptScope,reviewedManuscriptScope,signature}=require('./word-study-kjv-manuscript-scopes');
const evidence=require('./word-study-kjv-phrase-evidence.json');
const revision='27a45ff1b7be6c17ccbfeac414f3f55732ae8e28';
const fold=word=>word.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/ς/g,'σ');
const form=(word,id,morph)=>[fold(word),id,greekFormKey(morph,id)];
const hash=text=>createHash('sha256').update(text).digest('hex');
const sourceComparable=(a,b)=>a&&a[1]===b[1]&&a[2]===b[2]&&(a[0]===b[0]||
  /^(?:V-.+-3S|[NTAP]-DP[MFN])$/.test(a[2])&&
    /(?:ε|σι)ν?$/.test(a[0])&&a[0].replace(/ν$/,'')===b[0].replace(/ν$/,''));
const exactProject=(a,b,groups)=>projectKjvMixedEditorial(a,b,groups,true);

function sparseOrderedGreek(text,parsed,records,project=exactProject){
  if(!parsed||parsed.reason||!records?.length||records.some((r,i)=>
    r.status!=='authoritative'||r.language!=='greek'||r.tokenIndex!==i))return [];
  const byPosition=new Map(),groups=new Map();
  for(const {start,end,indexes,forms,morphology,ids,split} of parsed.tags){
    const positions=indexes.map(x=>x-1);
    if(!positions.length||new Set(positions).size!==positions.length||
      positions.some(p=>!Number.isInteger(p)||p<0||p>160)||
      [ids,forms,morphology].some(values=>values.length!==positions.length))continue;
    const key=positions.join(',');
    const group=groups.get(key)||{spans:[],positions,split,valid:true};
    for(const [i,p] of positions.entries()){
      const signature=form(forms[i],ids[i],morphology[i]),previous=byPosition.get(p);
      if(byPosition.has(p)&&(!previous||previous.key!==key||
        !previous.signature.every((value,j)=>value===signature[j])||split!==group.split||!/^x-split-\d+$/.test(split))){
        byPosition.set(p,null);
        group.valid=false;
      }else byPosition.set(p,{key,signature});
    }
    if(start<end)group.spans.push([start,end]);
    groups.set(key,group);
  }
  if(!byPosition.size)return [];
  const length=Math.max(...byPosition.keys())+1;
  const source=Array.from({length},(_,i)=>byPosition.get(i)?.signature);
  const destination=records.map(r=>form(r.surface,r.strongsNumber,r.morphology));
  const pairs=forcedPositions(source,destination,sourceComparable);
  const candidates=[];
  for(const {spans,positions,valid} of groups.values()){
    if(!valid||!spans.length||positions.some(p=>!pairs.has(p)))continue;
    const start=Math.min(...positions),end=Math.max(...positions);
    if(Array.from({length:end-start+1},(_,i)=>pairs.get(start+i)).some((p,i)=>p!==pairs.get(start)+i))continue;
    // Accept a bounded island with independently forced neighbors on both
    // sides. Verse edges qualify only when both native witnesses meet there.
    const before=[start-1,start-2,start-3].find(p=>pairs.has(p));
    const after=[end+1,end+2,end+3].find(p=>pairs.has(p));
    if(before===undefined&&(start!==0||pairs.get(start)!==0)||
      after===undefined&&(end!==length-1||pairs.get(end)!==records.length-1))continue;
    if(before!==undefined&&after!==undefined&&Math.abs((after-before)-(pairs.get(after)-pairs.get(before)))>2)continue;
    candidates.push([spans,positions.map(p=>pairs.get(p))]);
  }
  return wholeWordGroups(text,project(parsed.text,text,wholeWordGroups(parsed.text,candidates)));
}

async function adjacentPhrase(context,records,prior,original,bible){
  const rule=evidence.adjacent[[context.bookId,context.chapter,context.verse].join(':')];
  if(!rule||hash(context.verseText)!==rule.english||signature(records)!==rule.witness||
    !records[0].source.includes(revision)||Math.abs(rule.verse-context.verse)!==1)return null;
  const verseText=bible[context.bookId][context.chapter].verses[rule.verse-1];
  const {records:target}=await original.lookupVerse({...context,verse:rule.verse,verseText});
  if(signature(target)!==rule.target||target.some(r=>r.source!==records[0].source||r.status!=='authoritative'))return null;
  const compiled=rule.groups.map(([phrase,positions])=>{
    const start=context.verseText.indexOf(phrase);
    if(start<0||start!==context.verseText.lastIndexOf(phrase)||positions.some(p=>!target[p]))return null;
    return [[[start,start+phrase.length]],positions];
  });
  if(compiled.some(group=>!group)||compiled.some(group=>prior.some(([spans])=>conflict(group,[spans,[]])))||
    wholeWordGroups(context.verseText,compiled).length!==compiled.length)return null;
  return {text:context.verseText,revision,source:records[0].source,local:records.map(nativeTuple),
    targets:[{chapter:context.chapter,verse:rule.verse,length:target.length,
      tokens:[...new Set(compiled.flatMap(([,p])=>p))].sort((a,b)=>a-b).map(i=>[i,...nativeTuple(target[i])])}],
    groups:compiled.map(([english,p])=>({english,native:p.map(position=>[context.chapter,rule.verse,position])}))};
}

async function addGreekPhraseEvidence(kjv,parsed,alternate,original,bible,screen){
  const {context,records,groups}=kjv;
  if(records.some((r,i)=>r.tokenIndex!==i||r.verse!==context.verse||r.sameVerseAlternate)){
    screen('existing nonlocal Greek witness retained');
    return;
  }
  const reviewed=reviewedMorphology(context,records,groups,evidence.syntax);
  kjv.candidates.push(...reviewed.candidates);
  const local=sparseOrderedGreek(context.verseText,parsed,records);
  kjv.candidates.push(...local.map(group=>({group,method:'kjv-ordered-greek-phrase'})));
  const comparable=(a,b)=>sourceComparable(form(a.surface,a.strongsNumber,a.morphology),form(b.surface,b.strongsNumber,b.morphology));
  const alternative=positionedManuscriptScope(context,records,alternate,groups,parsed,exactProject,sparseOrderedGreek,comparable);
  if(alternative)kjv.candidates.push(...alternative.ordinary.map(group=>({group,method:'kjv-positioned-scrivener-phrase'})));
  kjv.supplement=reviewedManuscriptScope(context,records,alternate,groups,evidence.variants)||alternative?.supplement;
  kjv.cross=await adjacentPhrase(context,records,groups,original,bible);
  if(kjv.cross&&kjv.supplement)throw Error('Multiple alternate forms at '+context.bookId+' '+context.chapter+':'+context.verse);
  if(!kjv.candidates.length&&!kjv.supplement&&!kjv.cross)screen('no compatible Greek phrase');
}

module.exports={addGreekPhraseEvidence,sparseOrderedGreek,adjacentPhrase};
