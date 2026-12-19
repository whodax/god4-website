'use strict';

const {lexicalBounds}=require('./audit-kjv-ot-phrase-correspondence');
const {canonical}=require('./word-study-kjv-morphology');
const {sameHistoricalSense}=require('./word-study-kjv-ot-glosses');
const {verifiedAnchors}=require('./word-study-kjv-ot-sequence');
const {forcedPositions}=require('./word-study-positional-growth');
const {compatibleAffix,prepareDonor,plain,safeInflection,usableScope}=require('./word-study-kjv-ot-clauses');
const {tokens}=require('./audit-word-study-corpus');

const sort=values=>[...new Set(values)].sort((a,b)=>a-b);
const equal=(a,b)=>Boolean(a&&b&&a.length===b.length&&a.every((v,i)=>v===b[i]));
const key=values=>values.join(',');
const stem=record=>record.morphology.slice(1).split('/');
const form=value=>value.normalize('NFKD').replace(/[^א-ת]/g,'');
const id=value=>/^\d+[a-z]*(?=$|[^a-z])/i.test(value)?'H'+Number(/^\d+/.exec(value)[0]):null;
const span=word=>[word.start,word.end];
const lexical=term=>term&&lexicalBounds([term])[0]===0;
const isManual=source=>['clear','berean','ult'].includes(source);
const isFamily=source=>source==='clear'?'berean':source;
const families=proof=>new Set(proof.map(p=>isFamily(p.source)));
const authoritative=(record,index)=>record?.tokenIndex===index&&record.status==='authoritative'&&
  !record.sameVerseAlternate&&!record.adjacentReference&&['hebrew','aramaic'].includes(record.language);

function verifiedSyntax(input,records,retokenized=false){
  const [words,nodes]=input||[];
  if(!words||words.some(([position,parts],i)=>position!==i+1||!parts.length)||
    records.some((record,i)=>!authoritative(record,i)))return null;
  const nativeForms=records.map(record=>form(record.surface));
  const sourceForms=words.map(([,parts])=>form(parts.map(part=>part[0]).join('')));
  const strict=equal(nativeForms,sourceForms);
  const scoped=retokenized==='scoped';
  if(!scoped&&(retokenized?strict:!strict))return null;
  if(retokenized&&!scoped&&(nativeForms.some(value=>!value)||sourceForms.some(value=>!value)||
    nativeForms.join('')!==sourceForms.join('')))return null;
  const offsets=forms=>{
    let base=0;
    return forms.map(token=>{
      const start=base;
      base+=token.length;
      return [start,base].join(':');
    });
  };
  const sourceByExtent=retokenized&&!scoped?new Map(offsets(sourceForms).map((extent,i)=>[extent,i])):null;
  const forced=scoped&&!strict?forcedPositions(records,words,(record,entry)=>{
    const parts=entry[1];
    return form(record.surface)===form(parts.map(part=>part[0]).join(''))&&
      parts.every(part=>part[1]===record.morphology[0])&&equal(stem(record),parts.map(part=>part[2].replace(/^c$/,'C')));
  }):null;
  const toSource=forced?nativeForms.map((_,i)=>forced.get(i)):
    sourceByExtent?offsets(nativeForms).map(extent=>sourceByExtent.get(extent)):nativeForms.map((_,i)=>i);
  const toNative=new Map(toSource.flatMap((s,i)=>s===undefined?[]:[[s+1,i]]));
  if(!retokenized&&words.some(([,parts],i)=>parts.some(part=>part[1]!==records[i].morphology[0])))return null;
  const trusted=toSource.map((source,i)=>{
    const parts=words[source]?.[1];
    const record=records[i], installed=stem(record);
    if(!parts||parts.some(part=>part[1]!==record.morphology[0]))return null;
    const normalized=parts.map(part=>part[2].replace(/^c$/,'C'));
    const exact=equal(installed,normalized);
    const owners=parts.flatMap(([, ,morph,gloss,identity])=>id(identity)===record.strongsNumber&&
      /^(?:[NAVD]|P[demif]|T[nr]|R)/.test(morph)&&gloss?[[morph,gloss]]:[]);
    return {exact,owners,parts};
  });
  const clauses=nodes.flatMap(([type,rule,positions,parts])=>{
    if(positions.some(position=>!toNative.has(position))||parts.some(([,entries])=>entries.some(position=>!toNative.has(position))))return [];
    const remapped=positions.map(position=>toNative.get(position));
    if(forced&&(!remapped.length||remapped.some((p,i)=>i&&p-remapped[i-1]!==positions[i]-positions[i-1])))return [];
    return [{type,rule,positions:remapped,parts:parts.map(([role,entries])=>[role,entries.map(position=>toNative.get(position))])}];
  }).sort((a,b)=>a.positions.length-b.positions.length);
  const byPosition=Array.from({length:records.length},()=>[]);
  for(const node of clauses)for(const p of node.positions)byPosition[p]?.push(node);
  if(forced&&!clauses.some(node=>node.positions.length>=3&&node.positions.every((p,i)=>!i||p===node.positions[i-1]+1)))return null;
  return {trusted,nodes:clauses,byPosition,toSource,completeWitness:strict};
}

function bareWords(words){
  const [start,end]=lexicalBounds(words.map(plain));
  return words.slice(start,end);
}

function sameRendering(left,right,record,text){
  if(!left||!right)return false;
  return left===right||safeInflection(left,right,record)||sameHistoricalSense(left,right,record,text);
}

function glossCore(gloss){
  return bareWords(tokens(gloss.replace(/\[[^\]]*\]/g,' ').replace(/\./g,' ')).map(word=>word.term)).join(' ');
}

function lookupFormat(reader,old){
  const starts=new Map(reader.map((word,i)=>[word.start,i]));
  const priorPositions=new Set([...old.values()].flat());
  const asIndices=words=>words.map(word=>starts.get(word.start));
  const available=indices=>indices.length&&indices.every(i=>reader[i]&&!reader[i].blocked&&!old.has(i));
  return {starts,priorPositions,asIndices,available};
}

function donorPairs(donor,reader,old){
  const pairs=[];
  for(const [r,positions] of old){
    if(positions.length!==1||!lexical(reader[r]?.term))continue;
    const matches=(donor.single.get(positions[0])||[]).filter(d=>plain(donor.terms[d])===plain(reader[r].term));
    if(matches.length===1)pairs.push([r,matches[0],positions[0]]);
  }
  return pairs;
}

function localRole(syntax,position,indices,source,donor,reordered=false){
  const pairs=donor.pairs;
  const compounds=syntax.byPosition[position].filter(node=>node.positions.length>=2&&node.positions.length<=19);
  for(const node of compounds){
    const agreed=pairs.filter(([r,d,p])=>p!==position&&node.positions.includes(p)&&
      (reordered||Math.sign(r-indices[0])===Math.sign(d-source[0]))&&Math.abs(r-indices[0])<=12&&Math.abs(d-source[0])<=12&&
      syntax.trusted[p]?.exact);
    if(agreed.length<(reordered?2:1))continue;
    const dominant=node.parts.find(([,positions])=>positions.includes(position));
    if(node.type==='cl'&&(!dominant||!node.parts.some(([role,positions])=>role!==dominant[0]&&agreed.some(([, ,p])=>positions.includes(p)))))continue;
    return {rule:node.rule,native:node.positions,anchors:agreed.slice(0,3)};
  }
  return null;
}

