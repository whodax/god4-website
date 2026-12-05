'use strict';

const {lexicalBounds}=require('./audit-kjv-ot-phrase-correspondence');
const {prepareDonor,plain,safeInflection,compatibleAffix}=require('./word-study-kjv-ot-clauses');
const {verifiedAnchors}=require('./word-study-kjv-ot-sequence');
const {sameHistoricalSense}=require('./word-study-kjv-ot-glosses');
const {matchEnglish,mostSpecific}=require('./word-study-kjv-ubs-senses');

const swappable=/^(?:a|an|the|my|our|thy|your|his|her|their|shall|will|shalt|wilt|had|hath|has|have|did|do|doth|not)$/;
const grammatical=/^(?:about|above|after|against|among|before|below|between|by|near|over|under|without|which|who|whom|this|these|those|not|no|neither|never|nor|there)$/;
const content=term=>Boolean(term)&&!grammatical.test(term)&&lexicalBounds([term])[0]===0;
const span=word=>[word.start,word.end];
const touch=([a,b],[x,y])=>a<y&&x<b;
const same=(a,b)=>a.length===b.length&&a.every((term,i)=>term===b[i]);
const alternatives=term=>term?.split('/').filter(Boolean)||[];
const termsEqual=(a,b)=>Boolean(a&&b)&&alternatives(b).some(other=>plain(a)===plain(other));
const sourceTerm=(a,b,record,text)=>termsEqual(a,b)||Boolean(a&&b)&&(
  safeInflection(plain(a),plain(b),record)||safeInflection(plain(b),plain(a),record)||sameHistoricalSense(a,b,record,text));
const hostComponents={article:/^(?:Td|Rd)$/,conjunction:/^C$/,possession:/^Sp/,object:/^Sp/,
  subject:/^V.[pwiq][123]/,preposition:/^Rd?$/,auxiliary:/^V.[wiq][123]/};
const supportedAuxiliary=/^(?:shall|shalt|will|wilt)$/;
const punctuation=/[,:;.!?—]/;
const donorFamily=id=>id==='clear'?'berean':id;
const verbParticle=/^(?:about|again|away|back|down|forth|off|on|out|over|up|well)$/;

function sourceProof(donor,indices,kind,anchors){
  return {source:donor.id,indices,terms:indices.map(i=>donor.terms[i]),kind,...(anchors?.length&&{anchors})};
}

function sameNativeLocal(donor,at,reader,index,old,text,p){
  const found=[];
  for(let j=Math.max(0,index-5);j<=Math.min(reader.length-1,index+5);j++){
    if(j===index||old.get(j)?.length!==1||!content(reader[j].term)||old.get(j)[0]===p)continue;
    const left=Math.min(j,index), right=Math.max(j,index), d=at+j-index;
    if(punctuation.test(text.slice(reader[left].end,reader[right].start)))continue;
    if(!(donor.single.get(old.get(j)[0])||[]).includes(d)||!termsEqual(donor.terms[d],reader[j].term))continue;
    if(reader.slice(left+1,right).some((word,i)=>word.blocked||!termsEqual(word.term,donor.terms[at+left+1+i-index])))continue;
    found.push([j,d,old.get(j)[0]]);
  }
  return found;
}

function morphProof(records,p,kind){
  return {source:'macula',indices:[p],terms:[records[p].surface],kind};
}

