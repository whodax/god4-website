'use strict';

const fs=require('node:fs');
const path=require('node:path');
const canon=require('../js/bible/canon');
const {tokens,run}=require('./audit-word-study-corpus');
const {readSource,morphemePositions,positionedAsvScopes}=require('./audit-kjv-asv-ot-pilot');
const {sourceFiles}=require('./import-word-study-extensions');
const {osisCodes,readTaggedVerse}=require('./import-crosswire-kjv-alignment');
const {projectExactTypography}=require('./audit-kjv-expansion');
const {ignoreTransparentMarkup}=require('./audit-kjv-residual');
const {load:loadBerean}=require('./word-study-berean');
const {load:loadStep,positionedStep,pin}=require('./word-study-step');
const {forcedPositions,positionedBerean}=require('./word-study-positional-growth');
const {loadSource,readAlignment,readOriginal,positionedVerse,manuscriptMatches}=require('./import-web-alignment');
const ultPin=require('./web-alignment-v92-source.json');
const uhbPin=require('./web-alignment-sources.json')[1];

const oldTestament=canon.order('kjv').filter(id=>canon.book(id).testament==='old');
const coordinates=new Map(canon.order('kjv').map((id,i)=>[id,osisCodes[i]]));
const englishScope=/^(?:a|an|the|and|or|nor|but|for|of|to|unto|in|on|upon|out|from|with|by|at|into|as|o|he|she|they|i|we|it|thou|ye|you|me|us|him|her|them|thee|my|thy|thine|his|our|their|your|shall|will|did|do|doth|have|has|hath|had|be|am|is|are|was|were|been|when|then|so|that|because|if|who|which|where|wherein|thereof|therein|thereon|therewith|yet)$/;
const equivalences=new Map(Object.entries({spake:'spoke',spakest:'spoke',builded:'built',
  drave:'drove',clave:'clung',sware:'swore',
  shewed:'showed',showedst:'showed',shewest:'show',showest:'show',shewing:'showing',
  smitten:'struck',smote:'struck',stricken:'struck',holpen:'helped',slain:'killed',
  begat:'fathered',strowed:'scattered',strewed:'scattered',
  platted:'braided',shapen:'shaped',graven:'engraved'}));

const anchor=term=>equivalences.get(term)||term;
const overlap=(a,b)=>a.start<b.end&&b.start<a.end;
const coordinate=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
function lexicalBounds(words){
  let first=0,last=words.length;
  while(first<last&&englishScope.test(words[first])) first++;
  while(last>first&&englishScope.test(words[last-1])) last--;
  return [first,last];
}

function equalTerms(a,b){
  return a.length===b.length&&a.every((term,i)=>anchor(term)===anchor(b[i]));
}

function projectedTags(raw,text,reader){
  const parsed=raw&&readTaggedVerse(ignoreTransparentMarkup(raw));
  if(!parsed||parsed.reason) return [];
  const tagged=parsed.tags.filter(row=>row.hebrewIds.length&&row.start<row.end);
  if(!tagged.length)return [];
  const source=tokens(parsed.text);
  const complete=projectExactTypography(parsed.text,text,[]);
  const mapping=complete?new Map(source.map((_,i)=>[i,i])):forcedPositions(source,reader,(a,b)=>a.term===b.term);
  return tagged.flatMap(tag=>{
    const first=source.findIndex(w=>w.start===tag.start);
    const last=source.findIndex(w=>w.end===tag.end);
    if(first<0||last<first)return [];
    const a=mapping.get(first),b=mapping.get(last);
    if(a===undefined||b===undefined||b-a!==last-first)return [];
    for(let i=first;i<=last;i++)if(mapping.get(i)!==a+i-first)return [];
    if(!complete&&(first?mapping.get(first-1)!==a-1:a!==0))return [];
    if(!complete&&(last+1<source.length?mapping.get(last+1)!==b+1:b!==reader.length-1))return [];
    return [{words:reader.slice(a,b+1),ids:tag.hebrewIds}];
  });
}

function unfoldingWordScopes(aligned,witness,records){
  if(!aligned||!witness)return new Map();
  const original=readOriginal(witness);
  if(original.length!==records.length||original.some((token,index)=>
    !manuscriptMatches(token,records[index],records[index].language)))return new Map();
  const parsed=readAlignment(aligned);
  if(parsed.reason)return new Map();
  const positioned=positionedVerse(parsed.english,parsed,original);
  return scopedTerms({text:parsed.english,groups:positioned.alignments});
}

function scopedTerms(source){
  const byPosition=new Map();
  for(const [spans,positions] of source?.groups||[]){
    if(positions.length!==1)continue;
    const joined=spans.flatMap(([start,end])=>tokens(source.text.slice(start,end)).map(w=>w.term));
    const whole=tokens(source.text.slice(spans[0][0],spans.at(-1)[1])).map(w=>w.term);
    if(joined.length&&joined.length===whole.length&&!byPosition.has(positions[0])) byPosition.set(positions[0],joined);
  }
  return byPosition;
}

