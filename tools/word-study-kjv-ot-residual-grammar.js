'use strict';

const {verifiedAnchors}=require('./word-study-kjv-ot-sequence');
const {prepareDonor,compatibleAffix,plain}=require('./word-study-kjv-ot-clauses');
const {lexicalBounds}=require('./audit-kjv-ot-phrase-correspondence');

const conjunctions=new Set(['and','but','or','nor','for','because','if','that','when']);
const prepositions=new Set(['of','to','unto','in','on','upon','into','from','with','by','at','as','for','under','over','after','before']);
const articles=new Set(['the','a','an']);
const relatives=new Set(['that','which','who','whom']);
const negatives=new Set(['not','no','neither','never']);
const morphology=record=>record.morphology.slice(1).split('/');
const normalize=word=>word&&plain(word);
const span=word=>[word.start,word.end];
const family=id=>id==='clear'?'berean':id;
const human=new Set(['clear','berean','ult']);
const lexical=word=>word&&!word.blocked&&lexicalBounds([word.term])[0]===0;
const glossHas=(gloss,term)=>gloss.replace(/\[[^\]]*]/g,'').toLowerCase().split(/[ .]+/).map(normalize).includes(normalize(term));
const touch=(a,b)=>a[0]<b[1]&&b[0]<a[1];

function completeWindows(donor,reader,owners){
  const anchors=[];
  for(const [i,positions] of owners){
    if(positions.length!==1||!lexical(reader[i]))continue;
    const p=positions[0];
    const matched=(donor.single.get(p)||[]).filter(j=>normalize(donor.terms[j])===normalize(reader[i].term));
    if(matched.length===1)anchors.push([i,matched[0],p]);
  }
  anchors.sort(([i],[j])=>i-j);
  const results=[];
  for(const [index,left] of anchors.entries())for(let k=index+1;k<anchors.length;k++){
    const right=anchors[k], width=right[0]-left[0];
    if(width>12)break;
    if(width<2||width!==right[1]-left[1]||left[2]===right[2])continue;
    const inside=reader.slice(left[0],right[0]+1);
    if(inside.some((word,i)=>word.blocked||normalize(word.term)!==normalize(donor.terms[left[1]+i])||
      owners.get(left[0]+i)?.some(p=>!donor.owners.get(left[1]+i)?.includes(p))))continue;
    results.push({left,right});
  }
  return results;
}

function agreement(term,record,native,relations){
  const explicit=regex=>native.parts.some(([, ,code,gloss])=>regex.test(code)&&glossHas(gloss,term));
  if(articles.has(term))return term==='the'&&explicit(/^(?:Td|Rd)$/)?'article':null;
  if(negatives.has(term)&&explicit(/^Tn$/))return 'negation';
  if(relatives.has(term)&&explicit(/^(?:Tr|Pr)$/))return 'relative';
  if(conjunctions.has(term)&&explicit(/^(?:C|Tr|Ta)$/))return 'connector';
  if(prepositions.has(term)&&explicit(/^Rd?$/))return 'preposition';
  for(const [direction,relation] of relations){
    if(relation==='possession'&&explicit(/^Sp/))return 'possessive';
    if(relation==='object'&&explicit(/^Sp/))return 'pronominal object';
    if(direction==='before'&&relation==='subject'&&explicit(/^V.[piqw][123]/))return 'finite subject';
  }
  return null;
}

function independentFrame(index,position,structure,reader,owners,records,text){
  const nativeHost=structure.byPosition[position]?.filter(node=>node.positions.length>=2&&node.positions.length<=16);
  if(!nativeHost?.length)return null;
  const relations=[];
  const adjacent=[];
  for(const j of [index-3,index-2,index-1,index+1,index+2,index+3]){
    const w=reader[j], p=owners.get(j)?.[0];
    if(!lexical(w)||owners.get(j)?.length!==1||!structure.trusted[p]?.exact)continue;
    const gap=text.slice(Math.min(reader[index].end,w.end),Math.max(reader[index].start,w.start));
    if(/[.;:?!]/.test(gap))continue;
    const direction=index<j?'before':'after';
    if(p===position){
      const relation=compatibleAffix(reader[index].term,direction,records[p]);
      if(relation)relations.push([direction,relation]);
      adjacent.push([j,p]);
    }
  }
  return {nativeHost,adjacent,relations};
}