function lexicalProjection({reader,records,structure,tags,text,old,free,unused,oet,donors,semantic}){
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const identities=Map.groupBy(records,record=>record.strongsNumber);
  const termIndex=Map.groupBy(oet.terms.flatMap((term,i)=>alternatives(term).filter(content).map(term=>({term,i}))),row=>plain(row.term));
  const printed=Map.groupBy(reader.filter(word=>!word.blocked),word=>plain(word.term));
  const candidates=[],ambiguous=[];
  for(const [i,word] of reader.entries()){
    if(!free(i)||!content(word.term)||printed.get(plain(word.term))?.length!==1)continue;
    const tag=byStart.get(word.start);
    if(tag&&(tag.ids.length!==1||tag.words.filter(token=>content(token.term)).length!==1))continue;
    const eligible=[];
    const directlyPrinted=termIndex.get(plain(word.term))||[];
    const historical=tag?(identities.get(tag.ids[0])||[]).flatMap(record=>{
      const p=record.tokenIndex;
      if(!unused(p)||!structure.trusted[p]?.exact)return [];
      const meaning=mostSpecific((semantic?.get(p)||[]).filter(row=>matchEnglish(word.term,row,record)));
      return meaning?(oet.single.get(p)||[]).flatMap(d=>alternatives(oet.terms[d]).some(term=>matchEnglish(term,meaning,record))?
        [{i:d,meaning}]:[]):[];
    }):[];
    for(const {i:d,meaning} of [...directlyPrinted,...historical]){
      const [p]=oet.owners.get(d)||[];
      const record=records[p];
      if(!unused(p)||!structure.trusted[p]?.exact||tag&&tag.ids[0]!==record.strongsNumber)continue;
      if(verbParticle.test(word.term)&&record.morphology.split('/').some(code=>/^[HA]?V/.test(code)))continue;
      const repeated=identities.get(record.strongsNumber).length>1;
      const oetAnchors=repeated?sameNativeLocal(oet,d,reader,i,old,text,p):[];
      if(repeated&&!oetAnchors.length)continue;
      const corroboration=[];
      for(const donor of donors){
        const matches=(donor.single.get(p)||[]).filter(j=>content(donor.terms[j])&&sourceTerm(word.term,donor.terms[j],record,text));
        if(matches.length!==1)continue;
        const [at]=matches;
        const anchors=repeated?sameNativeLocal(donor,at,reader,i,old,text,p):[];
        if(!repeated||anchors.length)corroboration.push(sourceProof(donor,[at],'same independently positioned English lexical scope',anchors));
      }
      const cherith=structure.trusted[p].owners.map(([,gloss])=>gloss.toLowerCase().trim())
        .find(gloss=>content(gloss)&&sourceTerm(word.term,gloss,record,text));
      if(!corroboration.length&&(repeated||!tag||!cherith&&!meaning))continue;
      const proof=[{source:'reader',indices:[i],terms:[word.term],kind:'exact KJV lexical extent'},
        sourceProof(oet,[d],'published OET English word with exact native ownership',oetAnchors),
        ...corroboration,morphProof(records,p,cherith?'independently authored Cherith lexical match':'exact MACULA native morphology')];
      if(meaning)proof.push({source:'ubs',indices:[p],terms:[meaning.glosses[0]],kind:'positioned independent semantic correspondence',
        sense:meaning.code,ordinal:meaning.ordinal,morpheme:meaning.morpheme});
      eligible.push({spans:[span(word)],positions:[p],method:repeated?'oet-repeated-lexical':meaning?'oet-historical-lexical':'oet-positioned-lexical',
        proof,sources:proof.map(row=>row.source)});
    }
    const scopes=[...Map.groupBy(eligible,row=>row.positions[0]).values()].map(rows=>rows[0]);
    if(scopes.length===1)candidates.push(scopes[0]);
    else if(scopes.length>1)ambiguous.push({start:word.start,end:word.end,positions:scopes.map(row=>row.positions[0]),kind:'competing lexical positions'});
  }
  return {candidates,ambiguous};
}

function unitProjection({reader,records,structure,text,old,free,unused,oet,donors,lockedNative}){
  const groups=[],attachments=[];
  const counts=Map.groupBy(records,record=>record.strongsNumber);
  for(const [p,indices] of oet.single){
    if(lockedNative.has(p)||!structure.trusted[p]?.exact||indices.length<2||indices.length>7||
      indices.some((index,j)=>j&&index!==indices[j-1]+1))continue;
    const record=records[p], scope=indices.map(i=>oet.terms[i]);
    const cores=scope.flatMap((term,i)=>alternatives(term).some(content)?[i]:[]);
    if(cores.length!==1)continue;
    const [core]=cores, startCandidates=[];
    for(let i=0;i+scope.length<=reader.length;i++){
      if(reader.slice(i,i+scope.length).every((word,j)=>!word.blocked&&
        (j===core?sourceTerm(word.term,scope[j],record,text):termsEqual(word.term,scope[j]))&&
        (!j||/^\s+$/.test(text.slice(reader[i+j-1].end,word.start)))))startCandidates.push(i);
    }
    if(startCandidates.length!==1)continue;
    const [start]=startCandidates, head=start+core, printed=scope.map((_,j)=>start+j);
    if(printed.some(i=>i!==head&&!compatibleAffix(reader[i].term,i<head?'before':'after',record)))continue;
    const existing=!unused(p), headOwners=old.get(head);
    if(existing?(headOwners?.length!==1||headOwners[0]!==p):printed.some(i=>!free(i)))continue;
    if(printed.some(i=>!free(i)&&!same(old.get(i)||[],[p])))continue;
    const corroboration=[];
    for(const donor of donors){
      const heads=(donor.single.get(p)||[]).filter(i=>content(donor.terms[i])&&sourceTerm(reader[head].term,donor.terms[i],record,text));
      if(heads.length===1)corroboration.push(sourceProof(donor,heads,'independently positioned lexical head of the complete word unit'));
    }
    const cherith=structure.trusted[p].owners.map(([,gloss])=>gloss.toLowerCase().trim())
      .some(gloss=>content(gloss)&&sourceTerm(reader[head].term,gloss,record,text));
    const repeated=counts.get(record.strongsNumber).length>1;
    if(!existing&&(!corroboration.length&&!cherith||repeated&&(!corroboration.length||
      !sameNativeLocal(oet,indices[core],reader,head,old,text,p).length)))continue;
    const proof=[{source:'reader',indices:printed,terms:printed.map(i=>reader[i].term),kind:'entire eligible printed KJV grammatical unit',
      ...(existing&&{localOwners:[[head,p]]})},sourceProof(oet,indices,'complete published English unit on this exact source word'),
      ...corroboration,morphProof(records,p,'every translated grammatical component agrees with the installed morphology')];
    const sources=proof.map(row=>row.source);
    if(existing){
      for(const i of printed.filter(free))attachments.push({spans:[span(reader[i])],positions:[p],method:'oet-unit-attachment',proof,sources});
    }else groups.push({spans:printed.map(i=>span(reader[i])),positions:[p],method:'oet-closed-unit',proof,sources});
  }
  return {groups,attachments};
}

