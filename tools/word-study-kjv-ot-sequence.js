'use strict';

const {anchor,groundedBoundaries,lexicalBounds}=require('./audit-kjv-ot-phrase-correspondence');
const {asvTargets}=require('./audit-kjv-asv-ot-pilot');
const {canonical}=require('./word-study-kjv-morphology');
const {sameHistoricalSense}=require('./word-study-kjv-ot-glosses');
const {tokens}=require('./audit-word-study-corpus');

const same=(a,b)=>a.length===b.length&&a.every((value,i)=>value===b[i]);
const unique=values=>[...new Set(values)];
const sorted=values=>values.slice().sort((a,b)=>a-b);
const englishFamilies={step:'step',berean:'berean',clear:'berean',ult:'ult',asv:'asv'};
const historical={unto:'to',hath:'has',hast:'have',shalt:'shall',wilt:'will',saith:'says',thou:'you',thee:'you',
  ye:'you',thy:'your',thine:'your',shew:'show',doth:'does',didst:'did',spake:'spoke'};
const plain=term=>term&&anchor(historical[term]||term);
const content=term=>term&&lexicalBounds([term])[0]===0&&lexicalBounds([term])[1]===1;
const agreement=(a,b)=>Boolean(a&&b&&plain(a)===plain(b));

function asvSequence(rows,positions,targetExtent){
  const terms=[],groups=[];
  const ids=Map.groupBy(rows.map((row,i)=>({row,position:positions[i]})),entry=>entry.row['x-align']);
  for(const [id,parts] of ids){
    if(!id||parts.some(({row})=>row['x-status']))continue;
    const heads=parts.filter(({row})=>row['x-head']==='true');
    if(heads.length!==1)continue;
    const source=heads[0].row;
    const targets=asvTargets(source);
    if(!targets.length||source['x-target-italic-ids'])continue;
    if(targets.some(([i])=>i<0||i>=180||terms[i]!==undefined))return null;
    for(const [i,word] of targets)terms[i]=word;
    groups.push({indices:sorted(targets.map(([i])=>i)),positions:sorted(unique(parts.map(({position})=>position)))});
  }
  return {id:'asv',terms,groups,targetExtent};
}

function positionedSequence(id,source){
  if(!source?.groups?.length)return null;
  const words=tokens(source.text);
  const byStart=new Map(words.map((word,i)=>[word.start,i]));
  const byEnd=new Map(words.map((word,i)=>[word.end,i]));
  const terms=words.map(word=>word.term);
  const groups=[];
  for(const [spans,positions] of source.groups){
    if(!positions.length||new Set(positions).size!==positions.length)continue;
    const indices=[];
    let complete=true;
    for(const [start,end] of spans){
      const first=byStart.get(start),last=byEnd.get(end);
      if(first===undefined||last===undefined||last<first){complete=false;break;}
      for(let i=first;i<=last;i++)indices.push(i);
    }
    if(!complete||!indices.length||
      new Set(indices).size!==indices.length)continue;
    groups.push({indices:sorted(indices),positions:sorted(positions)});
  }
  return {id,terms,groups};
}

function includeAdjacentHostUnits(groups){
  const adjacent=[];
  for(const rows of Map.groupBy(groups.filter(g=>g.positions.length===1),g=>g.positions[0]).values()){
    const order=rows.toSorted((a,b)=>a.indices[0]-b.indices[0]);
    for(let first=0;first<order.length;first++){
      const indices=order[first].indices.slice();
      for(let next=first+1;next<order.length&&indices.length<8;next++){
        if(indices.at(-1)+1!==order[next].indices[0])break;
        indices.push(...order[next].indices);
        if(indices.length<=8)adjacent.push({indices:indices.slice(),positions:order[first].positions});
      }
    }
  }
  return [...groups,...adjacent];
}

function englishOwners(groups){
  const owners=new Map();
  for(const {indices,positions} of groups)
    for(const i of indices)owners.set(i,unique([...(owners.get(i)||[]),...positions]));
  return owners;
}

function verifiedAnchors(reader,accepted){
  return englishOwners(accepted.map(group=>({positions:group.original,indices:reader.flatMap((word,i)=>
    group.english.some(span=>span.start<=word.start&&word.end<=span.end)?[i]:[])})));
}

function anchorBrackets(group,shift,run,donor,accepted){
  const first=group.indices[0],last=group.indices.at(-1);
  const equivalents=i=>{
    const a=accepted.get(i+shift),b=donor.owners.get(i);
    return a?.length===1&&b?.length===1&&a[0]===b[0]&&
      !group.positions.includes(a[0])&&content(donor.terms[i]);
  };
  const left=[],right=[];
  for(let i=run.left;i<first;i++)if(equivalents(i))left.push(donor.owners.get(i)[0]);
  for(let i=last+1;i<=run.right;i++)if(equivalents(i))right.push(donor.owners.get(i)[0]);
  return left.some(a=>right.some(b=>a!==b));
}