function boundedGrammar(reader,records,donorRows,alignment,structure,text,protectedRows){
  if(!structure||!reader.length)return {candidates:[],notes:[]};
  const allOwners=verifiedAnchors(reader,alignment?.groups||[]);
  const owners=verifiedAnchors(reader,(alignment?.groups||[]).filter(group=>!group.completePhrase));
  const occupied=new Set([...allOwners.values()].flat());
  const individuallyOwned=new Set([...owners.values()].flat());
  const knownNotes=new Set((alignment?.reviewNotes||[]).map(([start])=>start));
  const excluded=protectedRows.flatMap(row=>row.spans),excludedNative=new Set(protectedRows.flatMap(row=>row.positions));
  const possibilities=new Map(), notes=new Map();
  for(const row of donorRows){
    if(row.id==='step')continue;
    const donor=prepareDonor(row);
    for(const {left,right} of completeWindows(donor,reader,owners)){
      for(let i=left[0]+1;i<right[0];i++){
        const word=reader[i], term=word.term;
        if(allOwners.has(i)||knownNotes.has(word.start)||excluded.some(item=>touch(item,span(word))))continue;
        const d=left[1]+i-left[0];
        const [position]=donor.owners.get(d)||[];
        if(donor.owners.get(d)?.length!==1||excludedNative.has(position)||occupied.has(position)&&!individuallyOwned.has(position))continue;
        const native=structure.trusted[position], record=records[position];
        if(!native?.exact)continue;
        const frame=independentFrame(i,position,structure,reader,owners,records,text);
        if(!frame)continue;
        const node=frame.nativeHost.find(node=>node.positions.includes(left[2])&&node.positions.includes(right[2]));
        if(!node)continue;
        const proof={source:donor.id,indices:[left[1],d,right[1]],terms:[left[1],d,right[1]].map(j=>donor.terms[j]),
          anchors:[left,right],kind:'exact complete English extent between verified independent owners'};
        const printed=agreement(term,record,native,frame.relations);
        if(printed&&(frame.adjacent.length||!occupied.has(position))){
          const key=[i,position].join(':');
          const options=possibilities.get(key)??{i,position,printed,rule:node.rule,proof:new Map()};
          options.proof.set(donor.id,proof);
          possibilities.set(key,options);
        }
        if(!human.has(donor.id)||!frame.adjacent.length)continue;
        const rightHost=frame.adjacent.find(([j])=>j>i)?.[0];
        if(rightHost===undefined)continue;
        const intervening=reader.slice(i+1,rightHost);
        const exactNominal=morphology(record).some(code=>/^Nc.[sd]a$/.test(code))&&
          !morphology(record).some(code=>/^(?:Td|Rd|Sp)/.test(code));
        const lexicalModifiers=intervening.every((w,j)=>{
          const p=owners.get(i+j+1)?.[0];
          return !w.blocked&&owners.get(i+j+1)?.length===1&&structure.trusted[p]?.exact&&
            morphology(records[p]).some(code=>/^A/.test(code))&&node.positions.includes(p);
        });
        const infinitive=term==='to'&&rightHost===i+1&&morphology(record).some(code=>/^V.c$/.test(code))&&
          !morphology(record).some(code=>/^R/.test(code));
        if(!(term==='a'||term==='an')&&!infinitive||(!infinitive&&(!exactNominal||!lexicalModifiers)))continue;
        if(printed||frame.nativeHost.some(c=>c.positions.some(p=>p!==position&&c.parts.some(([,positions])=>positions.includes(position)&&positions.includes(p))&&
          morphology(records[p]).some(code=>term==='to'?/^R/.test(code):/^(?:Td|Rd)$/.test(code)))))continue;
        const key=[i,position].join(':');
        const options=notes.get(key)??{i,position,infinitive,rule:node.rule,rightHost,proof:new Map()};
        options.proof.set(donor.id,proof);
        notes.set(key,options);
      }
    }
  }
  const proofOf=(row,kind)=>[...row.proof.values(),{source:'macula',indices:[row.position],terms:[records[row.position].surface],
    kind,rule:row.rule}];
  const literal=[...possibilities.values()].filter(row=>[...row.proof.keys()].some(id=>human.has(id))&&
    (occupied.has(row.position)||new Set([...row.proof.keys()].map(family)).size>=2));
  const candidates=literal.filter(row=>literal.filter(other=>other.i===row.i).length===1).map(row=>{
    const proof=proofOf(row,row.printed);
    return {spans:[span(reader[row.i])],positions:[row.position],sources:proof.map(p=>p.source),proof,
      method:occupied.has(row.position)?'residual-shared-construction':'residual-standalone-construction'};
  });
  const reserved=new Set(literal.map(row=>row.i));
  const possibleNotes=[...notes.values()].filter(row=>!reserved.has(row.i));
  const explanations=possibleNotes.filter(row=>possibleNotes.filter(other=>other.i===row.i).length===1).map(row=>{
    const word=reader[row.i], record=records[row.position], shown=text.slice(word.start,word.end);
    return {start:word.start,end:word.end,word:shown,kind:row.infinitive?'English infinitive marker':'English article',
      explanation:row.infinitive?'“'+shown+'” introduces the infinitive in English. The original verb is already in its infinitive form without a separate preposition here.':
        '“'+text.slice(word.start,reader[row.rightHost].end)+'” uses an indefinite article in English. The original identifies the noun without a separate article.',
      morphology:[[row.position,record.surface,record.morphology]],evidence:proofOf(row,row.infinitive?'bare native infinitive':'singular absolute noun and scoped modifiers')};
  });
  return {candidates,notes:explanations};
}