function positionedSubspans(reader,records,tags,donors,old,syntax,text,reserved){
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const previous=new Set([...old.values()].flat());
  const readerStable=i=>reader[i]&&!reader[i].blocked&&!old.has(i)&&!reserved.has(reader[i].start);
  const starts=Map.groupBy(reader.flatMap((w,i)=>readerStable(i)?[i]:[]),i=>plain(reader[i].term));
  const evidence=new Map(), independent=new Map();
  for(const donor of donors){
    for(const group of donor.groups){
      const positions=group.positions;
      if(positions.length!==1||previous.has(positions[0]))continue;
      const [position]=positions,record=records[position],native=syntax.trusted[position];
      if(!native?.exact||native.owners.length!==1)continue;
      const indices=usableScope(group,donor);
      if(!indices.length||indices.length>5)continue;
      const names=indices.map(d=>donor.terms[d]),normalized=names.map(plain);
      const form=canonical(names.join(' '),record),gloss=native.owners[0][1];
      const matchedLexicon=sameRendering(form,canonical(glossCore(gloss),record),record,text);
      const found=[];
      for(const start of starts.get(normalized[0])||[]){
        const targets=normalized.map((_,j)=>start+j);
        if(!targets.every((j,i)=>readerStable(j)&&plain(reader[j].term)===normalized[i]&&
          (!i||/^\s+$/.test(text.slice(reader[j-1].end,reader[j].start)))))continue;
        const lexicalTags=targets.map(j=>byTag.get(reader[j].start));
        if(lexicalTags.some(tag=>tag&&!tag.ids.includes(record.strongsNumber)))continue;
        const tagged=lexicalTags.every(Boolean);
        const evidence=localRole(syntax,position,targets,indices,donor);
        const reordered=!evidence&&localRole(syntax,position,targets,indices,donor,true);
        if(!evidence&&!reordered)continue;
        found.push({targets,tagged,mixed:lexicalTags.some(tag=>tag?.ids.length>1),proof:{
          source:donor.id,indices,terms:names,kind:reordered?'complete reordered constituent':'exact source subspan',...(evidence||reordered)
        }});
      }
      if(found.length!==1)continue;
      const [selection]=found;
      const index=JSON.stringify([selection.targets,position]);
      const item=evidence.get(index)||{targets:selection.targets,position,matchedLexicon,tagged:selection.tagged,
        mixed:selection.mixed,proof:new Map()};
      item.proof.set(donor.id,selection.proof);
      evidence.set(index,item);
      if(!independent.has(key(selection.targets)))independent.set(key(selection.targets),new Set());
      independent.get(key(selection.targets)).add(position);
    }
  }
  const out=[];
  for(const {targets,position,matchedLexicon,tagged,mixed,proof} of evidence.values()){
    if(independent.get(key(targets)).size>1)continue;
    const peers=[...proof.values()];
    const manuals=peers.filter(p=>isManual(p.source));
    const repeated=records.filter(r=>r.strongsNumber===records[position].strongsNumber).length>1;
    const corroborated=families(peers).size>=2&&manuals.length>0;
    // A mixed tag authorizes inspection of a span. Two independently
    // positioned English donors must identify the same complete lexical unit.
    if((!tagged||mixed||repeated)&&(!corroborated||!matchedLexicon&&families(manuals).size<2))continue;
    if(tagged&&!mixed&&!repeated&&!corroborated&&
      !(matchedLexicon&&peers.some(p=>p.source!=='step'&&p.anchors.length>=2)))continue;
    const source=syntax.trusted[position].owners[0][1];
    peers.push({source:'macula',indices:[position],terms:[source],kind:'positioned lexical morphology'});
    out.push({spans:targets.map(i=>span(reader[i])),positions:[position],sources:peers.map(p=>p.source),
      method:mixed?'syntax-partition':tagged?'syntax-positioned-subspan':'syntax-untagged',proof:peers});
  }
  return out;
}

function positionedLexical(reader,records,tags,donors,old,syntax,text){
  const {priorPositions,asIndices,available}=lookupFormat(reader,old);
  const out=[];
  const tagCounts=Map.groupBy(tags.filter(tag=>tag.ids.length===1),tag=>tag.ids[0]);
  for(const tag of tags){
    if(tag.ids.length!==1)continue;
    const [identity]=tag.ids;
    const raw=tag.words.map(word=>word.term);
    const [start,end]=lexicalBounds(raw.map(plain));
    const words=tag.words.slice(start,end), indices=asIndices(words);
    if(words.length>6||!available(indices))continue;
    if(raw.slice(start,end).join(' ')==='let there')continue;
    const occurrences=records.filter(r=>r.strongsNumber===identity);
    const unresolved=occurrences.filter(r=>!priorPositions.has(r.tokenIndex));
    const evidence=[];
    for(const record of unresolved){
      const position=record.tokenIndex, native=syntax.trusted[position];
      if(!native?.exact||native.owners.length!==1)continue;
      const [[morph,gloss]]=native.owners;
      const expected=canonical(words.map(word=>word.term).join(' '),record);
      const actual=canonical(glossCore(gloss),record);
      if(!sameRendering(expected,actual,record,text))continue;
      const proof=[];
      for(const donor of donors){
        const options=(donor.scopes.get(String(position))||[]).flatMap(group=>{
          const source=usableScope(group,donor);
          if(!source.length)return [];
          const terms=source.map(d=>donor.terms[d]);
          const rendering=canonical(terms.join(' '),record);
          if(!sameRendering(expected,rendering,record,text)&&!sameRendering(actual,rendering,record,text))return [];
          const located=localRole(syntax,position,indices,source,donor);
          return [{source:donor.id,indices:source,terms,kind:'positioned predicate or constituent',...(located||{})}];
        });
        if(options.length===1)proof.push(options[0]);
      }
      const contextual=proof.filter(p=>p.anchors?.length);
      const exactMatching=proof.filter(p=>canonical(p.terms.join(' '),record)===expected);
      const structural=syntax.nodes.some(node=>node.positions.includes(position)&&node.positions.length>=2&&node.positions.length<=22);
      const uniqueEnglish=tagCounts.get(identity).length===1&&indices.filter(i=>lexical(reader[i].term)).length>0&&
        records.filter(native=>native.strongsNumber===identity).length===1;
      const asvAndCherith=expected===actual&&exactMatching.some(p=>p.source==='asv'&&
        (p.anchors?.length||uniqueEnglish));
      if(!structural||!proof.some(p=>isManual(p.source))&&!asvAndCherith&&(!contextual.length||families(proof).size<2))continue;
      if(occurrences.length>1){
        const acceptedTags=tagCounts.get(identity).filter(other=>other!==tag&&asIndices(other.words)
          .some(i=>old.get(i)?.length===1&&occurrences.some(r=>old.get(i)[0]===r.tokenIndex)));
        const fullyDisambiguated=unresolved.length===1&&acceptedTags.length===occurrences.length-1&&
          tagCounts.get(identity).length===occurrences.length&&contextual.length>0;
        const independentRole=contextual.some(p=>isManual(p.source))&&families(contextual).size>=2&&exactMatching.length>0;
        if(!fullyDisambiguated&&!independentRole)continue;
      }
      proof.push({source:'macula',indices:[position],terms:[gloss],kind:'Cherith lexical gloss with exact MACULA morphology',morph});
      evidence.push({spans:words.map(span),positions:[position],proof,sources:proof.map(p=>p.source),
        method:occurrences.length>1?'syntax-repeated':'syntax-lexical'});
    }
    if(evidence.length===1)out.push(evidence[0]);
  }
  return out;
}

const positionedParticles={
  H2009:[/^Tm$/,[['behold','lo']]],H1571:[/^(?:D|Ta)$/,[['also','too'],['even']]],
  H3651:[/^(?:D|Ta)$/,[['so','thus']]],H3588:[/^(?:C|Tr|Ta)$/,[['because','for'],['that'],['if']]],
  H834:[/^(?:Tr|Pr)$/,[['that','which','who']]],H1768:[/^(?:Tr|Pr)$/,[['that','which','who']]],
  H3808:[/^Tn$/,[['not']]], H408:[/^Tn$/,[['not']]],
  H589:[/^Pp1.s$/,[['i']]],H595:[/^Pp1.s$/,[['i']]],H587:[/^Pp1.p$/,[['we']]],
  H859:[/^Pp2.s$/,[['thou','you']]],H860:[/^Pp2.p$/,[['ye','you']]],
  H1931:[/^Pp3ms$/,[['he']]],H1932:[/^Pp3ms$/,[['he']]],H1992:[/^Pp3.p$/,[['they']]],
  H1994:[/^Pp3.p$/,[['they']]],H413:[/^R$/,[['unto','to']]],
  H4480:[/^R$/,[['from'],['out of']]],H5921:[/^R$/,[['on','upon'],['over']]],
  H6440:[/^N[^/]*[ac]$/,[['before']]],H176:[/^C$/,[['or']]],
  H5704:[/^R$/,[['until','till'],['unto','to']]],H5973:[/^R$/,[['with']]]
};
function structuralParticles(reader,records,tags,donors,old,syntax){
  const {priorPositions,asIndices,available}=lookupFormat(reader,old);
  const out=[];
  for(const tag of tags){
    if(tag.ids.length!==1||tag.words.length>2)continue;
    const [identity]=tag.ids, rule=positionedParticles[identity];
    const readerIndices=asIndices(tag.words);
    if(!rule||!available(readerIndices))continue;
    const matches=records.filter(record=>record.strongsNumber===identity);
    if(matches.length!==1||priorPositions.has(matches[0].tokenIndex))continue;
    const [record]=matches,position=record.tokenIndex,native=syntax.trusted[position];
    if(!native?.exact||!syntax.byPosition[position].some(node=>node.positions.length>1))continue;
    const rendering=tag.words.map(w=>plain(w.term)).join(' ');
    const readings=rule[1].find(row=>row.map(plain).includes(rendering));
    if(!readings)continue;
    const classes=new Set(readings.map(plain));
    const parts=native.parts.filter(([, ,morph,gloss,lexeme])=>rule[0].test(morph)&&id(lexeme)===identity&&
      classes.has(normGloss(gloss).join(' ')));
    if(parts.length!==1)continue;
    const proof=donors.flatMap(donor=>{
      if(donor.id==='step')return [];
      const options=(donor.scopes.get(String(position))||[]).filter(group=>group.indices.every(i=>equal(donor.owners.get(i),[position]))&&
        classes.has(group.indices.map(i=>plain(donor.terms[i])).join(' ')));
      if(options.length!==1)return [];
      const indices=options[0].indices,terms=indices.map(i=>donor.terms[i]);
      const location=localRole(syntax,position,readerIndices,indices,donor);
      return [{source:donor.id,indices,terms,kind:'independently positioned particle',...(location||{})}];
    });
    if(!proof.some(p=>isManual(p.source))&&
      !proof.some(p=>p.anchors?.length&&p.terms.map(plain).join(' ')===rendering))continue;
    proof.push({source:'macula',indices:[position],terms:[parts[0][3]],kind:'same lexical particle and morphology'});
    out.push({spans:tag.words.map(span),positions:[position],sources:proof.map(p=>p.source),method:'syntax-particle',proof});
  }
  return out;
}

