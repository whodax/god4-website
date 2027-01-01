'use strict';

const {positionedBerean,positionedUlt}=require('./word-study-positional-growth');
const {phraseBereanMorphology}=require('./word-study-berean-phrase-morphology');
const {positionedHebrewFrames,exactHebrewScopes,englishWords}=require('./word-study-kjv-positioned-frames');
const {normalizeDivineName}=require('./word-study-kjv-completion');
const {anchorHebrewGrammar}=require('./word-study-kjv-residual-grammar');
const {morphology}=require('./word-study-berean');
const {hebrewMorphologicalScopes}=require('./word-study-kjv-morphology');
const {hebrewGloss,anchoredHebrewAffixes}=require('./word-study-kjv-hebrew-grammar');
const {expansionGloss,positionedDivineName}=require('./word-study-kjv-expansion-glosses');
const {key,wholeWordGroups}=require('./word-study-extension-evidence');
const evidence=require('./word-study-kjv-residual-evidence.json');

const person={i:'1S',thou:'2S',he:'3S',she:'3S',it:'3S',we:'1P',ye:'2P',they:'3P'};
const personalPronoun=/^(?:P|D|R)-(?:[123])?N[SP]/;

function finiteGreekSubjects(text,records,prior,sources){
  const words=englishWords(text),byStart=new Map(words.map((w,i)=>[w.start,i]));
  return prior.flatMap(([spans,owned])=>{
    if(owned.length!==1)return [];
    const [position]=owned;
    const grammar=/^V-[A-Z0-9]+[ISO]-([123][SP])$/.exec(records[position]?.morphology);
    const first=byStart.get(spans[0][0]),subject=words[first-1];
    if(!grammar||!subject||subject.blocked||person[subject.term]!==grammar[1]||
      !/^\s+$/.test(text.slice(subject.end,spans[0][0]))||
      prior.some(([other])=>other.some(([a,b])=>a<=subject.start&&subject.end<=b))||
      records.slice(Math.max(0,position-3),position+2).some(r=>personalPronoun.test(r.morphology)))return [];
    // Independent English annotation must explicitly translate the same
    // subject on this finite token. The ordered native analysis proves person.
    if(!sources.some(([,source])=>source.groups.some(([ranges,native])=>
      native.length===1&&native[0]===position&&englishWords(source.text.slice(...ranges[0]))[0]?.plain===
      ({thou:'you',ye:'you'}[subject.term]||subject.term))))return [];
    const group=[[[subject.start,subject.end]],[position]];
    return wholeWordGroups(text,[group]).map(group=>({group,shared:true,method:'kjv-finite-greek-subject'}));
  });
}