const termsBeforeHead=/^(?:the|a|an|my|our|thy|your|his|her|their|shall|will|shalt|wilt|had|hath|has|have|did|do|doth|not|also|surely)$/;
const hostWords=/^(?:the|and|a|an|he|she|they|i|we|thou|ye|you|my|thy|thine|your|his|her|our|their|me|thee|him|them|us|to|unto|in|into|of|from|with|at|by|on|upon|for|as)$/;
const partsByRole={article:/^(?:Td|Rd)$/,conjunction:/^C$/,possession:/^Sp/,object:/^Sp/,subject:/^V.[piqw][123]/,preposition:/^Rd?$/};
const sameEnglish=(reader,first,last,text)=>reader[first]&&reader[last]&&!reader[first].blocked&&!reader[last].blocked&&
  /^\s+$/.test(text.slice(reader[first].end,reader[last].start));

function structuredHosts(reader,records,tags,alignment,structure,text,protectedRows){
  if(!structure)return {candidates:[],notes:[]};
  const all=verifiedAnchors(reader,alignment?.groups||[]);
  const old=verifiedAnchors(reader,(alignment?.groups||[]).filter(group=>!group.completePhrase));
  const knownNotes=new Set((alignment?.reviewNotes||[]).map(([start])=>start));
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const excluded=protectedRows.flatMap(row=>row.spans), excludedNative=new Set(protectedRows.flatMap(row=>row.positions));
  const available=(word,i)=>!word.blocked&&!all.has(i)&&!knownNotes.has(word.start)&&!excluded.some(item=>touch(item,span(word)));
  const nativeAt=i=>old.get(i)?.length===1?old.get(i)[0]:null;
  const duplicate=(term,p)=>[...old].some(([i,positions])=>positions.includes(p)&&reader[i].term===term);
  const proofAt=(positions,indices,kind,rule)=>[
    {source:'reader',indices,terms:indices.map(i=>reader[i].term),localOwners:indices.slice(1).map(i=>[i,nativeAt(i)]),
      kind:'exact eligible KJV extent with verified neighboring ownership'},
    {source:'macula',indices:positions,terms:positions.map(p=>records[p].surface),rule,kind}
  ];
  const candidate=(word,position,proof)=>({spans:[span(word)],positions:[position],proof,sources:proof.map(row=>row.source),
    method:'residual-typed-attachment'});
  const candidates=[], notes=[];
  for(const [i,word] of reader.entries()){
    const term=word.term;
    if(!hostWords.test(term)||!available(word,i))continue;
    const tag=byStart.get(word.start);
    const following=[];
    for(let j=i+1;j<i+5&&sameEnglish(reader,j-1,j,text);j++){
      if(termsBeforeHead.test(reader[j].term))continue;
      if(!lexical(reader[j]))break;
      const p=nativeAt(j);
      if(p===null||!structure.trusted[p]?.exact)break;
      following.push([j,p]);
      if(!morphology(records[p]).some(code=>/^A/.test(code))||!articles.has(term))break;
    }
    const possibilities=[];
    const previous=sameEnglish(reader,i-1,i,text)&&lexical(reader[i-1])&&nativeAt(i-1)!==null?[[i-1,nativeAt(i-1)]]:[];
    for(const [j,p] of [...following,...previous]){
      const record=records[p], native=structure.trusted[p];
      if(!native?.exact||excludedNative.has(p)||duplicate(term,p)||tag?.ids.some(id=>id!==record.strongsNumber))continue;
      const direction=i<j?'before':'after';
      const relation=compatibleAffix(term,direction,record);
      const rule=partsByRole[relation];
      if(!rule||!native.parts.some(([, ,code,gloss])=>rule.test(code)&&glossHas(gloss,term)))continue;
      if((relation==='article'||relation==='possession')&&direction!=='before')continue;
      const between=reader.slice(Math.min(i,j)+1,Math.max(i,j));
      if(between.some((w,k)=>{
        const q=nativeAt(Math.min(i,j)+k+1);
        return q!==null&&q!==p&&(!lexical(w)||!morphology(records[q]).some(code=>/^A/.test(code)));
      }))continue;
      const nodes=structure.byPosition[p];
      const structureRule=nodes.find(node=>node.positions.length<=14&&(relation==='article'||relation==='possession'?
        ['np','pp','adjp'].includes(node.type):relation==='preposition'?['np','pp','vp','cl'].includes(node.type):
        relation==='conjunction'?node.type==='cl'||node.type==='np':node.type==='cl'&&
          node.parts.some(([role,ps])=>role==='v'&&ps.includes(p))&&
          (relation!=='subject'||!node.parts.some(([role,ps])=>role==='s'&&ps.some(q=>q!==p)))));
      if(!structureRule||relation==='article'&&following.some(([k,q])=>k!==j&&morphology(records[q]).some(code=>/^(?:Td|Rd)$/.test(code))))continue;
      if(relation==='conjunction'&&(direction!=='before'||between.some(w=>!termsBeforeHead.test(w.term))))continue;
      if(relation==='object'&&direction!=='after')continue;
      possibilities.push(candidate(word,p,proofAt([p],[i,j],'independently glossed '+relation+' on the typed host',structureRule.rule)));
    }
    if(possibilities.length===1){candidates.push(possibilities[0]);continue;}
    if(possibilities.length)continue;
    if(term==='and'&&following.length){
      const [subject,subjectOwner]=following[0];
      const conjuncts=[];
      for(let j=subject+1;j<=subject+5&&sameEnglish(reader,j-1,j,text);j++){
        if(termsBeforeHead.test(reader[j].term))continue;
        const p=nativeAt(j);
        if(p===null||p===subjectOwner||!structure.trusted[p]?.exact||excludedNative.has(p)||duplicate(term,p))break;
        const prefix=structure.trusted[p].parts.some(([, ,code,gloss])=>code==='C'&&glossHas(gloss,'and'));
        if(!prefix||tag?.ids.some(id=>id!==records[p].strongsNumber)||
          structure.trusted[subjectOwner].parts.some(([, ,code])=>code==='C'))break;
        const clause=structure.byPosition[p].find(node=>node.type==='cl'&&node.positions.length<=18&&
          node.parts.some(([role,positions])=>role==='s'&&positions.includes(subjectOwner))&&
          node.parts.some(([role,positions])=>role==='v'&&sameList(positions,[p]))&&
          node.positions.every(q=>!excludedNative.has(q)));
        if(clause)conjuncts.push(candidate(word,p,proofAt([p,subjectOwner],[i,subject,j],
          'prefixed conjunction on the predicate of the reordered clause',clause.rule)));
        break;
      }
      if(conjuncts.length===1){candidates.push(conjuncts[0]);continue;}
    }
    if(['a','an'].includes(term)&&following.length&&following.every(([,p])=>!excludedNative.has(p))){
      const [end,p]=following.at(-1),record=records[p];
      const determinerAbsent=following.every(([,q])=>!morphology(records[q]).some(code=>/^(?:Td|Rd|Sp|Ac)/.test(code)));
      const acceptedNoun=morphology(record).some(code=>/^Nc.sa$/.test(code));
      const whole=structure.byPosition[p].find(node=>node.type==='np'&&node.positions.length<=7&&
        following.every(([,q])=>node.positions.includes(q))&&node.positions.every(q=>!excludedNative.has(q)&&
          !morphology(records[q]).some(code=>/^(?:Td|Rd|Sp|Ac)/.test(code))));
      if(determinerAbsent&&acceptedNoun&&whole&&(!tag||tag.ids.every(id=>id===record.strongsNumber))&&
        structure.trusted[p].owners.some(([,gloss])=>/^an?[ .]/i.test(gloss.trim()))){
        const selected=text.slice(word.start,word.end), phrase=text.slice(word.start,reader[end].end);
        notes.push({start:word.start,end:word.end,word:selected,kind:'English article',
          explanation:'“'+phrase+'” uses an indefinite article in English. The original has a singular noun with no separate indefinite article.',
          morphology:following.map(([,q])=>[q,records[q].surface,records[q].morphology]),
          evidence:proofAt(following.map(([,q])=>q),[i,...following.map(([j])=>j)],'singular indefinite nominal phrase',whole.rule)});
      }
    }
    if(term==='the'&&following.length){
      const [headIndex,head]=following.at(-1), noun=records[head];
      const appearsBeforeTitle=contextualTitle(i,headIndex,noun,reader,text,structure,head,tag);
      if(appearsBeforeTitle&&!excludedNative.has(head)){
        notes.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'English article',
          explanation:'The KJV uses an article with “LORD” here. The original has the divine name without a separate article.',
          morphology:[[head,noun.surface,noun.morphology]],evidence:proofAt([head],[i,headIndex],'divine name with no native article',appearsBeforeTitle)});
        continue;
      }
      if(!sameEnglish(reader,headIndex,headIndex+1,text)||reader[headIndex+1].term!=='of'||excludedNative.has(head)||
        !morphology(noun).some(code=>/^N[^/]+c$/.test(code))||morphology(noun).some(code=>/^(?:Td|Rd|Sp)/.test(code))||
        !following.every(([,p])=>!excludedNative.has(p)&&!morphology(records[p]).some(code=>/^(?:Td|Rd|Sp)/.test(code)))||
        tag?.ids.some(id=>id!==noun.strongsNumber))continue;
      const completions=[];
      for(let j=headIndex+2;j<=headIndex+6&&sameEnglish(reader,j-1,j,text);j++){
        if(termsBeforeHead.test(reader[j].term))continue;
        const p=nativeAt(j);
        if(!lexical(reader[j])||p===null||!structure.trusted[p]?.exact||excludedNative.has(p))break;
        const complement=morphology(records[p]);
        if(!complement.some(code=>/^N[cgp]/.test(code)))break;
        if(!complement.some(code=>/^(?:Np|Td|Rd|Sp\w+)$/.test(code)))break;
        const whole=structure.byPosition[head].find(node=>node.type==='np'&&/^NPofNP/.test(node.rule)&&
          node.positions.length<=8&&node.positions[0]===head&&node.parts.some(([,ps])=>ps[0]===p)&&
          node.positions.includes(p)&&node.positions.every(q=>!excludedNative.has(q))&&following.every(([,q])=>node.positions.includes(q)));
        if(whole)completions.push([j,p,whole.rule]);
        break;
      }
      if(completions.length===1){
        const [end,p,rule]=completions[0], wordText=text.slice(word.start,word.end), phrase=text.slice(reader[headIndex].start,reader[end].end);
        notes.push({start:word.start,end:word.end,word:wordText,kind:'English article',
          explanation:'“'+wordText+'” marks “'+phrase+'” as definite. The original makes the phrase definite through its second part and has no separate article on the first noun.',
          morphology:[head,p].map(q=>[q,records[q].surface,records[q].morphology]),
          evidence:proofAt([head,p],[i,headIndex,end],'definite dependent of an article-less construct',rule)});
      }
      continue;
    }
    if(term!=='of'||!previous.length||!following.length)continue;
    const [left,head]=previous[0], [right,dependent]=following.at(-1);
    const leftPart=morphology(records[head]), rightPart=morphology(records[dependent]);
    if(head===dependent||excludedNative.has(head)||excludedNative.has(dependent)||duplicate(term,head)||
      !leftPart.some(code=>/^N[^/]+c$/.test(code))||leftPart.some(code=>/^Sp/.test(code))||
      !rightPart.some(code=>/^N[cgp]/.test(code))||tag?.ids.some(id=>![records[head].strongsNumber,records[dependent].strongsNumber].includes(id)))continue;
    const phrase=structure.byPosition[head].find(node=>node.type==='np'&&node.positions.length<=7&&/^NPofNP/.test(node.rule)&&
      node.positions[0]===head&&node.positions.includes(dependent)&&
      node.parts.some(([,positions])=>positions[0]===dependent)&&node.positions.every(p=>!excludedNative.has(p)));
    if(!phrase)continue;
    const independentGloss=structure.trusted[dependent].owners.some(([,gloss])=>/^of[ .]/i.test(gloss.trim()));
    const complementIsNamed=rightPart.some(code=>/^Np$/.test(code));
    if(!independentGloss&&!complementIsNamed)continue;
    candidates.push(candidate(word,head,proofAt([head,dependent],[i,left,right],'construct and dependent govern the English of',phrase.rule)));
  }
  return {candidates,notes};
}