function coherentPhrase(donor,positions){
  const selected=[];
  for(const [index,owners] of donor.owners){
    if(!owners.some(pos=>positions.includes(pos)))continue;
    if(!owners.every(pos=>positions.includes(pos)))return null;
    selected.push(index);
  }
  selected.sort((a,b)=>a-b);
  if(!selected.length||selected.some((index,i)=>!donor.terms[index]||i&&index!==selected[i-1]+1))return null;
  if(!positions.every(pos=>selected.some(index=>donor.owners.get(index).includes(pos))))return null;
  return {indices:selected,terms:selected.map(i=>donor.terms[i])};
}

function completePhrases(reader,records,tags,donors,old,syntax,text){
  const {priorPositions,asIndices,available}=lookupFormat(reader,old);
  const out=[];
  for(const tag of tags){
    const ids=[...new Set(tag.ids)].sort();
    if(ids.length<2||ids.length>6||tag.words.length>12)continue;
    const [first,last]=lexicalBounds(tag.words.map(word=>plain(word.term)));
    const words=tag.words.slice(first,last),indices=asIndices(words);
    if(!available(indices)||words.some((word,i)=>i&&!/^\s+$/.test(text.slice(words[i-1].end,word.start))))continue;
    const target=words.map(word=>plain(word.term));
    const alternatives=new Map();
    for(const node of syntax.nodes){
      const positions=node.positions;
      if(positions.length!==ids.length||positions.some(p=>priorPositions.has(p)||!syntax.trusted[p]?.exact)||
        !equal([...new Set(positions.map(p=>records[p].strongsNumber))].sort(),ids))continue;
      const proof=donors.flatMap(donor=>{
        if(donor.id==='step')return [];
        const scope=coherentPhrase(donor,positions);
        if(!scope)return [];
        const [start,end]=lexicalBounds(scope.terms.map(plain));
        const terms=scope.terms.slice(start,end);
        if(!equal(terms.map(plain).toSorted(),target.toSorted()))return [];
        return [{source:donor.id,indices:scope.indices.slice(start,end),terms,kind:'complete independent phrase'}];
      });
      if(!proof.some(p=>isManual(p.source))||families(proof).size<2)continue;
      const moved=proof.some(p=>!equal(p.terms.map(plain),target));
      if(moved&&proof.filter(p=>isManual(p.source)).length<2)continue;
      proof.push({source:'macula',indices:positions,terms:positions.map(p=>records[p].surface),kind:'complete syntactic constituent',rule:node.rule});
      alternatives.set(key(positions),{spans:words.map(span),positions,proof,sources:proof.map(p=>p.source),
        method:words.length===1?'syntax-compound':'syntax-complete-phrase'});
    }
    if(alternatives.size===1)out.push([...alternatives.values()][0]);
  }
  return out;
}

function independentConstituents(reader,records,tags,donors,old,syntax,text,reserved){
  const taken=new Set([...old.values()].flat());
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const unresolved=reader.map((word,i)=>!word.blocked&&!old.has(i)&&!reserved.has(word.start));
  const proposals=new Map();
  for(const donor of donors){
    if(donor.id==='step')continue;
    for(const group of donor.groups){
      const positions=group.positions;
      if(positions.length!==1||taken.has(positions[0]))continue;
      const [position]=positions,record=records[position],native=syntax.trusted[position];
      if(!native?.exact||native.owners.length!==1)continue;
      const indices=usableScope(group,donor);
      if(!indices.length||indices.length>5)continue;
      const terms=indices.map(i=>donor.terms[i]);
      const target=canonical(terms.join(' '),record);
      const matching=[];
      for(let start=0;start<=reader.length-terms.length;start++){
        const words=reader.slice(start,start+terms.length),spanIndices=words.map((_,i)=>start+i);
        if(!words.every((word,i)=>unresolved[start+i]&&(!i||/^\s+$/.test(text.slice(words[i-1].end,word.start)))))continue;
        const readerTags=words.map(word=>byStart.get(word.start));
        if(readerTags.some(tag=>tag&&!tag.ids.includes(record.strongsNumber)))continue;
        const rendering=canonical(words.map(word=>word.term).join(' '),record);
        if(!sameRendering(rendering,target,record,text))continue;
        const exact=words.every((word,i)=>plain(word.term)===plain(terms[i]));
        const completeTag=readerTags.every(tag=>tag&&equal(tag.ids,[record.strongsNumber])&&
          tag.words.filter(word=>lexical(word.term)).every(word=>words.includes(word)||words.some(w=>w.start===word.start)));
        const location=localRole(syntax,position,spanIndices,indices,donor)||localRole(syntax,position,spanIndices,indices,donor,true);
        if(!location&&!completeTag)continue;
        matching.push({words,start,exact,completeTag,location,rendering});
      }
      if(matching.length!==1)continue;
      const [match]=matching, index=[match.start,match.words.length,position].join(':');
      const proposal=proposals.get(index)||{words:match.words,position,completeTag:match.completeTag,rendering:match.rendering,proof:new Map()};
      proposal.proof.set(donor.id,{source:donor.id,indices,terms,kind:match.exact?'exact independently positioned lexical scope':
        'historical rendering of the same constituent',...(match.location||{}),exact:match.exact});
      proposals.set(index,proposal);
    }
  }
  const results=[];
  for(const {words,position,completeTag,rendering,proof} of proposals.values()){
    const record=records[position], native=syntax.trusted[position];
    const witnesses=[...proof.values()], manual=witnesses.filter(p=>isManual(p.source));
    const exactManual=manual.filter(p=>p.exact);
    if(!exactManual.length)continue;
    const gloss=native.owners[0][1];
    const documented=sameRendering(rendering,canonical(glossCore(gloss),record),record,text);
    const repeat=records.filter(r=>r.strongsNumber===record.strongsNumber).length!==1;
    const framed=exactManual.some(p=>p.anchors?.length);
    const twoPositioned=families(witnesses.filter(p=>p.exact)).size>=2;
    if(repeat&&(!framed||!twoPositioned||!documented))continue;
    if(!completeTag&&(!framed||!twoPositioned||!documented))continue;
    if(!repeat&&completeTag&&!twoPositioned&&!(framed&&documented))continue;
    witnesses.push({source:'macula',indices:[position],terms:[gloss],kind:'verified position and lexical morphology'});
    results.push({spans:words.map(span),positions:[position],sources:witnesses.map(p=>p.source),method:'syntax-independent-constituent',proof:witnesses});
  }
  return results;
}