function nearbyBrackets(group,shift,donor,reader,accepted){
  const first=group.indices[0],last=group.indices.at(-1);
  const nearest=(edge,direction,end,length,get)=> {
    const found=[];
    for(let i=edge+direction;i!==end&&Math.abs(i-edge)<=length;i+=direction){
      const entry=get(i);
      if(entry&&content(entry.word)&&entry.owners?.length===1&&!group.positions.includes(entry.owners[0]))found.push(entry);
    }
    return found;
  };
  const matches=(sourceStart,targetStart,direction)=>{
    const source=nearest(sourceStart,direction,direction<0?-1:donor.terms.length,6,i=>({word:donor.terms[i],owners:donor.owners.get(i)}));
    const target=nearest(targetStart,direction,direction<0?-1:reader.length,6,i=>
      reader[i].blocked?null:{word:reader[i].term,owners:accepted.get(i)});
    const pairs=source.flatMap(a=>target.filter(b=>agreement(a.word,b.word)&&a.owners[0]===b.owners[0]).map(b=>b.owners[0]));
    return pairs.length===1?pairs[0]:null;
  };
  const left=matches(first,first+shift,-1),right=matches(last,last+shift,1);
  return left!==null&&right!==null&&left!==right;
}

function projectionChoices(group,donor,reader,byEnglish,accepted){
  const first=group.indices[0],last=group.indices.at(-1);
  const choices=[];
  for(const into of byEnglish.get(plain(donor.terms[first]))||[]){
    const shift=into-first;
    const match=i=>!reader[i+shift]?.blocked&&agreement(donor.terms[i],reader[i+shift]?.term);
    let left=first,right=last;
    if(!group.indices.every(match)||last-first>11)continue;
    if(!Array.from({length:last-first+1},(_,i)=>first+i).every(match))continue;
    while(left>0&&match(left-1))left--;
    while(right+1<donor.terms.length&&match(right+1))right++;
    const width=right-left+1;
    const bracketed=anchorBrackets(group,shift,{left,right},donor,accepted);
    const near=bracketed||nearbyBrackets(group,shift,donor,reader,accepted);
    choices.push({indices:group.indices.map(i=>i+shift),width,bracketed,near});
  }
  const bracketed=choices.filter(row=>row.bracketed);
  if(bracketed.length===1)return bracketed;
  const nearby=choices.filter(row=>row.near);
  return nearby.length===1?nearby:choices.length===1?choices:[];
}

const literalParticles={
  H413:[/^R$/,/^(?:to|unto)$/],H4480:[/^R$/,/^from$/],
  H5973:[/^R$/,/^with$/],H5921:[/^R$/,/^(?:on|upon)$/],
  H8478:[/^R$/,/^under$/],H3808:[/^Tn$/,/^not$/],H408:[/^Tn$/,/^not$/],
  H834:[/^(?:Tr|Pr)$/,/^(?:that|which|who)$/]
};