function sameList(left,right){return left.length===right.length&&left.every((value,i)=>value===right[i]);}

function contextualTitle(i,j,record,reader,text,structure,position,tag){
  if(j!==i+1||tag?.ids.some(id=>id!==record.strongsNumber)||!['H3068','H3069'].includes(record.strongsNumber)||
    !morphology(record).includes('Np')||morphology(record).some(code=>/^(?:Td|Rd|Sp)/.test(code))||
    text.slice(reader[j].start,reader[j].end)!=='LORD')return null;
  return structure.byPosition[position].find(node=>node.positions.length>=2&&node.positions.length<=12)?.rule||null;
}

const orderedPrefixes=/^(?:and|the|a|an|he|she|they|i|we|thou|ye|you|my|thy|thine|your|his|her|our|their|to|unto|in|into|from|with|at|by|on|upon|for|as|shall|will|shalt|wilt|hath|has|have)$/;
const orderedObjects=/^(?:me|thee|him|her|them|us|you)$/;

function dualGloss(reader,records,tags,donorRows,alignment,structure,text,protectedRows){
  const stepRow=donorRows.find(row=>row.id==='step');
  if(!stepRow||!structure)return {candidates:[],notes:[]};
  const donor=prepareDonor(stepRow), old=verifiedAnchors(reader,alignment?.groups||[]);
  const exactOld=verifiedAnchors(reader,(alignment?.groups||[]).filter(group=>!group.completePhrase));
  const outside=new Set((alignment?.groups||[]).filter(group=>group.completePhrase).flatMap(group=>group.original));
  const knownNotes=new Set((alignment?.reviewNotes||[]).map(([start])=>start));
  const protectedEnglish=new Set(protectedRows.flatMap(row=>row.spans.map(([start])=>start)));
  const protectedNative=new Set(protectedRows.flatMap(row=>row.positions));
  const byStart=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const candidates=[];
  const semanticTerms=gloss=>gloss?.replace(/\[[^\]]*]/g,'').trim().toLowerCase().split(/[ .]+/).map(normalize).filter(Boolean);
  for(const [key,groups] of donor.scopes){
    if(groups.length!==1||!/^\d+$/.test(key))continue;
    const p=Number(key), record=records[p], native=structure.trusted[p];
    if(!native?.exact||outside.has(p)||protectedNative.has(p))continue;
    const group=groups[0], terms=group.indices.map(d=>donor.terms[d]);
    if(!terms.length||terms.length>7||group.indices.some((d,i)=>i&&d!==group.indices[i-1]+1)||
      group.indices.some(d=>!sameList(donor.owners.get(d)||[],[p])))continue;
    const expected=terms.map(normalize);
    const cherith=native.parts.flatMap(([, , ,gloss])=>semanticTerms(gloss)||[]);
    if(!sameList(expected,cherith)||native.owners.length!==1)continue;
    const [a,b]=lexicalBounds(expected);
    if(a===b||b-a>3||a===0&&b===expected.length)continue;
    const possible=[];
    for(let i=0;i+expected.length<=reader.length;i++){
      const words=reader.slice(i,i+expected.length);
      if(words.every((word,k)=>!word.blocked&&expected[k]===normalize(word.term)&&(!k||sameEnglish(reader,i+k-1,i+k,text))))possible.push(i);
    }
    if(possible.length!==1)continue;
    const [i]=possible;
    const indices=Array.from({length:expected.length},(_,j)=>i+j);
    const words=indices.map(j=>reader[j]);
    const tagsAt=words.map(word=>byStart.get(word.start));
    if(tagsAt.some(tag=>tag?.ids.some(id=>id!==record.strongsNumber))||
      indices.some(j=>old.get(j)?.some(q=>q!==p)||protectedEnglish.has(reader[j].start)))continue;
    const acceptedCore=indices.slice(a,b).filter(j=>sameList(exactOld.get(j)||[],[p]));
    const nativeWasOwned=[...old.values()].some(owners=>owners.includes(p));
    const exactTag=tagsAt[a]&&tagsAt[a].ids.length===1&&words.slice(a,b).every(word=>tagsAt[a].words.some(candidate=>candidate.start===word.start));
    if(nativeWasOwned&&!acceptedCore.length||!nativeWasOwned&&!exactTag)continue;
    const duplicate=(term,j)=>[...old].some(([k,owners])=>k!==j&&owners.includes(p)&&reader[k].term===term);
    const nativeParts=morphology(record);
    const valid=(word,j)=>{
      const relative=j-i;
      if(relative>=a&&relative<b)return !nativeWasOwned;
      if(relative<a&&!orderedPrefixes.test(word.term)||relative>=b&&!orderedObjects.test(word.term)||duplicate(word.term,j))return false;
      if(/^(?:shall|will|shalt|wilt|hath|has|have)$/.test(word.term))return false;
      const relation=compatibleAffix(word.term,relative<a?'before':'after',record);
      if(!relation)return false;
      if(relation==='subject')return structure.byPosition[p].some(node=>node.type==='cl'&&node.parts.some(([role,positions])=>
        role==='v'&&positions.includes(p))&&!node.parts.some(([role,positions])=>role==='s'&&positions.some(q=>q!==p)));
      return nativeParts.some(code=>partsByRole[relation]?.test(code));
    };
    const spans=indices.filter(j=>!old.has(j)&&!knownNotes.has(reader[j].start)&&valid(reader[j],j)).map(j=>span(reader[j]));
    if(!spans.length)continue;
    const proof=[{source:nativeWasOwned?'reader':'crosswire',indices,terms:words.map(word=>word.term),
      ...(nativeWasOwned&&{localOwners:acceptedCore.map(j=>[j,p])}),kind:'exact complete English sequence on the installed word'},
      {source:'step',indices:group.indices,terms,kind:'complete independently authored TAHOT English sequence'},
      {source:'macula',indices:[p],terms:[cherith.join(' ')],kind:'the same complete Cherith English sequence, with verified morphology'}];
    if(nativeWasOwned){
      for(const extent of spans)candidates.push({spans:[extent],positions:[p],proof,sources:proof.map(row=>row.source),method:'residual-dual-gloss-attachment'});
    }else if(spans.some(([start])=>words.slice(a,b).some(word=>word.start===start))){
      candidates.push({spans,positions:[p],proof,sources:proof.map(row=>row.source),method:'residual-dual-gloss-unit'});
    }
  }
  return {candidates,notes:[]};
}