function wholeNominalPhrases(reader,records,tags,donors,old,syntax,text,reserved){
  const taken=new Set([...old.values()].flat());
  const pending=reader.map((word,i)=>!word.blocked&&!old.has(i)&&!reserved.has(word.start));
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const out=[];
  for(const node of syntax.nodes){
    const positions=node.positions;
    if(node.type!=='np'||positions.length<2||positions.length>5||positions.some(pos=>taken.has(pos)||!syntax.trusted[pos]?.exact))continue;
    if(!positions.every(pos=>stem(records[pos]).some(code=>/^(?:N|A)/.test(code))))continue;
    const identities=new Set(positions.map(pos=>records[pos].strongsNumber));
    if(identities.size!==positions.length)continue;
    const scopes=donors.filter(donor=>donor.id!=='step').flatMap(donor=>{
      const scope=coherentPhrase(donor,positions);
      if(!scope)return [];
      const [a,b]=lexicalBounds(scope.terms.map(plain));
      return b-a>=2&&b-a<=9?[{donor,indices:scope.indices.slice(a,b),terms:scope.terms.slice(a,b)}]:[];
    });
    if(families(scopes.map(({donor})=>({source:donor.id}))).size<2)continue;
    const possible=new Map();
    for(const size of new Set(scopes.map(scope=>scope.terms.length))){
      for(let start=0;start<=reader.length-size;start++){
        const words=reader.slice(start,start+size);
        if(!words.every((word,i)=>pending[start+i]&&(!i||/^\s+$/.test(text.slice(words[i-1].end,word.start)))))continue;
        const wordTags=words.map(word=>byStart.get(word.start));
        if(words.some((word,i)=>lexical(word.term)&&!wordTags[i]))continue;
        const tagged=new Set(wordTags.flatMap(tag=>tag?.ids||[]));
        if(tagged.size!==identities.size||![...tagged].every(identity=>identities.has(identity)))continue;
        const terms=words.map(word=>plain(word.term));
        const proof=scopes.filter(scope=>equal(scope.terms.map(plain),terms));
        if(proof.length<2||!proof.some(scope=>isManual(scope.donor.id)))continue;
        const witnesses=proof.map(({donor,indices,terms})=>({source:donor.id,indices,terms,kind:'same complete English noun phrase'}));
        if(families(witnesses).size<2)continue;
        witnesses.push({source:'macula',indices:positions,terms:positions.map(pos=>records[pos].surface),
          kind:'complete nominal constituent without an English word partition',rule:node.rule});
        possible.set(start+':'+size,{spans:words.map(span),positions,proof:witnesses,sources:witnesses.map(p=>p.source),method:'syntax-complete-phrase'});
      }
    }
    if(possible.size===1)out.push([...possible.values()][0]);
  }
  return out;
}

function directlyGlossedScopes(reader,records,tags,old,syntax,text,reserved){
  const {priorPositions,available,asIndices}=lookupFormat(reader,old);
  const tagCounts=Map.groupBy(tags.filter(tag=>tag.ids.length===1),tag=>tag.ids[0]);
  const nativeCounts=Map.groupBy(records,record=>record.strongsNumber);
  const out=[];
  for(const [identity,entries] of tagCounts){
    const sources=nativeCounts.get(identity);
    if(entries.length!==1||sources?.length!==1)continue;
    const [tag]=entries,[record]=sources,position=record.tokenIndex;
    const native=syntax.trusted[position];
    if(!native?.exact||native.owners.length!==1||priorPositions.has(position))continue;
    const [a,b]=lexicalBounds(tag.words.map(word=>plain(word.term)));
    const words=tag.words.slice(a,b),indices=asIndices(words);
    if(words.length>5||!available(indices)||words.some((word,i)=>reserved.has(word.start)||
      i&&!/^\s+$/.test(text.slice(words[i-1].end,word.start))))continue;
    const [morph,gloss]=native.owners[0];
    if(!/^[NAV]/.test(morph))continue;
    const expected=canonical(words.map(word=>word.term).join(' '),record);
    if(!expected||expected!==canonical(glossCore(gloss),record))continue;
    // Require an established lexical neighbor in the same syntax unit and
    // compare every exact KJV occurrence of this expression before projecting.
    if(reader.filter((_,i)=>i+words.length<=reader.length&&reader.slice(i,i+words.length)
      .every((word,j)=>plain(word.term)===plain(words[j].term))).length!==1)continue;
    const matching=syntax.byPosition[position].filter(node=>node.positions.length>=2&&node.positions.length<=12).flatMap(node=>
      [...old].flatMap(([r,owners])=>owners.length===1&&owners[0]!==position&&node.positions.includes(owners[0])&&
        lexical(reader[r].term)&&Math.abs(r-indices[0])<=9?[[node,r,owners[0]]]:[]));
    if(!matching.length)continue;
    const proof=[{source:'crosswire',indices,terms:words.map(word=>word.term),kind:'exact eligible KJV lexical extent'},
      {source:'macula',indices:[position],terms:[gloss],kind:'same independently authored Cherith English rendering',morph,
        rule:matching[0][0].rule,localOwners:matching.map(([,r,owner])=>[r,owner]).filter(([r,p],i,all)=>
          all.findIndex(([reader,native])=>reader===r&&native===p)===i)}];
    out.push({spans:words.map(span),positions:[position],sources:proof.map(p=>p.source),method:'syntax-cherith-exact',proof});
  }
  return out;
}

const grammaticalWords=/^(?:and|the|i|we|thou|ye|you|he|she|they|my|our|thy|thine|your|his|her|their|me|us|thee|him|them|to|unto|in|into|from|of|as|by|at|with|for)$/;
const interior=/^(?:the|a|an|my|our|thy|your|his|her|their|shall|will|had|hath|has|do|doth|did|not|also)$/;
const normGloss=gloss=>tokens(gloss.replace(/\[[^\]]*\]/g,' ').replace(/\./g,' ')).map(word=>plain(word.term));

function syntacticAttachments(reader,records,tags,donors,old,syntax,text,expanded){
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const adjacent=(a,b)=>/^\s+$/.test(text.slice(reader[Math.min(a,b)].end,reader[Math.max(a,b)].start));
  const out=[];
  for(const [i,word] of reader.entries()){
    if(word.blocked||old.has(i)||!grammaticalWords.test(word.term))continue;
    const candidates=[];
    for(const direction of [1,-1]){
      let head=i+direction;
      while(reader[head]&&!reader[head].blocked&&interior.test(reader[head].term)&&Math.abs(head-i)<4&&adjacent(head,head-direction))head+=direction;
      if(!reader[head]||reader[head].blocked||!lexical(reader[head].term)||!adjacent(head,head-direction))continue;
      const position=single(old.get(head)),native=syntax.trusted[position],record=records[position];
      const tag=byTag.get(word.start);
      if(!native?.exact||tag?.ids.some(id=>id!==record.strongsNumber)||
        [...old].some(([k,v])=>v.includes(position)&&plain(reader[k].term)===plain(word.term)))continue;
      const origin=word.term==='of'&&direction===1&&stem(record).some((part,index)=>
        /^Rd?$/.test(part)&&form(record.surface.split('/')[index]||'')==='מ');
      const relation=origin?'preposition':compatibleAffix(word.term,direction===1?'before':'after',record);
      if(!relation)continue;
      const eligibleMorpheme={
        article:/^(?:Td|Rd)$/, conjunction:/^C$/, subject:/^V.[piwq]/, object:/^Sp/,
        possession:/^Sp/, preposition:/^Rd?$/
      }[relation];
      const independent=native.parts.filter(([, ,morph,gloss])=>eligibleMorpheme.test(morph)&&normGloss(gloss).includes(plain(word.term)));
      if(independent.length!==1)continue;
      const node=syntax.nodes.filter(node=>node.positions.includes(position)&&node.positions.length>=2&&node.positions.length<=18)
        .sort((a,b)=>a.positions.length-b.positions.length).find(node=>
          relation==='subject'?node.type==='cl'&&node.parts.some(([role,list])=>role==='v'&&list.includes(position))&&
            !node.parts.some(([role,list])=>role==='s'&&list.some(p=>p!==position)):
          relation==='article'?node.type==='np'||node.type==='pp':
          relation==='object'?node.type==='cl':true);
      if(!node)continue;
      const sourced=donors.flatMap(donor=>{
        if(donor.id==='step')return [];
        const terms=donor.single.get(position)||[];
        const core=terms.filter(d=>plain(donor.terms[d])===plain(reader[head].term));
        if(core.length!==1)return [];
        const [d]=core;
        const additions=terms.filter(k=>Math.sign(d-k)===direction&&Math.abs(d-k)<=5&&plain(donor.terms[k])===plain(word.term));
        if(additions.length>1)return [];
        if(!additions.length){
          // Cherith supplies the actual English affix rendering. CrossWire
          // supplies the exact English boundary when another independently
          // positioned text renders the lexical host without spelling it out.
          if(!isManual(donor.id)||!tag||!equal(tag.ids,[record.strongsNumber])||!tag.words.some(w=>w.start===reader[head].start)||
            !['article','conjunction','preposition','possession'].includes(relation))return [];
          return [{source:donor.id,indices:[d],terms:[donor.terms[d]],anchor:[head,d,position],kind:'positioned host with exact tagged affix scope'}];
        }
        return [{source:donor.id,indices:[additions[0],d],terms:[donor.terms[additions[0]],donor.terms[d]],anchor:[head,d,position],
          kind:'positioned English morphology'}];
      });
      const exactHost=tag&&equal(tag.ids,[record.strongsNumber])&&tag.words.some(w=>w.start===reader[head].start);
      if(expanded&&!sourced.length&&exactHost&&['article','conjunction','preposition','subject','object','possession'].includes(relation)){
        sourced.push({source:'crosswire',indices:[i,head],terms:[reader[i].term,reader[head].term],
          localOwners:[[head,position]],kind:'exact independently tagged English attachment and verified host'});
      }
      if(!sourced.length)continue;
      const proof=[...sourced,{source:'macula',indices:[position],terms:[independent[0][3]],kind:relation,rule:node.rule}];
      candidates.push({spans:[span(word)],positions:[position],sources:proof.map(p=>p.source),method:'syntax-'+relation,proof});
    }
    if(candidates.length===1)out.push(candidates[0]);
  }
  return out;
}