function cambridgeProjection({reader,records,structure,text,tags,old,free,unused,oet,donors,semantic,cambridge}){
  const seeds=[],ambiguous=[];
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const englishCounts=Map.groupBy(reader,word=>plain(word.term));
  const nativeCounts=Map.groupBy(records,word=>word.strongsNumber);
  for(const hit of cambridge){
    const {p,english}=hit,record=records[p];
    if(!unused(p)||!english.every(free))continue;
    const scope=english.map(i=>reader[i]);
    const heads=english.filter(i=>content(reader[i].term));
    if(heads.length!==1)continue;
    const [head]=heads, word=reader[head], tag=byStart.get(word.start);
    if(tag&&(!same(tag.ids,[record.strongsNumber])||tag.words.filter(w=>content(w.term)).length!==1))continue;
    if(verbParticle.test(word.term)&&record.morphology.split('/').some(code=>/^[HA]?V/.test(code)))continue;
    if(english.some(i=>i!==head&&!compatibleAffix(reader[i].term,i<head?'before':'after',record)))continue;
    if(scope.some((word,j)=>j&&!/^\s+$/.test(text.slice(scope[j-1].end,word.start))))continue;
    const repeated=englishCounts.get(plain(word.term)).length>1||nativeCounts.get(record.strongsNumber).length>1;
    const meaning=mostSpecific((semantic?.get(p)||[]).filter(row=>matchEnglish(word.term,row,record)));
    const supports=term=>sourceTerm(word.term,term,record,text)||Boolean(meaning&&term&&
      alternatives(term).some(value=>matchEnglish(value,meaning,record)));
    const corroboration=[];
    for(const donor of [oet,...donors].filter(Boolean)){
      const indices=(donor.single.get(p)||[]).filter(d=>alternatives(donor.terms[d]).some(content));
      if(indices.length!==1||!supports(donor.terms[indices[0]]))continue;
      const anchors=repeated?sameNativeLocal(donor,indices[0],reader,head,old,text,p):[];
      if(!repeated||anchors.length)corroboration.push(sourceProof(donor,indices,'independently positioned English lexical rendering',anchors));
    }
    const explicit=structure.trusted[p].owners.map(([,gloss])=>gloss.toLowerCase().trim())
      .find(term=>content(term)&&supports(term));
    const independent=new Set(corroboration.map(row=>donorFamily(row.source)));
    const inTag=tag&&scope.every(w=>tag.words.some(t=>t.start===w.start&&t.end===w.end));
    if(repeated?independent.size<2:(!independent.size||!inTag&&independent.size<2)&&!(inTag&&explicit&&meaning))continue;
    const proof=[{source:'reader',indices:english,terms:scope.map(w=>w.term),kind:'exact whole eligible KJV span'},
      {source:'cpb',indices:hit.indices,terms:hit.terms,kind:'statistical proposal in the fingerprinted Cambridge Paragraph Bible',
        key:hit.key,method:hit.method,confidence:hit.confidence,editionRef:hit.editionRef,sourceRef:hit.sourceRef},
      ...corroboration,morphProof(records,p,explicit?'exact native morphology and independently authored Cherith lexical gloss':'exact native morphology')];
    if(inTag)proof.push({source:'crosswire',indices:english,terms:scope.map(w=>w.term),kind:'independently tagged exact KJV extent with compatible native identity'});
    if(meaning)proof.push({source:'ubs',indices:[p],terms:[meaning.glosses[0]],kind:'independent positioned lexical sense',
      sense:meaning.code,morpheme:meaning.morpheme,ordinal:meaning.ordinal});
    seeds.push({spans:scope.map(span),positions:[p],method:'cpb-positioned-lexical',proof,sources:proof.map(row=>row.source)});
  }
  const accepted=seeds.filter(row=>!seeds.some(other=>other!==row&&(
    row.positions[0]===other.positions[0]||row.spans.some(extent=>other.spans.some(scope=>touch(extent,scope))))));
  for(const row of seeds)if(!accepted.includes(row))for(const [start,end] of row.spans)
    ambiguous.push({start,end,positions:row.positions,kind:'conflicting fingerprinted KJV spans'});
  return {accepted,ambiguous};
}

function heading(reader,text,i,step,old){
  for(let j=i+step;reader[j]&&!reader[j].blocked&&Math.abs(i-j)<=5;j+=step){
    const left=Math.min(j,j-step),right=left+1;
    if(!/^\s+$/.test(text.slice(reader[left].end,reader[right].start)))return null;
    if(content(reader[j].term))return old.get(j)?.length===1?[j,old.get(j)[0]]:null;
    if(!swappable.test(reader[j].term))return null;
  }
  return null;
}