function consolidateResidual(proposals,alignment){
  const alternatives=new Map(), notes=new Map();
  for(const stage of proposals){
    for(const row of stage.candidates) {
      const key=JSON.stringify([row.spans,row.positions]);
      if(!alternatives.has(key))alternatives.set(key,row);
    }
    for(const row of stage.notes){
      const key=JSON.stringify([row.start,row.end,row.morphology]);
      if(!notes.has(key))notes.set(key,row);
    }
  }
  const rows=[...alternatives.values()];
  const existing=new Set((alignment?.groups||[]).flatMap(group=>group.original));
  const crosses=(a,b)=>a.spans.some(span=>b.spans.some(candidate=>touch(span,candidate)))||
    a.positions.some(p=>!existing.has(p)&&b.positions.includes(p));
  const candidates=rows.filter(row=>!rows.some(other=>row!==other&&crosses(row,other)));
  const dispositions=[...notes.values()].filter(row=>!rows.some(literal=>literal.spans.some(span=>touch(span,[row.start,row.end]))));
  return {candidates,notes:dispositions.filter(row=>!dispositions.some(other=>other!==row&&touch([row.start,row.end],[other.start,other.end]))),
    withheld:rows.length-candidates.length};
}

module.exports={boundedGrammar,structuredHosts,dualGloss,consolidateResidual};
