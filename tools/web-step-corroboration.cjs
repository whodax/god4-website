'use strict';
const path = require('node:path');
const {load,loadGreek,positionedStep,positionedStepGreek,pin} = require('./word-study-step');
const {loadEntities} = require('./word-study-kjv-step-entities');
const {graph,normalize,scope,equal} = require('./web-candidate-engine.cjs');
const {tokens} = require('./audit-word-study-corpus');
const {osisCodes} = require('./import-crosswire-kjv-alignment');
const {safeInflection} = require('./word-study-kjv-ot-clauses');
const {functionWords} = require('./web-source-grammar.cjs');
const canon = require('../js/bible/canon');
const codes = new Map(canon.sourceBooks('kjv').map(([c,b])=>[b,c]));
const tipnr = 'TIPNR - Translators Individualised Proper Names with all References - STEPBible.org CC BY.txt';
const greekCodes = new Map(canon.order('kjv').map((id,i)=>[id,osisCodes[i]]));

function create(root,{greek=false,hebrew=true,includeEntities=true}={}) {
  const dir=path.join(root,'shell96-step');
  const source=path.join(dir,'Translators Amalgamated OT+NT');
  const step=hebrew?load(source):null, tagnt=greek?loadGreek(source):null;
  const entities=includeEntities?loadEntities(path.join(dir,'Proper Nouns',tipnr)):null;
  return {pins:{...pin,...(entities&&{tipnr:{revision:entities.revision,sha256:entities.sha256}})},entities,
    forVerse(context,records) {
      const input=step?.get(codes.get(context.bookId))?.get(context.chapter+':'+context.verse);
      const originalGreek=tagnt?.get(greekCodes.get(context.bookId)+'.'+context.chapter+'.'+context.verse);
      const projected=originalGreek?positionedStepGreek(originalGreek,records,()=>{}):input&&positionedStep(input,records,()=>{},true,false);
      return projected?.groups.length?graph(projected.text,projected.groups):null;
    }
  };
}

function corroborate(graph,word,record,position,evidence) {
  if(!graph||!record?.strongsNumber)return [];
  const term=normalize(word.displayWord);
  const matches=graph.terms.flatMap((s,i)=>s===term||
    !functionWords.has(term)&&safeInflection(s,term,record)?[i]:[]);
  if(matches.length!==1||graph.edges[matches[0]].length!==1||graph.edges[matches[0]][0]!==position)return [];
  const proofs=[];
  for(const item of evidence) {
    const from=item.sources.indexOf('openbible-asv');
    if(from<0||!item.sources.includes('accepted-kjv'))continue;
    proofs.push({...item,rule:'STEP-verified-morpheme-corroboration',sources:['openbible-asv','step-tahot'],
      sourceOrdinals:[item.sourceOrdinals[from],matches],witnessModes:[
        item.witnessModes?.[from]||'full-ordered-native-morphemes','unique-gloss-position-with-native-form-and-morphology'],
      independentOfEnglishOrder:true,originalSourceProof:item.rule||'exact-component',
      detail:'STEP is an independently positioned native gloss. Its synthetic English order supplies no target clause anchors.'});
  }
  return proofs;
}

function glossWindows(text,records,continuous,gloss,id) {
  if(!gloss)return [];
  const target={text,words:tokens(text)};
  target.terms=target.words.map(w=>normalize(w.displayWord));
  const unique=(words,term)=>words.reduce((hits,w,i)=>w===term?hits.concat(i):hits,[]);
  const proposals=[];
  for(const [i,term] of target.terms.entries()) {
    if(functionWords.has(term)||unique(target.terms,term).length!==1)continue;
    const [j,...other]=unique(continuous.terms,term),[g,...otherGloss]=unique(gloss.terms,term);
    if(j===undefined||g===undefined||other.length||otherGloss.length)continue;
    const edge=continuous.edges[j];
    if(edge.length!==1||!equal(edge,gloss.edges[g])||!equal(scope(target,i,i),scope(continuous,j,j)))continue;
    const position=edge[0],r=records[position];
    if(r?.status!=='authoritative'||r.sameVerseAlternate||r.adjacentReference||r.tokenIndex!==position)continue;
    if(/^(?:god|lord|spirit|son|word)$/.test(term)&&target.words[i].displayWord!==continuous.words[j].displayWord)continue;
    const window=[-2,-1,0,1,2].filter(d=>i+d>=0&&i+d<target.words.length),
      look=window.filter(d=>d!==0&&continuous.terms[j+d]===target.terms[i+d]);
    if(window.length<3||look.length!==window.length-1)continue;
    const [left,right]=[window[0],window.at(-1)];
    if(/[\[;\]!?“”":.]/.test(text.slice(target.words[i+left].end,target.words[i+right].start))||
       /[\[;\]!?“”":.]/.test(continuous.text.slice(continuous.words[j+left].end,continuous.words[j+right].start)))continue;
    const anchors=look.flatMap(d=>{
      if(functionWords.has(target.terms[i+d]))return [];
      const anchorsInGloss=unique(gloss.terms,target.terms[i+d]),donor=continuous.edges[j+d];
      return anchorsInGloss.length===1&&donor.length===1&&donor[0]!==position&&
        equal(donor,gloss.edges[anchorsInGloss[0]])?[[d,donor[0]]]:[];
    });
    if(!anchors.length)continue;
    proposals.push({english:[i],positions:edge,edges:[edge],phrase:term,evidence:[{
      rule:'exact-english-window-with-STEP-native-gloss',sources:['accepted-kjv',id],sourceOrdinals:[[j],[g]],native:edge,
      anchors,witnessModes:['verified-continuous-donor','forced-STEP-native-positions'],scope:scope(target,i,i)
    }]});
  }
  return proposals;
}

module.exports={create,corroborate,glossWindows};