function widerConstructs(reader,records,tags,donors,old,syntax,text,expanded){
  const tagged=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag.ids])));
  const out=[];
  for(let i=1;i+1<reader.length;i++){
    const word=reader[i],head=reader[i-1];
    if(word.blocked||head.blocked||word.term!=='of'||old.has(i)||!lexical(head.term)||
      !/^\s+$/.test(text.slice(head.end,word.start)))continue;
    const position=single(old.get(i-1)),record=records[position];
    if(!syntax.trusted[position]?.exact||!stem(record).some(m=>/^N[^/]+c$/.test(m))||
      stem(record).some(m=>/^Sp/.test(m))||[...old].some(([j,refs])=>refs.includes(position)&&reader[j].term==='of'))continue;
    const possibilities=[];
    for(let j=i+1;j<reader.length&&j<=i+5;j++){
      const right=reader[j];
      if(right.blocked||!/^\s+$/.test(text.slice(reader[j-1].end,right.start)))break;
      const other=single(old.get(j));
      if(other===null||other!==position+1||!syntax.trusted[other]?.exact||
        !stem(records[other]).some(m=>/^N[cgp]/.test(m)))continue;
      if(tagged.get(word.start)?.some(id=>id!==record.strongsNumber&&id!==records[other].strongsNumber))continue;
      const n=syntax.byPosition[position].find(node=>node.type==='np'&&/^NPofNP/.test(node.rule)&&
        node.positions[0]===position&&node.positions.includes(other)&&node.positions.length<=7);
      if(!n)continue;
      const proof=donors.flatMap(donor=>{
        if(!isManual(donor.id))return [];
        const l=(donor.single.get(position)||[]).filter(k=>plain(donor.terms[k])===plain(head.term));
        const r=(donor.single.get(other)||[]).filter(k=>plain(donor.terms[k])===plain(right.term));
        if(l.length!==1||r.length!==1||r[0]<=l[0]+1||r[0]-l[0]>5)return [];
        const link=donor.terms.indexOf('of',l[0]+1);
        if(link<0||link>=r[0]||donor.owners.get(link)?.some(p=>p!==position&&p!==other))return [];
        return [{source:donor.id,indices:[l[0],link,r[0]],terms:[donor.terms[l[0]],'of',donor.terms[r[0]]],
          anchors:[[i-1,l[0],position],[j,r[0],other]],kind:'aligned construct head and nominal dependent'}];
      });
      const complement=n.parts.find(([role,refs])=>role==='np'&&refs.includes(other));
      if(expanded&&!proof.length&&complement&&syntax.trusted[other].owners.length===1&&
        normGloss(syntax.trusted[other].owners[0][1])[0]==='of'){
        proof.push({source:'macula',indices:[other],terms:[syntax.trusted[other].owners[0][1]],
          localOwners:[[i-1,position],[j,other]],kind:'independently glossed native genitive dependent'});
      }
      if(!proof.length)continue;
      const structure={source:'macula',indices:[position,other],terms:[record.surface,records[other].surface],
        kind:'construct noun phrase',rule:n.rule};
      if(proof[0].source==='macula')Object.assign(proof[0],{rule:n.rule,completeNative:structure.indices});
      else proof.push(structure);
      possibilities.push({spans:[span(word)],positions:[position],sources:proof.map(p=>p.source),method:'syntax-construct',proof});
    }
    if(possibilities.length===1)out.push(possibilities[0]);
  }
  return out;
}

function reorderedConjunctions(reader,records,tags,donors,old,syntax,text){
  const tagged=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag.ids])));
  const out=[];
  for(const [i,w] of reader.entries()){
    if(w.blocked||w.term!=='and'||old.has(i))continue;
    const parts=[];
    for(let j=i+1;j<reader.length&&j<=i+7;j++){
      if(reader[j].blocked||!/^\s+$/.test(text.slice(reader[j-1].end,reader[j].start)))break;
      const id=single(old.get(j));
      if(id!==null&&lexical(reader[j].term)&&syntax.trusted[id]?.exact)parts.push([j,id]);
    }
    const possibilities=[];
    for(const [verb,position] of parts){
      const native=syntax.trusted[position];
      if(!stem(records[position]).some(code=>/^V.[piwq][123]/.test(code))||
        !native.parts.some(([, ,morph,gloss])=>morph==='C'&&normGloss(gloss).includes('and'))||
        tagged.get(w.start)?.some(id=>id!==records[position].strongsNumber)||
        [...old].some(([j,owners])=>reader[j].term==='and'&&owners.includes(position)))continue;
      for(const [subject,owner] of parts){
        if(subject>=verb||owner===position||nativeSubjectConjunction(syntax,owner))continue;
        const clause=syntax.byPosition[position].find(node=>node.type==='cl'&&node.positions.length<=17&&
          node.parts.some(([role,refs])=>role==='v'&&equal(refs,[position]))&&
          node.parts.some(([role,refs])=>role==='s'&&refs.includes(owner)));
        if(!clause)continue;
        const proof=donors.flatMap(donor=>{
          if(!isManual(donor.id))return [];
          const v=(donor.single.get(position)||[]).filter(j=>plain(donor.terms[j])===plain(reader[verb].term));
          const s=(donor.single.get(owner)||[]).filter(j=>plain(donor.terms[j])===plain(reader[subject].term));
          if(v.length!==1||s.length!==1||Math.abs(v[0]-s[0])>7)return [];
          const conjunction=(donor.single.get(position)||[]).filter(j=>donor.terms[j]==='and'&&
            j<Math.min(v[0],s[0])&&Math.min(v[0],s[0])-j<=4);
          if(conjunction.length!==1)return [];
          return [{source:donor.id,indices:[conjunction[0],s[0],v[0]],terms:['and',donor.terms[s[0]],donor.terms[v[0]]],
            anchors:[[subject,s[0],owner],[verb,v[0],position]],kind:'reordered finite clause'}];
        });
        if(!proof.length)continue;
        proof.push({source:'macula',indices:[position,owner],terms:[records[position].surface,records[owner].surface],
          kind:'finite clause with explicit connector',rule:clause.rule});
        possibilities.push({spans:[span(w)],positions:[position],sources:proof.map(p=>p.source),method:'syntax-conjunction',proof});
      }
    }
    const positions=sort(possibilities.flatMap(row=>row.positions));
    if(positions.length===1)out.push(possibilities[0]);
  }
  return out;
}

const nativeSubjectConjunction=(syntax,i)=>syntax.trusted[i].parts.some(([, ,morph])=>morph==='C');

const normalizedTitle=word=>/^(?:lord|yahweh|jehovah|god)$/i.test(word||'');
const single=positions=>positions?.length===1?positions[0]:null;