const subjects={i:/^1.s$/,we:/^1.p$/,thou:/^2.s$/,ye:/^2.p$/,you:/^2.[sp]$/,
  he:/^3ms$/,she:/^3fs$/,it:/^3.s$/,they:/^3.p$/};
const suffixes={my:/^1.s$/,me:/^1.s$/,our:/^1.p$/,us:/^1.p$/,thy:/^2.s$/,thine:/^2.s$/,thee:/^2.s$/,
  your:/^2.[sp]$/,you:/^2.[sp]$/,his:/^3ms$/,him:/^3ms$/,her:/^3fs$/,their:/^3.p$/,them:/^3.p$/};
const prepositions={of:'מ',from:'מ',to:'ל',unto:'ל',for:'ל',in:'ב',with:'ב',by:'ב',at:'ב',as:'כ'};

function groundedBoundaries(terms,first,last,record){
  const morphology=record.morphology.slice(1).split('/');
  const morphemes=record.surface.normalize('NFD').replace(/\p{Mark}/gu,'').split('/');
  const finite=morphology.map(code=>/^V\w([piwq])([123][mfc][sp])$/.exec(code)).find(Boolean);
  const suffix=morphology.map(code=>/^Sp([123][mfc][sp])$/.exec(code)).find(Boolean);
  return terms.every((term,index)=>{
    if(index>=first&&index<last)return true;
    if(term==='and'||term==='or')return morphology.includes('C')&&morphemes.some((surface,i)=>morphology[i]==='C'&&surface==='ו');
    if(term==='a'||term==='an')return morphology.some(code=>/^N[cg][mfb][spd]a$/.test(code));
    if(term==='the')return morphology.some(code=>code==='Td'||code==='Rd');
    if(index<first&&Object.hasOwn(subjects,term))return finite&&subjects[term].test(finite[2]);
    if(Object.hasOwn(suffixes,term))return suffix&&suffixes[term].test(suffix[1]);
    if(Object.hasOwn(prepositions,term))return morphology.some((code,i)=>/^Rd?$/.test(code)&&morphemes[i]===prepositions[term]);
    if(/^(?:have|has|hath|had|did)$/.test(term))return finite&&/^[pw]$/.test(finite[1]);
    if(/^(?:shall|will)$/.test(term))return finite&&/^[iq]$/.test(finite[1]);
    return false;
  });
}

function sufficientSources(names){
  const independent=names.filter(name=>name!=='ult');
  return independent.length>=2?independent:names;
}

function lexicalSupport(tag,demands,record){
  const terms=tag.words.map(w=>w.term);
  const [first,last]=lexicalBounds(terms);
  const content=terms.slice(first,last);
  if(!content.length||content.every(term=>englishScope.test(term))||!content.some(term=>term.length>=3))return null;
  const exact=demands.filter(([,source])=>source&&equalTerms(terms,source));
  if(exact.length>=2&&groundedBoundaries(terms,first,last,record)) return {source:sufficientSources(exact.map(([name])=>name)),words:tag.words};
  const supported=demands.filter(([,source])=>{
    if(!source)return false;
    const [a,b]=lexicalBounds(source);
    return equalTerms(content,source.slice(a,b));
  });
  if(supported.length<2||!supported.some(([source])=>source!=='asv'))return null;
  return {source:sufficientSources(supported.map(([name])=>name)),words:tag.words.slice(first,last)};
}

function sharedSupport(tag,positions,scopes){
  const terms=tag.words.map(word=>word.term);
  const splits=[];
  for(let first=1;first<terms.length;first++){
    if(positions.length===2)splits.push([0,first,terms.length]);
    else for(let second=first+1;second<terms.length;second++)splits.push([0,first,second,terms.length]);
  }
  const supported=splits.flatMap(boundaries=>{
    const evidence=positions.map((record,i)=>{
      const phrase=terms.slice(boundaries[i],boundaries[i+1]);
      const [first,last]=lexicalBounds(phrase);
      if(first===last||!groundedBoundaries(phrase,first,last,record))return [];
      return scopes(record.tokenIndex).filter(([,source])=>source&&equalTerms(phrase,source)).map(([name])=>name);
    });
    const common=evidence[0].filter(name=>evidence.every(sources=>sources.includes(name)));
    return common.length>=2?[{source:sufficientSources(common),boundaries}]:[];
  });
  return supported.length===1?{source:supported[0].source,words:tag.words,boundaries:supported[0].boundaries}:null;
}