function grammaticalProjection({reader,records,structure,text,old,free,oet,lockedNative}){
  const candidates=[],notes=[];
  for(const [i,word] of reader.entries()){
    if(!free(i))continue;
    const matches=[],implicit=[];
    for(const step of [1,-1]){
      const found=heading(reader,text,i,step,old);
      if(!found)continue;
      const [head,p]=found, record=records[p], evidence=oet.native[p];
      if(!evidence||lockedNative.has(p)||!structure.trusted[p]?.exact)continue;
      const rendered=oet.single.get(p)||[];
      const proof=[{source:'reader',indices:[i,head],terms:[word.term,reader[head].term],localOwners:[[head,p]],
        kind:'exact printed construction on an earlier independently verified lexical host'}];
      if(!rendered.some(d=>content(oet.terms[d])))continue;
      const part=compatibleAffix(word.term,step>0?'before':'after',record);
      const auxiliary=step===1&&head===i+1&&supportedAuxiliary.test(word.term)&&evidence.morph.some(code=>hostComponents.auxiliary.test(code));
      const component=part||auxiliary&&'auxiliary';
      const samePrinted=rendered.filter(d=>termsEqual(oet.terms[d],word.term));
      const glossIndex=component?evidence.morph.findIndex((code,k)=>hostComponents[component]?.test(code)&&
        evidence.gloss[k]?.split(/[_=÷+ ]/).some(token=>termsEqual(token,word.term))):-1;
      const independentlyGlossed=glossIndex!==-1||
        component&&structure.trusted[p].parts.some(([, ,code,gloss])=>hostComponents[component]?.test(code)&&
          gloss.toLowerCase().split(/[_=÷+ ]/).some(token=>termsEqual(token,word.term)));
      const ownerPositions=rendered.filter(d=>content(oet.terms[d]));
      const printedHead=samePrinted.length===1?ownerPositions.find(d=>Math.sign(d-samePrinted[0])===step):undefined;
      const exactGlossedComponent=glossIndex!==-1&&head===i+step&&['article','conjunction','preposition'].includes(component);
      if(component&&independentlyGlossed&&(printedHead!==undefined||exactGlossedComponent)){
        const precise=printedHead!==undefined?
          sourceProof(oet,[samePrinted[0],printedHead],'same positioned OET grammatical component and lexical host'):
          {...sourceProof(oet,[ownerPositions[0]],'explicit OET morpheme gloss on the adjacent verified lexical host'),
            wordTableRow:evidence.id,morpheme:glossIndex+1,gloss:evidence.gloss[glossIndex]};
        const shared=[...proof,precise,
          morphProof(records,p,'verified '+component+' component of the native host')];
        matches.push({spans:[span(word)],positions:[p],proof:shared,sources:shared.map(item=>item.source),
          method:component==='auxiliary'?'oet-finite-auxiliary':'oet-typed-attachment'});
      }
      if(step!==1||head!==i+1||!['a','an','to'].includes(word.term)||component)continue;
      const noun=/^Nc.[s]a$/, verb=/^V.c$/;
      const parts=evidence.morph, isInfinitive=word.term==='to'&&parts.some(code=>verb.test(code))&&!parts.some(code=>/^R/.test(code));
      const indefinite=word.term!=='to'&&parts.some(code=>noun.test(code))&&!parts.some(code=>/^(?:Td|Rd|Sp)/.test(code));
      if(!isInfinitive&&!indefinite)continue;
      const owningWord=ownerPositions.find(d=>sourceTerm(reader[head].term,oet.terms[d],record,text));
      if(owningWord===undefined)continue;
      const adjacent=oet.printed[owningWord-1];
      const corresponding=adjacent&&(indefinite?/^an?$/i.test(adjacent.text):/^to$/i.test(adjacent.text));
      if(!corresponding||adjacent.boundary||!adjacent.added&&adjacent.id!==evidence.id)continue;
      const original=morphProof(records,p,isInfinitive?'bare original infinitive':'singular absolute noun with no article morpheme');
      const english=text.slice(word.start,word.end);
      implicit.push({start:word.start,end:word.end,word:english,
        kind:isInfinitive?'English infinitive marker':'English article',
        explanation:isInfinitive?'“'+english+'” introduces the infinitive. The Hebrew or Aramaic verb already has infinitive form.':
          '“'+text.slice(word.start,reader[head].end)+'” uses an indefinite article in English. The original has a singular noun without an article.',
        morphology:[[p,record.surface,record.morphology]],
        evidence:[...proof,sourceProof(oet,[owningWord],'positioned lexical scope with the same English expansion'),original]});
    }
    if(matches.length===1)candidates.push(matches[0]);
    else if(!matches.length&&implicit.length===1)notes.push(implicit[0]);
  }
  return {candidates,notes};
}