function titleNotes(reader,records,old,tags,donors,syntax,text){
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const out=[];
  for(let i=0;i+1<reader.length;i++){
    const word=reader[i],next=reader[i+1];
    if(word.blocked||next.blocked||word.term!=='the'||old.has(i)||
      !/^\s+$/.test(text.slice(word.end,next.start))||!/^LORD$/.test(text.slice(next.start,next.end)))continue;
    const position=single(old.get(i+1)),record=records[position];
    if(!syntax.trusted[position]?.exact||record.strongsNumber!=='H3068'||!stem(record).includes('Np')||
      stem(record).some(code=>/^(?:Td|Rd|Sp)/.test(code)))continue;
    const tag=byTag.get(word.start);
    if(tag&&(!equal(tag.ids,['H3068'])||!tag.words.some(w=>w.start===next.start)))continue;
    const proof=donors.flatMap(donor=>{
      if(!isManual(donor.id))return [];
      const found=(donor.single.get(position)||[]).filter(j=>normalizedTitle(donor.terms[j]));
      return found.length===1?[{source:donor.id,indices:found,terms:found.map(j=>donor.terms[j]),
        anchor:[i+1,found[0],position],kind:'independent name rendering'}]:[];
    });
    if(!proof.length)continue;
    out.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'English article',
      explanation:'The KJV uses “the” with its title “LORD.” The Hebrew here uses the personal name YHWH without a separate article.',
      morphology:[[position,record.surface,record.morphology]],evidence:proof});
  }
  return out;
}

const copula=/^(?:am|art|is|are|was|wast|were|wert)$/;
const bareFinite=record=>stem(record).some(code=>/^V.[pqw][123]/.test(code));
const noteMorphology=(positions,records)=>positions.map(i=>[i,records[i].surface,records[i].morphology]);

function clauseNotes(reader,records,tags,donors,old,syntax,text){
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const out=[];
  for(const [i,w] of reader.entries()){
    if(w.blocked||old.has(i)||!(copula.test(w.term)||w.term==='did'))continue;
    const auxiliary=w.term==='did';
    const a=i-1,b=i+(auxiliary?2:1),left=reader[a],right=reader[b];
    if(!left||!right||left.blocked||right.blocked||!/^\s+$/.test(text.slice(left.end,w.start))||
      !/^\s+$/.test(text.slice(w.end,reader[i+1].start))||auxiliary&&
      (reader[i+1].term!=='not'||reader[i+1].blocked||!/^\s+$/.test(text.slice(reader[i+1].end,right.start))))continue;
    const u=single(old.get(auxiliary?i+1:a)),v=single(old.get(b));
    if(u===null||v===null||u===v||!syntax.trusted[u]?.exact||!syntax.trusted[v]?.exact)continue;
    if(byTag.get(w.start)?.ids.some(id=>id!==records[u].strongsNumber&&id!==records[v].strongsNumber))continue;
    const positions=sort([u,v]);
    const matching=syntax.nodes.filter(node=>node.type==='cl'&&node.positions.includes(u)&&node.positions.includes(v)&&
      node.positions.length<=18).filter(node=>{
        if(auxiliary)return bareFinite(records[v])&&records[v].strongsNumber!=='H6213'&&
          ['H408','H3808'].includes(records[u].strongsNumber)&&node.parts.some(([role,entries])=>role==='v'&&entries.includes(v))&&
          !node.positions.some(index=>index!==v&&stem(records[index]).some(code=>/^V/.test(code)));
        return !node.positions.some(index=>stem(records[index]).some(code=>/^V/.test(code)))&&
          node.parts.some(([role,entries])=>role==='s'&&entries.includes(u))&&
          node.parts.some(([role,entries])=>role==='p'&&entries.includes(v));
      });
    if(!matching.length)continue;
    const node=matching.toSorted((first,last)=>first.positions.length-last.positions.length)[0];
    const proof=donors.flatMap(donor=>{
      if(!isManual(donor.id))return [];
      const leftPositions=(donor.single.get(u)||[]).filter(j=>plain(donor.terms[j])===plain(reader[auxiliary?i+1:a].term));
      const rightPositions=(donor.single.get(v)||[]).filter(j=>
        sameRendering(canonical(donor.terms[j],records[v]),canonical(right.term,records[v]),records[v],text));
      if(leftPositions.length!==1||rightPositions.length!==1)return [];
      const [l]=leftPositions,[r]=rightPositions;
      if(auxiliary){
        if(r!==l+1||['do','does','did'].includes(donor.terms[l-1]))return [];
        return [{source:donor.id,indices:[l,r],terms:[donor.terms[l],donor.terms[r]],
          anchors:[[i+1,l,u],[b,r,v]],kind:'independent negative finite verb'}];
      }
      if(r!==l+2||!copula.test(donor.terms[l+1]||'')||donor.owners.has(l+1)&&
        !donor.owners.get(l+1).every(pos=>positions.includes(pos)))return [];
      return [{source:donor.id,indices:[l,l+1,r],terms:[donor.terms[l],donor.terms[l+1],donor.terms[r]],
        anchors:[[a,l,u],[b,r,v]],kind:'independently rendered copula'}];
    });
    if(!proof.length)continue;
    const language=records[v].language==='aramaic'?'Aramaic':'Hebrew';
    const phrase=text.slice(w.start,right.end);
    const explanation=auxiliary?'“Did” helps form the past-tense negative “'+phrase+'.” The '+language+
      ' uses its negative particle and the inflected action verb without a separate auxiliary.':
      'The KJV uses “'+w.displayWord+'” to connect the subject with what is said about it. The '+language+
        ' expresses that relationship through the two parts of the clause without a separate verb for “be.”';
    proof.push({source:'macula',indices:positions,terms:positions.map(p=>records[p].surface),kind:'syntactic clause',rule:node.rule});
    out.push({start:w.start,end:w.end,word:text.slice(w.start,w.end),kind:auxiliary?'English auxiliary':'English linking verb',
      explanation,morphology:noteMorphology(positions,records),evidence:proof});
  }
  return out;
}

function impersonalNotes(reader,records,tags,donors,old,syntax,text){
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag.ids])));
  const out=[];
  for(const [i,w] of reader.entries()){
    if(w.blocked||w.term!=='it'||old.has(i))continue;
    const next=reader.slice(i+1,i+4);
    if(next.length!==3||next.some(word=>word.blocked)||next.map(word=>word.term).join(' ')!=='came to pass'||
      !/^it came to pass$/i.test(text.slice(w.start,next[2].end)))continue;
    const position=single(old.get(i+1));
    if(!syntax.trusted[position]?.exact||records[position].strongsNumber!=='H1961'||
      !stem(records[position]).some(code=>/^V.w3ms$/.test(code))||
      byTag.get(w.start)?.some(id=>id!=='H1961'))continue;
    const clause=syntax.byPosition[position].find(n=>n.type==='cl'&&
      n.parts.some(([role,positions])=>role==='v'&&positions.includes(position))&&
      !n.parts.some(([role,positions])=>role==='s'&&positions.some(p=>p!==position)));
    if(!clause)continue;
    const proof=donors.flatMap(donor=>{
      if(!isManual(donor.id))return [];
      const options=(donor.scopes.get(String(position))||[]).filter(group=>
        /^\s*(?:and |now )?(?:it came to pass|it happened|it came about|it occurred)\s*$/.test(group.indices.map(j=>donor.terms[j]).join(' ')));
      if(options.length!==1)return [];
      const indices=options[0].indices;
      return [{source:donor.id,indices,terms:indices.map(j=>donor.terms[j]),kind:'independent narrative formula'}];
    });
    if(!proof.length)continue;
    proof.push({source:'macula',indices:[position],terms:[records[position].surface],kind:'impersonal narrative verb',rule:clause.rule});
    out.push({start:w.start,end:w.end,word:text.slice(w.start,w.end),kind:'English impersonal subject',
      explanation:'“It” is the grammatical subject of the KJV formula “it came to pass.” The Hebrew introduces what happened with a single verb and names no separate subject for “it.”',
      morphology:noteMorphology([position],records),evidence:proof});
  }
  return out;
}