function exactParticle(indices,positions,reader,tags,records){
  if(indices.length!==1||positions.length!==1)return false;
  const word=reader[indices[0]],record=records[positions[0]];
  const rule=literalParticles[record.strongsNumber];
  const tag=tags.get(word.start);
  return Boolean(rule&&tag?.words.length===1&&same(tag.ids,[record.strongsNumber])&&
    rule[1].test(word.term)&&rule[0].test(record.morphology.slice(1).replace(/^C\//,'')));
}

function tagAgreement(indices,owners,reader,tags,records){
  const seen=new Set();
  for(const i of indices){
    if(!content(reader[i].term))continue;
    const row=tags.get(reader[i].start);
    if(!row||row.ids.some(id=>!owners.some(index=>records[index].strongsNumber===id)))return null;
    for(const id of row.ids)seen.add(id);
  }
  if(!seen.size)return null;
  if(owners.length===1)return seen.has(records[owners[0]].strongsNumber)?true:null;
  const ids=owners.map(i=>records[i].strongsNumber);
  return unique(ids).length===ids.length&&ids.every(id=>seen.has(id))?true:null;
}

function spansFor(indices,reader){
  return indices.map(i=>[reader[i].start,reader[i].end]);
}

function supportedGrammar(term,record,side){
  const [first,last]=side==='before'?[1,2]:[0,1];
  const words=side==='before'?[plain(term),'scope']:['scope',plain(term)];
  if(term==='of'&&side==='after')return /(?:^H|^A|\/)N[^/]*c(?:\/|$)/.test(record.morphology);
  return groundedBoundaries(words,first,last,record);
}

function smallScopes(indices,group,reader,accepted,records){
  const missing=indices.filter(i=>!accepted.has(i));
  if(!missing.length)return [{indices,control:true}];
  const old=indices.filter(i=>accepted.has(i));
  if(old.some(i=>!same(sorted(accepted.get(i)),group.positions)))return [];
  if(!old.length)return [{indices,control:false}];
  if(group.positions.length!==1||!old.some(i=>content(reader[i].term)))return [];
  const first=old.find(i=>content(reader[i].term)),last=old.findLast(i=>content(reader[i].term));
  const addons=missing.filter(i=>!content(reader[i].term)&&(i<first||i>last)&&
    supportedGrammar(reader[i].term,records[group.positions[0]],i<first?'before':'after'));
  return addons.map(i=>({indices:[i],attachment:true,control:false}));
}

function compatibleWhole(indices,group,reader,records){
  if(group.positions.length===1){
    const scope=indices.map(i=>plain(reader[i].term));
    const [first,last]=lexicalBounds(scope);
    if(first===last)return false;
    return scope.every((term,i)=>i>=first&&i<last||
      supportedGrammar(reader[indices[i]].term,records[group.positions[0]],i<first?'before':'after'));
  }
  // The common English scope for an indivisible multi-host group must be
  // preserved by both independent aligners. Token-sized grammatical claims
  // cannot be extrapolated from a partial group.
  return indices.length>=2&&indices.some(i=>content(reader[i].term));
}

const possessives=/^(?:my|thy|thine|his|her|our|your|their)$/;
const attachedPrepositions={to:'ל',unto:'ל',in:'ב',from:'מ'};

function explicitMorphology(reader,records,tags,old,nativeSources,text){
  const out=[];
  const termAt=i=>reader[i]?.blocked?null:reader[i]?.term;
  const uniqueOwner=i=>old.get(i)?.length===1?old.get(i)[0]:null;
  const adjacent=(i,j)=>i>=0&&j<reader.length&&/^\s+$/.test(text.slice(reader[i].end,reader[j].start));
  const englishAlready=(position,word)=>reader.some((row,i)=>row.term===word&&old.get(i)?.includes(position));
  const hasNoun=record=>/(?:^[HA]|\/)(?:N[pcg]|A[ag])/.test(record.morphology);
  const hasArticle=record=>/(?:^[HA]|\/)(?:Td|Rd)(?:\/|$)/.test(record.morphology);
  const morphologyProven=position=>nativeSources[position]?.length>=1;
  for(const [i,w] of reader.entries()){
    if(w.blocked||old.has(i))continue;
    const word=w.term;
    if(!/^(?:the|my|thy|thine|his|her|our|your|their|of|to|unto|in|from)$/.test(word))continue;
    let next=i+1;
    if(Object.hasOwn(attachedPrepositions,word)&&termAt(next)==='the')next++;
    if(word==='of'?!adjacent(i-1,i)||!adjacent(i,i+1)||termAt(i+1)==='the'&&!adjacent(i+1,i+2):
      !adjacent(i,i+1)||next===i+2&&!adjacent(i+1,i+2))continue;
    const position=uniqueOwner(word==='of'?i-1:next);
    if(position===null||!morphologyProven(position)||englishAlready(position,word))continue;
    const native=records[position];
    if(native?.status!=='authoritative'||!content(termAt(word==='of'?i-1:next)))continue;
    if(tags.get(w.start)?.ids.some(id=>id!==native.strongsNumber))continue;
    if(word==='of'){
      const complement=uniqueOwner(termAt(i+1)==='the'?i+2:i+1);
      const dependent=records[complement];
      if(complement!==position+1||!dependent||!hasNoun(dependent)||
        !/(?:^[HA]|\/)N[^/]*c(?:\/|$)/.test(native.morphology)||/\/Sp/.test(native.morphology)||
        /^(?:H|A)(?:C|R|Rd)\//.test(dependent.morphology)||
        !content(termAt(termAt(i+1)==='the'?i+2:i+1))||!morphologyProven(complement))continue;
    }else if(word==='the'){
      if(!hasNoun(native)||!hasArticle(native))continue;
    }else if(possessives.test(word)){
      if(!hasNoun(native)||!groundedBoundaries([plain(word),'scope'],1,2,native))continue;
    }else{
      if(next===i+2&&!hasArticle(native))continue;
      const stem=native.morphology.slice(1).split('/');
      const surfaces=native.surface.normalize('NFD').replace(/\p{Mark}/gu,'').split('/');
      if(!stem.some((part,j)=>/^Rd?$/.test(part)&&surfaces[j]===attachedPrepositions[word]))continue;
    }
    const sources=nativeSources[position];
    out.push({spans:[[w.start,w.end]],positions:[position],sources,
      method:word==='of'?'sequence-construct':'sequence-bound-morpheme'});
  }
  return out;
}

function sequenceCandidates(reader,records,tags,donors,alignment,nativeSources={},text='',directAgreement=false){
  const old=verifiedAnchors(reader,alignment?.groups||[]);
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const byEnglish=Map.groupBy(reader.map((_,i)=>i).filter(i=>!reader[i].blocked),i=>plain(reader[i].term));
  const evidence=new Map();
  for(const donor of donors.filter(Boolean)){
    donor.owners=englishOwners(donor.groups);
    for(const group of includeAdjacentHostUnits(donor.groups)){
      if(!group.positions.length||group.positions.some(i=>records[i]?.status!=='authoritative'||records[i].tokenIndex!==i)||
        group.indices.some(i=>!same(sorted(donor.owners.get(i)),group.positions)))continue;
      for(const edge of projectionChoices(group,donor,reader,byEnglish,old)){
        const particle=exactParticle(edge.indices,group.positions,reader,byTag,records);
        const confirm=tagAgreement(edge.indices,group.positions,reader,byTag,records);
        const direct=!particle&&!confirm&&directAgreement&&edge.near&&
          edge.indices.some(i=>content(reader[i].term)&&!byTag.has(reader[i].start))&&
          edge.indices.every(i=>(byTag.get(reader[i].start)?.ids||[]).every(id=>
            group.positions.some(position=>records[position].strongsNumber===id)));
        if(directAgreement?!direct:!particle&&!confirm)continue;
        if(!compatibleWhole(edge.indices,group,reader,records)&&group.positions.length!==1)continue;
        const kind=direct?'direct':particle?'particle':group.positions.length===1?'sequence':'compound';
        const [start,end]=lexicalBounds(edge.indices.map(i=>plain(reader[i].term)));
        const exactIndices=group.positions.length>1?edge.indices.slice(start,end):edge.indices;
        if(!exactIndices.length)continue;
        const forms=smallScopes(exactIndices,group,reader,old,records);
        if(!particle&&!compatibleWhole(edge.indices,group,reader,records)&&!forms.some(row=>row.attachment))continue;
        for(const row of forms){
          if(direct&&row.attachment)continue;
          const key=JSON.stringify([row.indices,group.positions]);
          const data=evidence.get(key)||{...row,positions:group.positions,kind,sources:new Map()};
          const prior=data.sources.get(donor.id);
          data.sources.set(donor.id,{width:Math.max(edge.width,prior?.width||0),
            bracketed:edge.bracketed||Boolean(prior?.bracketed),near:edge.near||Boolean(prior?.near)});
          evidence.set(key,data);
        }
      }
    }
  }

  const readerStarts=new Map(reader.map((word,i)=>[word.start,i]));
  for(const tag of directAgreement?[]:tags){
    if(tag.ids.length!==1)continue;
    const matches=records.filter(row=>row.status==='authoritative'&&row.strongsNumber===tag.ids[0]);
    if(matches.length!==1)continue;
    const record=matches[0],position=record.tokenIndex;
    const [a,b]=lexicalBounds(tag.words.map(w=>plain(w.term)));
    if(a===b||b-a>5)continue;
    const selected=tag.words.slice(a,b);
    if(selected.some(word=>reader[readerStarts.get(word.start)]?.blocked))continue;
    const indices=selected.map(word=>readerStarts.get(word.start));
    const phrase=canonical(selected.map(word=>word.term).join(' '),record);
    if(!phrase||!/[a-z]{3,}/.test(phrase))continue;
    const sources=new Map(), equivalent=new Map();
    for(const donor of donors.filter(Boolean)){
      for(const group of donor.groups){
        if(!same(group.positions,[position])||group.indices.some(i=>!same(sorted(donor.owners.get(i)),[position])))continue;
        const terms=group.indices.map(i=>donor.terms[i]);
        const [c,d]=lexicalBounds(terms.map(plain));
        if(c===d)continue;
        const rendered=canonical(terms.slice(c,d).join(' '),record);
        if(rendered===phrase)sources.set(donor.id,{width:0,bracketed:false});
        else if(sameHistoricalSense(phrase,rendered,record,text))equivalent.set(donor.id,{width:0,bracketed:false});
      }
    }
    const isHuman=name=>name==='clear'||name==='ult'||name==='berean';
    const exact=[...sources.keys()].some(isHuman);
    if(!exact){
      const names=[...new Set([...sources.keys(),...equivalent.keys()])];
      if(!names.some(isHuman)||unique(names.map(name=>englishFamilies[name])).length<2)continue;
      for(const [name,proof] of equivalent)sources.set(name,proof);
    }
    const original={positions:[position],indices};
    for(const row of smallScopes(indices,original,reader,old,records)){
      const key=JSON.stringify([row.indices,original.positions]);
      const existing=evidence.get(key);
      if(existing){
        for(const [name,proof] of sources)if(!existing.sources.has(name))existing.sources.set(name,proof);
        existing.exactTagged=true;
        existing.historical||=!exact;
      }else evidence.set(key,{...row,positions:[position],kind:'sequence',sources,exactTagged:true,historical:!exact});
    }
  }

  const comparisons={accepted:0,conflicting:0};
  const conflicts=[],proposals=[];
  const oldPositions=new Set([...old.values()].flat());
  for(const row of evidence.values()){
    const names=[...row.sources.keys()];
    const distinct=unique(names.map(name=>englishFamilies[name]));
    const repeated=row.positions.some(index=>records.filter(record=>record.strongsNumber===records[index].strongsNumber).length>1);
    const anchored=[...row.sources.values()].some(edge=>edge.bracketed);
    const corroborated=distinct.length>=2;
    // ASV is computed. Exact lexical tags can confirm an ASV window only
    // with an additional independently verified position at both sides.
    const closed=anchored&&[...row.sources.values()].some(edge=>edge.bracketed&&edge.width>=4);
    const exactHuman=names.some(name=>name==='clear'||name==='ult'||name==='berean')&&
      [...row.sources.entries()].some(([name,edge])=>name!=='asv'&&name!=='step'&&edge.width>=3);
    if(row.kind==='compound'&&!corroborated)continue;
    if(row.kind==='particle'&&!corroborated&&!exactHuman)continue;
    const independentlyBracketed=unique([...row.sources.entries()].filter(([,edge])=>edge.near)
      .map(([name])=>englishFamilies[name])).length>=2;
    if(row.kind==='direct'&&(!independentlyBracketed||!names.some(name=>['clear','berean','ult'].includes(name))))continue;
    if(repeated&&!(independentlyBracketed||closed&&(corroborated||exactHuman)))continue;
    if(row.attachment&&!corroborated&&!closed&&!exactHuman)continue;
    if(!corroborated&&!closed&&!exactHuman&&!row.exactTagged)continue;
    const spans=spansFor(row.indices,reader);
    const result={spans, positions:row.positions, sources:names,
      method:row.kind==='direct'?'sequence-untagged':row.attachment?'sequence-affix':row.kind==='compound'?'sequence-compound':row.kind==='particle'?'sequence-particle':repeated?'sequence-repeated':row.historical?'sequence-historical':row.exactTagged?'sequence-tagged':'sequence-scope'};
    if(row.control){
      if(row.indices.every(i=>same(sorted(old.get(i)),row.positions)))comparisons.accepted++;
      else{comparisons.conflicting++;conflicts.push(result);}
      continue;
    }
    if(!row.attachment&&row.positions.some(i=>oldPositions.has(i)))continue;
    proposals.push(result);
  }
  for(const extra of directAgreement?[]:explicitMorphology(reader,records,byTag,old,nativeSources,text)){
    if(!proposals.some(row=>same(row.positions,extra.positions)&&same(row.spans.map(s=>s[0]),extra.spans.map(s=>s[0]))))proposals.push(extra);
  }
  const isAttachment=row=>['sequence-affix','sequence-construct','sequence-bound-morpheme'].includes(row.method);
  const maximal=proposals.filter(row=>!proposals.some(other=>other!==row&&
    same(row.positions,other.positions)&&other.spans.length>row.spans.length&&
    row.spans.every(([start])=>other.spans.some(([a])=>a===start))));
  const candidates=maximal.filter(row=>!conflicts.some(other=>row.positions.some(i=>other.positions.includes(i))||
    row.spans.some(([start])=>other.spans.some(([a])=>a===start)))&&maximal.every(other=>row===other||
    (!row.spans.some(([start])=>other.spans.some(([a])=>a===start))&&
      (isAttachment(row)&&isAttachment(other)||!row.positions.some(i=>other.positions.includes(i))))));
  return {candidates,comparisons,conflicts};
}

module.exports={asvSequence,positionedSequence,sequenceCandidates,verifiedAnchors};