function constructProjection({reader,records,structure,text,old,free,oet,lockedNative}){
  const candidates=[],notes=[];
  for(const [i,word] of reader.entries()){
    if(!free(i)||word.term!=='of'&&word.term!=='the')continue;
    const forArticle=word.term==='the';
    const head=forArticle?heading(reader,text,i,1,old):heading(reader,text,i,-1,old);
    if(!head||Math.abs(head[0]-i)!==1)continue;
    const [headIndex,p]=head, native=oet.native[p], record=records[p];
    if(!native||lockedNative.has(p)||!structure.trusted[p]?.exact)continue;
    const owner=(oet.single.get(p)||[]).find(d=>content(oet.terms[d]));
    if(owner===undefined)continue;
    const english=text.slice(word.start,word.end);
    const starts={source:'reader',indices:[i,headIndex],terms:[word.term,reader[headIndex].term],localOwners:[[headIndex,p]],
      kind:'exact English scope with an already verified lexical owner'};
    if(forArticle&&record.strongsNumber==='H3068'&&text.slice(reader[headIndex].start,reader[headIndex].end)==='LORD'&&
      !native.morph.some(code=>/^(?:Td|Rd)$/.test(code))&&oet.terms[owner]==='yhwh'){
      notes.push({start:word.start,end:word.end,word:english,kind:'English article',
        explanation:'The KJV uses an English article with “LORD.” The original uses the divine name without an article.',
        morphology:[[p,record.surface,record.morphology]],evidence:[starts,
          sourceProof(oet,[owner],'original divine name without an article'),morphProof(records,p,'divine name with no original article')]});
      continue;
    }
    const joins=forArticle?headIndex+1:i;
    if(reader[joins]?.term!=='of'||reader[joins].blocked||!native.morph.some(code=>/^Nc..[spdc]*c$/.test(code))||
      forArticle&&!/^\s+$/.test(text.slice(reader[headIndex].end,reader[joins].start)))continue;
    const dependent=heading(reader,text,joins,1,old);
    if(!dependent||dependent[1]===p)continue;
    const [depIndex,q]=dependent, complement=oet.native[q];
    if(!complement||lockedNative.has(q)||!structure.trusted[q]?.exact)continue;
    const node=structure.byPosition[p].find(node=>/^NPofNP$/.test(node.rule)&&node.positions.includes(q)&&node.positions.length<=8);
    if(!node||q<=p||node.parts.length<2||!node.parts.some(([,members])=>members.includes(p)&&!members.includes(q))||
      !node.parts.some(([,members])=>members.includes(q)&&!members.includes(p)))continue;
    const dependentOwner=(oet.single.get(q)||[]).find(d=>content(oet.terms[d]));
    const of=(oet.single.get(p)||[]).find(d=>oet.terms[d]==='of'&&owner<d&&d<dependentOwner);
    if(dependentOwner===undefined||of===undefined)continue;
    const proof=[{...starts,indices:[i,headIndex,depIndex],terms:[word.term,reader[headIndex].term,reader[depIndex].term],
      localOwners:[[headIndex,p],[depIndex,q]]},sourceProof(oet,[owner,of,dependentOwner],'closed nominal relationship with explicitly positioned English of'),
      {source:'macula',indices:[p,q],terms:[record.surface,records[q].surface],kind:'construct noun with separately owned dependent',rule:node.rule}];
    if(!forArticle)candidates.push({spans:[span(word)],positions:[p],proof,sources:proof.map(row=>row.source),method:'oet-construct-attachment'});
    else if(!native.morph.some(code=>/^(?:Td|Rd)$/.test(code))&&complement.morph.some(code=>/^(?:Np|Td|Rd|Sp)/.test(code))){
      notes.push({start:word.start,end:word.end,word:english,kind:'English article',
        explanation:'The KJV uses an article with this noun because its following dependent makes the phrase definite. The original head noun has no separate article here.',
        morphology:[[p,record.surface,record.morphology],[q,records[q].surface,records[q].morphology]],evidence:proof});
    }
  }
  return {candidates,notes};
}