function volitiveNotes(reader,records,tags,donors,old,syntax,text){
  const tagged=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag.ids])));
  const roles={us:/^V.h1.p$/,him:/^V.j3ms$/,her:/^V.j3fs$/,them:/^V.j3.p$/};
  const out=[];
  for(let i=0;i+2<reader.length;i++){
    const [word,pronoun,verb]=reader.slice(i,i+3);
    if(word.blocked||word.term!=='let'||old.has(i)||pronoun.blocked||verb.blocked||
      !Object.hasOwn(roles,pronoun.term)||!lexical(verb.term)||
      !/^\s+$/.test(text.slice(word.end,pronoun.start))||!/^\s+$/.test(text.slice(pronoun.end,verb.start)))continue;
    const position=single(old.get(i+2)),record=records[position];
    if(!syntax.trusted[position]?.exact||!stem(record).some(morph=>roles[pronoun.term].test(morph))||
      tagged.get(word.start)?.some(id=>id!==record.strongsNumber))continue;
    const clause=syntax.byPosition[position].find(node=>node.type==='cl'&&node.parts.some(([role,refs])=>role==='v'&&equal(refs,[position])));
    if(!clause)continue;
    const proof=donors.flatMap(donor=>{
      if(!isManual(donor.id))return [];
      const d=(donor.single.get(position)||[]).filter(j=>plain(donor.terms[j])===plain(verb.term));
      if(d.length!==1)return [];
      const [j]=d;
      if(donor.terms[j-1]!==pronoun.term||donor.terms[j-2]!=='let'||
        donor.owners.get(j-2)?.some(p=>p!==position)||donor.owners.get(j-1)?.some(p=>p!==position))return [];
      return [{source:donor.id,indices:[j-2,j-1,j],terms:[donor.terms[j-2],donor.terms[j-1],donor.terms[j]],
        anchor:[i+2,j,position],kind:'independent volitive rendering'}];
    });
    if(!proof.length)continue;
    proof.push({source:'macula',indices:[position],terms:[record.surface],kind:'explicit jussive or cohortative morphology',rule:clause.rule});
    const language=record.language==='aramaic'?'Aramaic':'Hebrew';
    out.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'English urging or wish',
      explanation:'“Let” frames the action as an urging or wish in “'+text.slice(word.start,verb.end)+'.” The '+language+
        ' marks that force in the form of the action verb, without a separate verb meaning “allow.”',
      morphology:noteMorphology([position],records),evidence:proof});
  }
  return out;
}

function interjectionNotes(reader,records,tags,donors,old,syntax,text){
  const literal=records.filter(record=>record.strongsNumber==='H2486'&&syntax.trusted[record.tokenIndex]?.exact&&
    stem(record).some(code=>/^T[jar]$/.test(code)));
  if(literal.length!==1)return [];
  const [record]=literal,p=record.tokenIndex;
  const tagged=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag.ids])));
  const out=[];
  for(let i=0;i+1<reader.length;i++){
    const phrase=reader.slice(i,i+3);
    const say=phrase.map(w=>w.term).join(' ');
    const forbid=say.startsWith('god forbid ');
    if(!forbid&&say!=='far be it')continue;
    const opening=forbid?1:0;
    if(phrase.slice(0,forbid?2:3).some(w=>w.blocked)||single(old.get(i+opening))!==p)continue;
    const proof=donors.flatMap(donor=>{
      if(!isManual(donor.id))return [];
      const options=(donor.scopes.get(String(p))||[]).filter(group=>
        /^(?:(?:far be it|far be that)|never|certainly not)$/.test(group.indices.map(j=>donor.terms[j]).join(' ')));
      if(options.length!==1)return [];
      const indices=options[0].indices;
      return [{source:donor.id,indices,terms:indices.map(j=>donor.terms[j]),kind:'independently positioned refusal'}];
    });
    if(!proof.length)continue;
    proof.push({source:'macula',indices:[p],terms:[record.surface],kind:'single refusal interjection'});
    for(const j of forbid?[i]:[i+1,i+2]){
      const word=reader[j];
      if(old.has(j)||tagged.get(word.start)?.some(id=>id!=='H2486'))continue;
      out.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'English refusal idiom',
        explanation:forbid?'“God forbid” is the KJV expression for emphatically rejecting the idea. This Hebrew interjection gives the refusal without naming God separately.':
          '“Far be it” emphatically rejects the idea or action described. The Hebrew expresses the refusal with one interjection.',
        morphology:noteMorphology([p],records),evidence:proof});
    }
  }
  return out;
}

function presentationalNotes(reader,records,tags,donors,old,syntax,text){
  const tagged=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag.ids])));
  const constructions={came:'H935',arose:'H6965'};
  const contiguous=(a,b)=>/^\s+$/.test(text.slice(reader[a].end,reader[b].start));
  const out=[];
  for(let i=0;i+2<reader.length;i++){
    const word=reader[i],verb=reader[i+1];
    if(word.blocked||verb.blocked||word.term!=='there'||old.has(i)||!Object.hasOwn(constructions,verb.term)||!contiguous(i,i+1))continue;
    if(i>0&&contiguous(i-1,i)&&!['and','then','behold','when','that'].includes(reader[i-1].term))continue;
    const v=single(old.get(i+1)),verbRecord=records[v];
    if(!syntax.trusted[v]?.exact||verbRecord.strongsNumber!==constructions[verb.term]||!bareFinite(verbRecord)||
      tagged.get(word.start)?.some(identity=>identity!==verbRecord.strongsNumber))continue;
    const candidates=[];
    for(let j=i+2;j<=i+6&&reader[j]&&contiguous(j-1,j);j++){
      if(reader[j].blocked||!lexical(reader[j].term))continue;
      const s=single(old.get(j));
      if(s===null||!syntax.trusted[s]?.exact||!stem(records[s]).some(m=>/^N(?:c|p)/.test(m)))continue;
      const clause=syntax.byPosition[v].find(node=>node.type==='cl'&&node.positions.length<=15&&node.positions.includes(s)&&
        node.parts.some(([role,refs])=>role==='s'&&refs.includes(s))&&node.parts.some(([role,refs])=>role==='v'&&equal(refs,[v]))&&
        !node.positions.some(p=>['H8033','H6311','H2008'].includes(records[p].strongsNumber)));
      if(!clause)continue;
      const proof=donors.filter(donor=>isManual(donor.id)).flatMap(donor=>{
        const vOptions=(donor.single.get(v)||[]).filter(d=>plain(donor.terms[d])===plain(verb.term));
        const sOptions=(donor.single.get(s)||[]).filter(d=>plain(donor.terms[d])===plain(reader[j].term));
        if(vOptions.length!==1||sOptions.length!==1)return [];
        const [a]=vOptions,[b]=sOptions;
        if(b>=a||a-b>7||donor.terms.slice(Math.max(0,b-1),a+2).includes('there'))return [];
        return [{source:donor.id,indices:[b,a],terms:[donor.terms[b],donor.terms[a]],
          anchors:[[i+1,a,v],[j,b,s]],kind:'same finite event with the subject stated directly'}];
      });
      if(!proof.length)continue;
      proof.push({source:'macula',indices:[v,s],terms:[verbRecord.surface,records[s].surface],kind:'positioned verb and named or nominal subject',rule:clause.rule});
      candidates.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'English presentational subject',
        explanation:'“There” introduces the subject that follows the verb. The original clause states who or what '+verb.term+
          ' directly, without a separate word meaning “there.”',morphology:noteMorphology([v,s],records),evidence:proof});
    }
    if(candidates.length===1)out.push(candidates[0]);
  }
  return out;
}