function residualCandidates({context,records,groups},parsed,raw,witness,table,greek,screen,step,corpusEvidence=false,nextCorpusEvidence=false){
  const text=context.verseText;
  const local=records.findIndex((r,i)=>r.chapter!==context.chapter||r.verse!==context.verse||r.tokenIndex!==i||r.sameVerseAlternate);
  const installed=local<0?records:records.slice(0,local);
  if(greek){
    const ult=raw&&witness&&positionedUlt(raw,witness,installed);
    const berean=table&&positionedBerean(table,installed,morphology,true);
    const sources=[['ult',ult],['berean',berean],['step',step]].filter(([,source])=>source?.groups.length);
    return positionedHebrewFrames(text,parsed,sources,installed,groups,screen,{greek:true,repeated:true})
      .concat(exactHebrewScopes(text,parsed,sources,installed,screen,{greek:true}),finiteGreekSubjects(text,installed,groups,sources));
  }

  const decoded=new Set();
  const ult=raw&&witness&&positionedUlt(raw,witness,installed);
  const berean=table&&positionedBerean(table,installed,(row,record)=>{
    if(phraseBereanMorphology(row,record))return true;
    if(!phraseBereanMorphology(row,record,true)){screen('unsupported Berean compound morphology');return false;}
    decoded.add(record.tokenIndex);
    screen('decoded Berean compound morphology');
    return true;
  });
  const sources=[['ult',ult],['berean',berean]].filter(([,source])=>source?.groups.length);
  if(corpusEvidence){
    if(!step?.groups.length)return [];
    const normalized=normalizeDivineName(parsed);
    const independent=[...sources,['step',step]];
    const scoped=exactHebrewScopes(text,normalized,[['step',step]],installed,screen)
      .concat(hebrewMorphologicalScopes(text,normalized,step,installed,groups,hebrewGloss))
      .filter(({group})=>group[1].some(p=>step.recovered.has(p)))
      .map(c=>({...c,method:c.group[1].some(p=>step.recovered.get(p)?.includes('notation')||
        step.recovered.get(p)?.includes('conjunction'))?'kjv-step-normalized-morphology':'kjv-step-segmented-gloss'}));
    const agreeing=positionedHebrewFrames(text,normalized,independent,installed,groups,screen)
      .filter(c=>c.method==='kjv-independent-phrase-agreement')
      .map(c=>({...c,method:'kjv-step-phrase-consensus'}));
    const affixes=anchoredHebrewAffixes(text,[['step',step]],installed,groups,screen)
      .filter(({group})=>group[1].some(p=>step.recovered.has(p)))
      .map(c=>({...c,method:'kjv-step-segmented-gloss'}));
    const repeated=nextCorpusEvidence?positionedHebrewFrames(text,normalized,independent,installed,groups,screen,
      {repeated:true,repeatedConsensus:true}):[];
    const glosses=nextCorpusEvidence?hebrewMorphologicalScopes(text,normalized,step,installed,groups,expansionGloss,hebrewGloss)
      .map(c=>({...c,method:'kjv-step-historical-gloss'})):[];
    const anchoredAffixes=nextCorpusEvidence?anchoredHebrewAffixes(text,independent,installed,groups,screen)
      .map(c=>({...c,method:'kjv-confirmed-affix-after-anchor'})):[];
    const divineNames=nextCorpusEvidence?positionedDivineName(text,normalized,step,installed,groups,screen):[];
    return scoped.concat(agreeing,affixes,repeated,glosses,anchoredAffixes,divineNames);
  }
  const decodedScopes=berean?hebrewMorphologicalScopes(text,normalizeDivineName(parsed),berean,installed,groups,hebrewGloss)
    .concat(exactHebrewScopes(text,parsed,[['berean',berean]],installed,screen))
    .filter(({group})=>group[1].some(p=>decoded.has(p)))
    .map(candidate=>({...candidate,method:'kjv-compound-hebrew-scope'})):[];
  return decodedScopes.concat(
    positionedHebrewFrames(text,parsed,sources,installed,groups,screen,{repeated:true}),
    exactHebrewScopes(text,parsed,sources,installed,screen,{reordered:true}),
    anchorHebrewGrammar(text,sources,installed,groups,screen),
    step?exactHebrewScopes(text,normalizeDivineName(parsed),[['step',step]],installed,screen)
      .concat(hebrewMorphologicalScopes(text,normalizeDivineName(parsed),step,installed,groups,hebrewGloss))
      .map(candidate=>({...candidate,method:'kjv-step-hebrew-scope'})):[]);
}

function preferCompleteScopes(candidates){
  return candidates.filter(({group,shared,adjudicated})=>{
    if(adjudicated)return true;
    return !candidates.some(other=>!other.adjudicated&&Boolean(other.shared)===Boolean(shared)&&
      key(other.group)!==key(group)&&group[1].length===other.group[1].length&&
      group[1].every(p=>other.group[1].includes(p))&&
      group[0].every(([a,b])=>other.group[0].some(([x,y])=>x<=a&&b<=y))&&
      !other.group[0].every(([a,b])=>group[0].some(([x,y])=>x<=a&&b<=y)));
  });
}

module.exports={residualCandidates,preferCompleteScopes,evidence};