function prepositionProjection({reader,records,structure,text,old,free,unused,oet,lockedNative}){
  const candidates=[],notes=[],ambiguous=[];
  const terms=/^(?:to|unto|from|in|into|on|upon|over|under|with|without|before|after|against|near|among|between|by|at|for)$/;
  for(const [i,word] of reader.entries()){
    if(!free(i)||!terms.test(word.term)&&!/^an?$/.test(word.term))continue;
    const next=heading(reader,text,i,1,old);
    if(!next||next[0]-i>3)continue;
    const [head,q]=next, native=oet.native[q];
    if(!native||lockedNative.has(q)||!structure.trusted[q]?.exact||
      !native.morph.some(part=>/^(?:Nc|Np)/.test(part)))continue;
    const anchor=(oet.single.get(q)||[]).filter(d=>content(oet.terms[d])&&sourceTerm(reader[head].term,oet.terms[d],records[q],text));
    if(anchor.length!==1)continue;
    const [d]=anchor;
    const printed={source:'reader',indices:[i,head],terms:[word.term,reader[head].term],
      localOwners:[[head,q]],kind:'exact KJV phrase with established nominal complement'};
    if(/^an?$/.test(word.term)){
      if(head!==i+1||!native.morph.some(code=>/^Nc.sa$/.test(code))||
        native.morph.some(code=>/^(?:Td|Rd|Sp)/.test(code)))continue;
      const node=structure.byPosition[q].find(node=>node.type==='np'&&node.positions.length<=4&&
        node.positions.every(p=>!oet.native[p]?.morph.some(code=>/^(?:Td|Rd|Sp)/.test(code))));
      const determiner=structure.byPosition[q].some(node=>node.type==='np'&&node.positions.length<=4&&
        node.positions.some(p=>p!==q&&(/^H(?:259|2298)$/.test(records[p].strongsNumber)||
          oet.native[p]?.morph.some(code=>/^(?:Td|Rd|Ac)/.test(code)))));
      if(!node||determiner)continue;
      const start=word.start,end=word.end,english=text.slice(start,end);
      notes.push({start,end,word:english,kind:'English article',
        explanation:'“'+text.slice(start,reader[head].end)+'” uses an indefinite English article. The original noun is singular and has no article in this construction.',
        morphology:[[q,records[q].surface,records[q].morphology]],
        evidence:[printed,sourceProof(oet,[d],'independently positioned nominal head with indefinite native morphology'),
          morphProof(records,q,'singular absolute noun in a short nominal constituent without a determiner')]});
      continue;
    }
    const matches=new Map();
    for(const node of structure.byPosition[q]){
      if(node.type!=='pp'&&!/^(?:PrepNp|Pp2PP)$/.test(node.rule)||node.positions.length>6)continue;
      for(const p of node.positions){
        const row=oet.native[p];
        if(!row||p>=q||!unused(p)||!structure.trusted[p]?.exact||!/^R(?:d)?$/.test(row.morph.join('/'))||
          !node.parts.some(([,members])=>members.includes(p)&&!members.includes(q))||
          !node.parts.some(([,members])=>members.includes(q)&&!members.includes(p)))continue;
        const realized=(oet.single.get(p)||[]).filter(index=>index<d&&d-index<=3&&termsEqual(word.term,oet.terms[index])&&
          !oet.printed.slice(index,d).some(piece=>piece.boundary));
        if(realized.length!==1)continue;
        const proof=[printed,sourceProof(oet,[realized[0],d],'same independently positioned preposition and governed nominal head'),
          {source:'macula',indices:[p,q],terms:[records[p].surface,records[q].surface],kind:'preposition governing this nominal complement',rule:node.rule}];
        matches.set(p,{spans:[span(word)],positions:[p],method:'oet-clause-standalone',proof,sources:proof.map(row=>row.source)});
      }
    }
    if(matches.size===1)candidates.push([...matches.values()][0]);
    else if(matches.size>1)ambiguous.push({start:word.start,end:word.end,positions:[...matches.keys()],kind:'competing prepositional scopes'});
  }
  return {candidates,notes,ambiguous};
}

function closedRun(donor,positions){
  const entries=[...donor.owners].filter(([,owners])=>owners.some(p=>positions.includes(p)));
  if(!entries.length||entries.some(([,owners])=>owners.some(p=>!positions.includes(p)))||
    positions.some(p=>!entries.some(([,owners])=>owners.includes(p))))return null;
  const indices=entries.map(([index])=>index).sort((a,b)=>a-b);
  return indices.every((index,i)=>!i||index===indices[i-1]+1)&&indices.every(index=>donor.terms[index])?indices:null;
}

function phraseProjection({reader,records,structure,text,free,unused,oet,donors}){
  const proposals=[];
  const checked=new Set();
  for(const node of structure.nodes){
    const {positions}=node, key=positions.join(',');
    if(checked.has(key)||positions.length<2||positions.length>10||positions.some(p=>!unused(p)||!structure.trusted[p]?.exact))continue;
    checked.add(key);
    const line=closedRun(oet,positions);
    if(!line||line.length>16||line.some((i,j)=>oet.terms[i].includes('/')||j<line.length-1&&oet.printed[i].boundary))continue;
    const words=line.map(i=>plain(oet.terms[i]));
    if(words.filter(content).length<2)continue;
    const windows=[];
    for(let i=0;i+words.length<=reader.length;i++){
      if(reader.slice(i,i+words.length).every((word,j)=>!word.blocked&&plain(word.term)===words[j]&&
        (!j||!punctuation.test(text.slice(reader[i+j-1].end,word.start)))))windows.push(i);
    }
    if(windows.length!==1)continue;
    const [start]=windows;
    const print=words.map((_,i)=>start+i);
    if(print.some(i=>!free(i)))continue;
    const concordant=donors.flatMap(donor=>{
      const indices=closedRun(donor,positions);
      return indices&&same(words,indices.map(i=>plain(donor.terms[i])))?
        [sourceProof(donor,indices,'same closed English phrase with independently verified native extent')]:[];
    });
    if(!concordant.length)continue;
    const proof=[{source:'reader',indices:print,terms:print.map(i=>reader[i].term),kind:'complete contiguous English phrase without manufactured partitions'},
      sourceProof(oet,line,'published closed OET phrase'),...concordant,
      {source:'macula',indices:positions,terms:positions.map(p=>records[p].surface),kind:'complete native constituent',rule:node.rule}];
    proposals.push({spans:print.map(i=>span(reader[i])),positions,method:'oet-closed-constituent',proof,sources:proof.map(row=>row.source)});
  }
  return proposals;
}