async function audit({stepDirectory,bereanFile,asvDirectory,osis,scrivener,notice,reviewCatalog,ultDirectory,uhbDirectory}){
  const step=loadStep(stepDirectory),berean=loadBerean(bereanFile);
  const ult=ultDirectory&&loadSource(ultDirectory,ultPin);
  const uhb=uhbDirectory&&loadSource(uhbDirectory,uhbPin);
  if(Boolean(ult)!==Boolean(uhb))throw Error('Pass both pinned unfoldingWord inputs');
  const crosswire=sourceFiles(osis,scrivener,notice).rows;
  const available=fs.readdirSync(asvDirectory).filter(name=>/^\d\d-[A-Z0-9]{3}\.usx$/.test(name));
  const sourceByBook=new Map(canon.sourceBooks('kjv').map(([code,id])=>[id,available.find(file=>file.endsWith('-'+code+'.usx'))]));
  const candidates=[], comparisons={accepted:0,conflicting:0};
  const conflicts=[];
  let current;
  await run({reviewCatalog,kjvBooks:new Set(oldTestament),inspectKjvVerse(context,records,alignment,eligible){
    const {bookId,chapter,verse,verseText}=context;
    if(current?.book!==bookId){
      const filename=sourceByBook.get(bookId);
      if(!filename)throw Error('Missing pinned ASV source for '+bookId);
      current=readSource(path.join(asvDirectory,filename));
    }
    const raw=crosswire.get([coordinates.get(bookId),chapter,verse].join('.'));
    const reader=tokens(verseText),ref=chapter+':'+verse;
    const tags=projectedTags(raw,verseText,reader).filter(tag=>tag.ids.length<=3);
    if(!tags.length||!records.length)return;
    const stepped=scopedTerms(positionedStep(step.get(current.code)?.get(ref)||[],records,()=>{},true,true));
    const bsb=berean.get(bookId)?.get(ref);
    const bereanScopes=bsb?scopedTerms(positionedBerean(bsb,records)):new Map();
    const rows=current.verses.get(ref), positions=rows&&morphemePositions(rows,records);
    const asvScopes=positions?positionedAsvScopes(rows,positions):new Map();
    const unfolding=unfoldingWordScopes(ult?.get(current.code)?.get(ref),uhb?.get(current.code)?.get(ref),records);
    const seen=new Set(),proposed=[];
    const eligibleStarts=new Set(eligible.map(row=>row.start));
    const accepted=alignment?.groups||[];
    const scopes=i=>[['step',stepped.get(i)],['berean',bereanScopes.get(i)],['asv',asvScopes.get(i)?.map(([,term])=>term)],['ult',unfolding.get(i)]];
    for(const tag of tags){
      const possible=records.flatMap((record,index)=>{
        if(record.strongsNumber!==tag.ids[0])return [];
        const owners=records.slice(index,index+tag.ids.length);
        if(!owners.every((owner,i)=>owner.status==='authoritative'&&owner.language===record.language&&
          owner.tokenIndex===index+i)||owners.length!==tag.ids.length)return [];
        if(owners.some((owner,i)=>owner.strongsNumber!==tag.ids[i]))return [];
        const support=owners.length===1?lexicalSupport(tag,scopes(record.tokenIndex),record):sharedSupport(tag,owners,scopes);
        return support?[{owners,support}]:[];
      });
      if(possible.length!==1||tag.ids.some(id=>records.filter(record=>record.strongsNumber===id).length!==1))continue;
      const {owners,support}=possible[0];
      if(support.words.some(w=>!eligibleStarts.has(w.start)))continue;
      for(const [index,{tokenIndex:position,surface,morphology,language}] of owners.entries()){
        const words=support.boundaries?support.words.slice(support.boundaries[index],support.boundaries[index+1]):support.words;
        const start=words[0].start,end=words.at(-1).end;
        const matches=accepted.filter(group=>group.english.some(span=>overlap(span,{start,end})));
        const row={bookId,chapter,verse,start,end,position,surface,morphology,language,
          english:verseText.slice(start,end),sources:support.source,
          method:owners.length>1?'resolved-multi-tag':words.length===tag.words.length?'whole-scope':'lexical-core'};
        if(matches.length){
          if(matches.every(group=>group.original.includes(position)))comparisons.accepted++;
          else{
            comparisons.conflicting++;
            conflicts.push({...row,prior:matches.map(g=>g.original)});
          }
          continue;
        }
        if(accepted.some(group=>group.original.includes(position)))continue;
        const key=[start,end,position].join(':');
        if(seen.has(key))continue;
        seen.add(key);
        proposed.push(row);
      }
    }
    candidates.push(...proposed.filter(row=>proposed.every(other=>row===other||
      row.position!==other.position&&!overlap(row,other))));

  }});
  return {stepRevision:pin.revision,coordinates:oldTestament.length,comparisons,conflicts,candidates};
}

if(require.main===module){
  const [stepDirectory,bereanFile,asvDirectory,osis,scrivener,notice,output,reviewCatalog,ultDirectory,uhbDirectory]=process.argv.slice(2);
  if(!output)throw Error('Expected STEP, Berean, ASV, CrossWire, Scrivener, notice and output paths');
  audit({stepDirectory,bereanFile,asvDirectory,osis,scrivener,notice,reviewCatalog,ultDirectory,uhbDirectory}).then(report=>{
    fs.writeFileSync(output,JSON.stringify(report)+'\n');
    console.log(JSON.stringify({books:report.coordinates,candidates:report.candidates.length,comparisons:report.comparisons}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}

module.exports={audit,lexicalSupport,projectedTags,sharedSupport,groundedBoundaries,lexicalBounds,anchor};