function tenseAttachments(reader,records,tags,donors,old,syntax,text){
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const rules={
    shall:[['shall','will'],/^V.[iw][123]/],will:[['shall','will'],/^V.[iw][123]/],
    hath:[['has','have'],/^V.p[123]/],hast:[['has','have'],/^V.p[123]/],
    has:[['has','have'],/^V.p[123]/],have:[['has','have'],/^V.p[123]/]
  };
  const out=[];
  for(const [i,word] of reader.entries()){
    if(!Object.hasOwn(rules,word.term)||word.blocked||old.has(i))continue;
    const [auxiliaries,matchingMorphology]=rules[word.term];
    const tag=byStart.get(word.start);
    if(!tag||tag.ids.length!==1)continue;
    const plausible=[];
    for(let j=i+1;j<=i+3&&reader[j];j++){
      const head=reader[j];
      if(head.blocked||!tag.words.some(w=>w.start===head.start)||!/^\s+$/.test(text.slice(reader[j-1].end,head.start)))break;
      if(/^(?:surely|certainly|not|also|indeed|ever)$/.test(head.term))continue;
      if(!lexical(head.term))break;
      const pos=single(old.get(j)),record=records[pos],native=syntax.trusted[pos];
      if(!native?.exact||record.strongsNumber!==tag.ids[0]||native.owners.length!==1||
        !matchingMorphology.test(native.owners[0][0])||
        [...old].some(([k,owners])=>owners.includes(pos)&&auxiliaries.includes(plain(reader[k].term))))break;
      const clause=syntax.byPosition[pos].find(node=>node.type==='cl'&&node.positions.length<=18&&
        node.parts.some(([role,refs])=>role==='v'&&equal(refs,[pos])));
      if(!clause)break;
      const gloss=native.owners[0][1],rendering=normGloss(gloss);
      if(!auxiliaries.some(term=>rendering.indexOf(term)>=0&&rendering.indexOf(term)<rendering.length-1))break;
      const exactHead=canonical(head.term,record);
      const sameHead=rendering.some(term=>canonical(term,record)===exactHead||safeInflection(term,exactHead,record));
      const proof=donors.filter(donor=>donor.id!=='step').flatMap(donor=>{
        const indices=(donor.single.get(pos)||[]).filter(k=>canonical(donor.terms[k],record)===exactHead||
          safeInflection(canonical(donor.terms[k],record),exactHead,record));
        if(indices.length!==1)return [];
        const [d]=indices;
        const options=(donor.single.get(pos)||[]).filter(k=>k<d&&d-k<=4&&auxiliaries.includes(plain(donor.terms[k])));
        if(options.length!==1)return [];
        return [{source:donor.id,indices:[options[0],d],terms:[donor.terms[options[0]],donor.terms[d]],
          anchor:[j,d,pos],kind:'positioned English auxiliary sharing the finite verb'}];
      });
      if(!sameHead&&!proof.some(piece=>isManual(piece.source)))break;
      proof.push({source:'crosswire',indices:[i,j],terms:[word.term,head.term],localOwners:[[j,pos]],kind:'exact English auxiliary extent'},
        {source:'macula',indices:[pos],terms:[gloss],kind:'same English auxiliary and exact finite verb morphology',rule:clause.rule});
      plausible.push({spans:[span(word)],positions:[pos],sources:proof.map(piece=>piece.source),method:'syntax-tense-auxiliary',proof});
      break;
    }
    if(plausible.length===1)out.push(plausible[0]);
  }
  return out;
}

function glossedIndefiniteNotes(reader,records,tags,old,syntax,text){
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const notes=[];
  for(let i=0;i+1<reader.length;i++){
    const word=reader[i],noun=reader[i+1];
    if(word.blocked||noun.blocked||old.has(i)||!['a','an'].includes(word.term)||!/^\s+$/.test(text.slice(word.end,noun.start)))continue;
    const pos=single(old.get(i+1)),record=records[pos],native=syntax.trusted[pos];
    if(!native?.exact||native.owners.length!==1||!/^Nc.[s]a$/.test(native.owners[0][0])||
      !stem(record).every(code=>/^Nc.[s]a$|^C$|^R$/.test(code)))continue;
    const tag=byStart.get(word.start);
    if(tag&&(!equal(tag.ids,[record.strongsNumber])||!tag.words.some(w=>w.start===noun.start)))continue;
    const gloss=native.owners[0][1],terms=normGloss(gloss);
    if(!['a','an'].includes(terms[0])||
      canonical(terms.slice(1).join(' '),record)!==canonical(noun.term,record))continue;
    const node=syntax.byPosition[pos].find(node=>node.type==='np'||node.type==='cl'&&node.parts.some(([,refs])=>equal(refs,[pos])));
    if(!node)continue;
    const english=text.slice(word.start,noun.end);
    notes.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'English article',
      explanation:'“'+english+'” uses an indefinite article in English. The original has the singular noun without a separate word for the article.',
      morphology:noteMorphology([pos],records),evidence:[
        {source:'crosswire',indices:[i,i+1],terms:[word.term,noun.term],localOwners:[[i+1,pos]],kind:'verified English noun after the article'},
        {source:'macula',indices:[pos],terms:[gloss],kind:'exactly scoped singular noun without native article',rule:node.rule}]});
  }
  return notes;
}

function syntaxCandidates(reader,records,tags,donorRows,alignment,text,input,protectedRows=[],{constituents=false,finite=false,retokenized=false}={}){
  const syntax=verifiedSyntax(input,records,retokenized);
  if(!syntax)return null;
  const occupied=verifiedAnchors(reader,alignment?.groups||[]);
  const old=verifiedAnchors(reader,(alignment?.groups||[]).filter(group=>!group.completePhrase));
  const completePhrasePositions=new Set([...occupied.values()].flat().filter(position=>![...old.values()].some(owners=>owners.includes(position))));
  const completePhraseOffsets=new Set([...occupied.keys()].filter(index=>!old.has(index)).map(index=>reader[index].start));
  const donors=donorRows.map(prepareDonor);
  for(const donor of donors)donor.pairs=donorPairs(donor,reader,old);
  const protectedPositions=new Set(protectedRows.flatMap(p=>p.positions));
  const protectedOffsets=new Set(protectedRows.flatMap(p=>p.spans.map(([start])=>start)));
  const oldNotes=new Set(alignment?.reviewNotes?.map(note=>note[0]));
  const lexical=positionedLexical(reader,records,tags,donors,old,syntax,text);
  const compounds=completePhrases(reader,records,tags,donors,old,syntax,text);
  const particles=structuralParticles(reader,records,tags,donors,old,syntax);
  const attachments=[...syntacticAttachments(reader,records,tags,donors,old,syntax,text,constituents),
    ...reorderedConjunctions(reader,records,tags,donors,old,syntax,text),...widerConstructs(reader,records,tags,donors,old,syntax,text,constituents),
    ...(finite?tenseAttachments(reader,records,tags,donors,old,syntax,text):[])];
  const reserved=new Set([...lexical,...compounds,...attachments,...particles].flatMap(row=>row.spans.map(([start])=>start)));
  const subspans=positionedSubspans(reader,records,tags,donors,old,syntax,text,reserved);
  for(const row of subspans)for(const [start] of row.spans)reserved.add(start);
  const additional=constituents?[...independentConstituents(reader,records,tags,donors,old,syntax,text,reserved),
    ...wholeNominalPhrases(reader,records,tags,donors,old,syntax,text,reserved)]:[];
  for(const row of additional)for(const [start] of row.spans)reserved.add(start);
  const glossed=constituents?directlyGlossedScopes(reader,records,tags,old,syntax,text,reserved):[];
  const proposed=[...lexical,...compounds,...attachments,...particles,...subspans,...additional,...glossed].filter(row=>
    !row.positions.some(p=>protectedPositions.has(p)||completePhrasePositions.has(p))&&
    !row.spans.some(([start])=>protectedOffsets.has(start)||completePhraseOffsets.has(start)||oldNotes.has(start)));
  const counts=new Map(),byPosition=new Map(),unique=new Map();
  for(const row of proposed)unique.set(JSON.stringify([row.spans,row.positions]),row);
  for(const row of unique.values()){
    for(const [start] of row.spans)counts.set(start,1+(counts.get(start)||0));
    for(const position of row.positions)byPosition.set(position,1+(byPosition.get(position)||0));
  }
  const candidates=[...unique.values()].filter(row=>row.spans.every(([start])=>counts.get(start)===1)&&
    row.positions.every(p=>byPosition.get(p)===1||[...old.values()].some(values=>values.includes(p))));
  const literal=new Set(candidates.flatMap(row=>row.spans.map(([start])=>start)));
  const notes=[...titleNotes(reader,records,old,tags,donors,syntax,text),...clauseNotes(reader,records,tags,donors,old,syntax,text),
    ...impersonalNotes(reader,records,tags,donors,old,syntax,text),...volitiveNotes(reader,records,tags,donors,old,syntax,text),
    ...interjectionNotes(reader,records,tags,donors,old,syntax,text),
    ...(constituents?presentationalNotes(reader,records,tags,donors,old,syntax,text):[]),
    ...(finite?glossedIndefiniteNotes(reader,records,tags,old,syntax,text):[])]
    .filter(note=>!literal.has(note.start)&&!protectedOffsets.has(note.start)&&!completePhraseOffsets.has(note.start)&&!oldNotes.has(note.start)&&
      note.morphology.every(([p])=>!protectedPositions.has(p)));
  return {candidates,notes,withheld:unique.size-candidates.length};
}

module.exports={syntaxCandidates,verifiedSyntax};