function boundedAnchors(donor,reader,records,old,text){
  const pairs=[];
  for(const [i,positions] of old){
    if(positions.length!==1||!content(reader[i].term))continue;
    const [p]=positions;
    const occurrences=(donor.single.get(p)||[]).filter(d=>content(donor.terms[d])&&sourceTerm(reader[i].term,donor.terms[d],records[p],text));
    if(occurrences.length===1)pairs.push([i,occurrences[0],p]);
  }
  const english=Map.groupBy(pairs,row=>row[0]), native=Map.groupBy(pairs,row=>row[1]);
  return pairs.filter(row=>english.get(row[0]).length===1&&native.get(row[1]).length===1).sort((a,b)=>a[0]-b[0]);
}

function compatibleWindow(term,p,ownerBefore,ownerAfter,structure,records,claimed){
  const record=records[p], native=structure.trusted[p];
  if(!native?.exact)return null;
  if(term==='of'&&ownerBefore===p&&ownerAfter!==p&&
    native.parts.some(([, ,code])=>/^Nc..[spdc]*c$/.test(code))&&
    structure.byPosition[p].some(node=>/NPofNP|Np-Appos|NPDet/i.test(node.rule)&&node.positions.includes(ownerAfter)))
    return 'construct';
  if(ownerBefore===p)return compatibleAffix(term,'after',record);
  if(ownerAfter===p)return compatibleAffix(term,'before',record);
  if(claimed.has(p))return null;
  const original=native.parts;
  const contains=(pattern,word)=>original.some(([, ,code,gloss])=>pattern.test(code)&&
    gloss.toLowerCase().split(/[ _+÷=]/).some(piece=>termsEqual(word,piece)));
  if((term==='and'&&contains(/^C$/,'and')||
      /^(?:to|unto|from|in|on|over|with|before|after)$/.test(term)&&contains(/^R/,term)||
      term==='not'&&contains(/^Tn$/,'not'))&&
      structure.byPosition[p].some(node=>node.positions.length<=16&&node.positions.includes(ownerBefore)&&node.positions.includes(ownerAfter)))return 'standalone';
  return null;
}

function windowProjection({reader,records,structure,text,old,free,unused,lockedNative,oet,donors}){
  const positions=new Map();
  const claimed=new Set([...old.values()].flat());
  const target=/^(?:and|of|the|to|unto|from|in|on|over|with|before|after|my|thy|our|your|his|her|their|we|he|she|i|thou|ye|they|them|you|him|thee|us|me|not)$/;
  for(const donor of [oet,...donors]){
    const anchors=boundedAnchors(donor,reader,records,old,text);
    for(const [leftIndex,left] of anchors.entries())for(let k=leftIndex+1;k<anchors.length;k++){
      const right=anchors[k], width=right[0]-left[0], length=right[1]-left[1];
      if(width>9)break;
      if(width<2||length<2||length>11||left[2]===right[2]||
        /[.;:!?]/.test(text.slice(reader[left[0]].end,reader[right[0]].start)))continue;
      if(anchors.some(pair=>(left[0]<pair[0]&&pair[0]<right[0])!==(left[1]<pair[1]&&pair[1]<right[1])))continue;
      const printed=reader.slice(left[0]+1,right[0]);
      for(const [relative,word] of printed.entries()){
        const i=left[0]+relative+1;
        if(!free(i)||!target.test(word.term)||printed.filter(item=>termsEqual(item.term,word.term)).length!==1)continue;
        const selected=[];
        for(let d=left[1]+1;d<right[1];d++){
          const matching=donor.owners.get(d), p=matching?.[0];
          if(matching?.length!==1||lockedNative.has(p)||(!claimed.has(p)&&!unused(p))||!termsEqual(word.term,donor.terms[d]))continue;
          if(word.term==='of'&&(i!==left[0]+1||right[0]-i>3))continue;
          const role=compatibleWindow(word.term,p,left[2],right[2],structure,records,claimed);
          if(role)selected.push([d,p,role]);
        }
        if(selected.length!==1)continue;
        const [[d,p,role]]=selected;
        const key=i+':'+p;
        const proposal=positions.get(key)||{i,p,role,proof:new Map()};
        if(!proposal.proof.has(donor.id))proposal.proof.set(donor.id,
          sourceProof(donor,[left[1],d,right[1]],'bounded English scope with two locally verified lexical anchors',[left,right]));
        positions.set(key,proposal);
      }
    }
  }
  const verified=[...positions.values()].filter(row=>row.proof.has('oet')&&row.proof.size>1);
  const ambiguous=[],candidates=[];
  for(const [i,rows] of Map.groupBy(verified,row=>row.i)){
    if(rows.length!==1){
      ambiguous.push({start:reader[i].start,end:reader[i].end,positions:rows.map(row=>row.p),kind:'competing bounded grammar positions'});
      continue;
    }
    const [{p,role,proof}]=rows, word=reader[i];
    const sources=[{source:'reader',indices:[i],terms:[word.term],kind:'exact KJV grammatical extent'},
      ...proof.values(),morphProof(records,p,'verified bounded native '+role)];
    candidates.push({spans:[span(word)],positions:[p],proof:sources,sources:sources.map(item=>item.source),
      method:role==='construct'?'oet-construct-attachment':role==='standalone'?'oet-clause-standalone':'oet-clause-attachment'});
  }
  return {candidates,ambiguous};
}

function project({reader,records,tags,alignment,structure,text,protectedRows,positioned,others,semantic,cambridge=[]}){
  if(!structure||!positioned&&!cambridge.length)return {candidates:[],notes:[],ambiguous:[],withheld:0};
  const groups=alignment?.groups||[];
  const occupied=verifiedAnchors(reader,groups);
  const old=verifiedAnchors(reader,groups.filter(group=>!group.completePhrase));
  const knownNotes=new Set((alignment?.reviewNotes||[]).map(([start])=>start));
  const lockedEnglish=protectedRows.flatMap(row=>row.spans), lockedNative=new Set(protectedRows.flatMap(row=>row.positions));
  const claimed=new Set(groups.flatMap(group=>group.original));
  const free=i=>!reader[i].blocked&&!occupied.has(i)&&!knownNotes.has(reader[i].start)&&!lockedEnglish.some(extent=>touch(extent,span(reader[i])));
  const unused=p=>Number.isInteger(p)&&!lockedNative.has(p)&&!claimed.has(p);
  const oet=positioned&&prepareDonor(positioned);
  const donors=others.filter(donor=>['berean','clear','ult'].includes(donor.id)).map(prepareDonor);
  const input={reader,records,tags,structure,text,old,free,unused,oet,donors,lockedNative,semantic};
  const cpb=cambridgeProjection({...input,cambridge});
  if(!oet)return {candidates:cpb.accepted,notes:[],ambiguous:cpb.ambiguous,withheld:0};
  const {candidates:lexical,ambiguous}=lexicalProjection(input);
  const {candidates:grammar,notes}=grammaticalProjection(input);
  const windows=windowProjection(input);
  const constructs=constructProjection(input);
  const prepositions=prepositionProjection(input);
  const units=unitProjection(input);
  for(const note of [...constructs.notes,...prepositions.notes])if(!notes.some(other=>other.start===note.start))notes.push(note);
  ambiguous.push(...windows.ambiguous,...prepositions.ambiguous);
  const attachments=[...windows.candidates,...constructs.candidates,...prepositions.candidates,...units.attachments];
  const rejected=new Set();
  for(const row of attachments){
    if(rejected.has(row.spans[0][0]))continue;
    const i=grammar.findIndex(other=>touch(other.spans[0],row.spans[0]));
    if(i===-1){
      if(row.method==='oet-clause-standalone'){
        if(!lexical.some(other=>same(row.positions,other.positions)&&same(row.spans[0],other.spans[0])))lexical.push(row);
      }
      else grammar.push(row);
    }else if(!same(row.positions,grammar[i].positions)){
      ambiguous.push({start:row.spans[0][0],end:row.spans[0][1],positions:[...row.positions,...grammar[i].positions],
        kind:'competing native attachment positions'});
      rejected.add(row.spans[0][0]);
      grammar.splice(i,1);
    }
  }
  const phrases=phraseProjection(input);
  const proposed=phrases.filter(row=>!lexical.some(other=>other.spans.some(extent=>row.spans.some(scope=>touch(extent,scope)))));
  const novel=[...lexical.filter(row=>!units.groups.some(unit=>same(unit.positions,row.positions)&&
    row.spans.every(extent=>unit.spans.some(span=>same(span,extent))))),...units.groups,...proposed];
  const accepted=novel.filter(row=>!novel.some(other=>other!==row&&(
    row.positions.some(p=>other.positions.includes(p))||row.spans.some(extent=>other.spans.some(scope=>touch(extent,scope))))));
  for(const row of novel.filter(item=>!accepted.includes(item)))for(const [start,end] of row.spans)
    ambiguous.push({start,end,positions:row.positions,kind:'competing complete scopes'});
  const candidates=[...grammar,...accepted];
  for(const row of cpb.accepted){
    const overlaps=candidates.filter(candidate=>row.spans.some(extent=>candidate.spans.some(scope=>touch(extent,scope))));
    if(overlaps.some(other=>!same(other.positions,row.positions))){
      for(const [start,end] of row.spans)ambiguous.push({start,end,positions:[...row.positions,...overlaps.flatMap(other=>other.positions)],
        kind:'Cambridge Paragraph Bible and OET propose different native owners'});
      for(const other of overlaps)candidates.splice(candidates.indexOf(other),1);
      continue;
    }
    if(!overlaps.length&&!candidates.some(other=>other.positions.includes(row.positions[0])))candidates.push(row);
  }
  ambiguous.push(...cpb.ambiguous);
  const dispositions=notes.filter(note=>!candidates.some(row=>row.spans.some(extent=>touch(extent,[note.start,note.end]))));
  return {candidates,notes:dispositions,ambiguous,withheld:novel.length-accepted.length};
}

module.exports={project,closedRun};
