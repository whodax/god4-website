'use strict';

const {anchor,lexicalBounds}=require('./audit-kjv-ot-phrase-correspondence');
const {canonical}=require('./word-study-kjv-morphology');
const {sameHistoricalSense}=require('./word-study-kjv-ot-glosses');
const {verifiedAnchors}=require('./word-study-kjv-ot-sequence');
const {forcedPositions}=require('./word-study-positional-growth');

const families={step:'step',clear:'berean',berean:'berean',ult:'ult',asv:'asv'};
const human=new Set(['clear','berean','ult']);
const unique=values=>[...new Set(values)];
const ordered=values=>unique(values).sort((a,b)=>a-b);
const equal=(a,b)=>a?.length===b.length&&b.every((v,i)=>a[i]===v);
const originalForm={unto:'to',thou:'you',thee:'you',ye:'you',thy:'your',thine:'your',hath:'has',hast:'have',
  saith:'says',doth:'does',shalt:'shall',wilt:'will',shew:'show',shewed:'showed',thereof:'thereof'};
const plain=term=>term&&anchor(originalForm[term]||term).replace(/’/g,"'");
const content=term=>term&&lexicalBounds([term])[0]===0;
const properGenitive=word=>/^.+['’]s$/i.test(word);
const possessives={my:/^1.s$/,our:/^1.p$/,thy:/^2.s$/,thine:/^2.s$/,your:/^2.[sp]$/,his:/^3ms$/,her:/^3fs$/,their:/^3.p$/};
const subjects={i:/^1.s$/,we:/^1.p$/,thou:/^2.s$/,ye:/^2.p$/,you:/^2.[sp]$/,he:/^3ms$/,she:/^3fs$/,they:/^3.p$/};
const objects={me:/^1.s$/,us:/^1.p$/,thee:/^2.s$/,you:/^2.[sp]$/,him:/^3ms$/,her:/^3fs$/,them:/^3.p$/};
const adpositions={to:'ל',unto:'ל',in:'ב',into:'ב',from:'מ',as:'כ',by:'ב',at:'ב',with:'ב',for:'ל'};
const filler=new Set(['the','a','an','and','also','not','all','shall','will','hath','has','have','had','did','do','doth']);
const functionWords=new Set(['and','the',...Object.keys(subjects),...Object.keys(objects),...Object.keys(possessives),...Object.keys(adpositions)]);
const sameWords=(a,b)=>a.length===b.length&&a.every((term,i)=>plain(term)===plain(b[i]));
const supportingFamilies=proof=>unique(proof.map(({source})=>families[source]));
const includesManual=proof=>proof.some(({source})=>human.has(source));
const near=(a,b,n)=>Math.abs(a-b)<=n;
const eligibleAt=(reader,i)=>reader[i]&&!reader[i].blocked;
const transparent=(reader,text,a,b)=>a>=0&&b<reader.length&&/^\s+$/.test(text.slice(reader[a].end,reader[b].start));
const authoritative=(record,i)=>record?.status==='authoritative'&&record.tokenIndex===i&&!record.sameVerseAlternate&&!record.adjacentReference;
const stem=record=>record.morphology.slice(1).split('/');
const has= (parts, re)=>parts.some(part=>re.test(part));
const clean=surface=>surface.normalize('NFD').replace(/\p{Mark}/gu,'').split('/');
const span=word=>[word.start,word.end];
const interval=(start,end)=>Array.from({length:end-start},(_,i)=>start+i);

function prepareDonor(donor){
  const owners=new Map();
  for(const {indices,positions} of donor.groups){
    for(const i of indices)owners.set(i,ordered([...(owners.get(i)||[]),...positions]));
  }
  const single=Map.groupBy([...owners.keys()].filter(i=>owners.get(i).length===1),i=>owners.get(i)[0]);
  const scopes=Map.groupBy(donor.groups,group=>group.positions.join(','));
  for(const positions of single.values())positions.sort((a,b)=>a-b);
  return {...donor,owners,single,scopes};
}

function anchorPairs(donor,reader,old){
  const positions=Map.groupBy([...old.keys()].filter(i=>old.get(i).length===1&&content(reader[i]?.term)&&eligibleAt(reader,i)),
    i=>old.get(i)[0]);
  return [...positions].flatMap(([position,indices])=>{
    const donorIndices=donor.single.get(position)||[];
    const pairs=indices.flatMap(k=>donorIndices.flatMap(d=>content(donor.terms[d])&&plain(donor.terms[d])===plain(reader[k].term)?
      [{k,d,position}]:[]));
    return pairs.length===1?pairs:[];
  });
}

function bracket(pairs,indices,source){
  const left=pairs.filter(pair=>pair.k<indices[0]&&pair.d<source[0]&&near(pair.k,indices[0],12)&&near(pair.d,source[0],12));
  const right=pairs.filter(pair=>pair.k>indices.at(-1)&&pair.d>source.at(-1)&&near(pair.k,indices.at(-1),12)&&near(pair.d,source.at(-1),12));
  const valid=[];
  for(const l of left)for(const r of right){
    if(l.position===r.position||r.k-l.k>21||r.d-l.d>21)continue;
    // A conflicting, independently identical native anchor inside either
    // interval signals inversion or a different matching clause.
    if(pairs.some(pair=>(l.k<pair.k&&pair.k<r.k)!==(l.d<pair.d&&pair.d<r.d)))continue;
    valid.push([l,r]);
  }
  valid.sort((a,b)=>(a[1].k-a[0].k+a[1].d-a[0].d)-(b[1].k-b[0].k+b[1].d-b[0].d));
  return valid[0]?.map(({k,d,position})=>[k,d,position]);
}

function usableScope(group,donor){
  if(!group.indices.length||group.indices.some(i=>!equal(donor.owners.get(i),group.positions)))return [];
  const words=group.indices.map(i=>donor.terms[i]);
  if(words.some(word=>!word)||group.indices.some((i,j)=>j>0&&i!==group.indices[j-1]+1))return [];
  const [a,b]=scopeBounds(words);
  return group.indices.slice(a,b);
}

function scopeBounds(words){
  if(/^(?:let there be|there (?:is|are|was|were)|there shall be)$/.test(words.join(' ')))return [0,words.length];
  if(/^(?:let there|there shall)$/.test(words.join(' ')))return [0,0];
  return lexicalBounds(words.map(plain));
}

function forcedScope(donor,reader,indices,source,bounds){
  if(!bounds||indices.length!==source.length)return false;
  const [[k0,d0],[k1,d1]]=bounds;
  const left=Array.from(donor.terms.slice(d0,d1+1));
  const right=reader.slice(k0,k1+1).map(word=>word.blocked?null:word.term);
  const pairs=forcedPositions(left,right,(a,b)=>a&&b&&plain(a)===plain(b));
  return source.every((d,i)=>pairs.get(d-d0)===indices[i]-k0);
}

function verseEdge(donor,reader,indices,source,positions,lastNative){
  const length=donor.id==='asv'?donor.targetExtent:donor.id==='step'?null:donor.terms.length;
  if(!length||length!==donor.terms.length)return null;
  for(const fromStart of [true,false]){
    const edge=(number,length)=>fromStart?number:length-1-number;
    const targetEdge=Math.min(...indices.map(i=>edge(i,reader.length)));
    const donorEdge=Math.min(...source.map(i=>edge(i,donor.terms.length)));
    const nativeEdge=Math.min(...positions.map(i=>edge(i,lastNative)));
    if(targetEdge>4||donorEdge>4||nativeEdge>4)continue;
    const anchors=donor.anchors.filter(({k,d})=>fromStart?k>indices.at(-1)&&d>source.at(-1):k<indices[0]&&d<source[0])
      .filter(({k,d})=>edge(k,reader.length)<18&&edge(d,donor.terms.length)<18)
      .toSorted((a,b)=>edge(a.k,reader.length)-edge(b.k,reader.length));
    for(let i=0;i<anchors.length;i++)for(let j=i+1;j<anchors.length;j++){
      const a=anchors[i],b=anchors[j];
      if(a.position===b.position||edge(a.d,donor.terms.length)>=edge(b.d,donor.terms.length))continue;
      const window=fromStart?[[0,0],[b.k,b.d]]:[[b.k,b.d],[reader.length-1,donor.terms.length-1]];
      if(!forcedScope(donor,reader,indices,source,window)||![a,b].every(p=>
        forcedScope(donor,reader,[p.k],[p.d],window)))continue;
      return {side:fromStart?'opening':'closing',anchors:[a,b].map(({k,d,position})=>[k,d,position])};
    }
  }
  return null;
}

const spelling=new Map(Object.entries({savour:'savor',honour:'honor',dishonour:'dishonor',valour:'valor',
  neighbour:'neighbor',neighbours:'neighbors',favour:'favor',savours:'savors',goodly:'goodly',publick:'public',
  musick:'music',chappel:'chapel',intreat:'entreat',intreated:'entreated',shew:'show',shewed:'showed',
  onely:'only',enquire:'inquire',enquired:'inquired',axe:'ax',iudea:'judea',judæa:'judea',esaias:'isaiah',
  jeremy:'jeremiah',elias:'elijah',noe:'noah',core:'korah',chonaniah:'conaniah'}));
const comparable=word=>spelling.get(word)||word;
const inflect={
  H559:[['say','said','saying','says']],H1696:[['speak','spake','spoke','speaking','speaks']],
  H5414:[['give','gave','giveth','gives','given','giving']],H3947:[['take','took','taken','takes','taketh','taking']],
  H6213:[['make','made','maketh','making','makes'],['do','did','doth','done','doing','does']],
  H398:[['eat','ate','eaten','eating','eats','eateth']],H8085:[['hear','heard','hearing','hears','heareth']],
  H7200:[['see','saw','seen','seeth','sees','seeing']],H7121:[['call','called','calls','calleth','calling']],
  H7971:[['send','sent','sendeth','sends','sending']],H3427:[['dwell','dwelt','dwelled','dwelling','dwells','dwelleth'],
    ['sit','sat','sits','sitteth','sitting','seated']],
  H7760:[['put','puts','putting','putteth'],['set','sets','setting','setteth']],
  H935:[['come','came','cometh','comes','coming']],H3318:[['go out','went out','goes out','going out']],
  H5927:[['go up','went up','goes up','going up']],H5307:[['fall','fell','fallen','falls','falleth','falling']],
  H8104:[['keep','kept','keeps','keepeth','keeping'],['guard','guarded','guards','guarding']],
  H5650:[['servant','servants']],H4428:[['king','kings']],H3548:[['priest','priests']],
  H8179:[['gate','gates']],H5892:[['city','cities']],H2022:[['mountain','mountains']],
  H1004:[['house','houses']],H430:[['god','gods']],H1471:[['nation','nations']],H5971:[['people','peoples']],
  H1121:[['son','sons']],H1323:[['daughter','daughters']],H3117:[['day','days']],H8141:[['year','years']]
};
const verbForm=record=>stem(record).find(code=>/^V/.test(code));
const safeInflection=(left,right,record)=>Boolean(inflect[record.strongsNumber]?.some(series=>
  series.includes(left)&&series.includes(right))&&(verbForm(record)||[
    'H5650','H4428','H3548','H8179','H5892','H2022','H1004','H1471','H5971','H1121','H1323','H3117','H8141'
  ].includes(record.strongsNumber)&&has(stem(record),/^Nc[mfb][sp][acd]$/)));

function clauseLexical(reader,records,old,projected,donors,acceptedPositions,text,edges){
  const out=[];
  const starts=new Map(reader.map((w,i)=>[w.start,i]));
  for(const tag of projected){
    if(!tag.ids.length||tag.ids.length>3)continue;
    const [a,b]=scopeBounds(tag.words.map(w=>w.term));
    const selected=tag.words.slice(a,b);
    const indices=selected.map(w=>starts.get(w.start));
    if(!indices.length||indices.length>7||indices.some(i=>!eligibleAt(reader,i)||old.has(i)))continue;
    const words=selected.map(w=>w.term);
    const ids=unique(tag.ids);
    const matches=records.filter((row,i)=>authoritative(row,i)&&!acceptedPositions.has(i)&&ids.includes(row.strongsNumber));
    const choices=new Map();
    for(const donor of donors){
      for(const record of matches){
        const positions=[record.tokenIndex],p=positions[0];
        if(ids.length!==1)continue;
        for(const group of donor.scopes.get(String(p))||[]){
          const source=usableScope(group,donor);
          if(!source.length)continue;
          const donorWords=source.map(i=>donor.terms[i]);
          const from=canonical(words.join(' '),record),to=canonical(donorWords.join(' '),record);
          const exact=from&&to&&(from===to||comparable(from)===comparable(to));
          const genitive=words.length===1&&donorWords.length===1&&properGenitive(words[0])&&
            plain(words[0]).slice(0,-2)===plain(donorWords[0])&&
            has(stem(record),/^Np(?:$|[mcfb][sp][acd]$)/)&&reader[indices[0]+1]?.term&&content(reader[indices[0]+1].term);
          const inflected=!exact&&from&&to&&safeInflection(from,to,record);
          if(!exact&&!genitive&&!inflected&&(!from||!to||!sameHistoricalSense(from,to,record,text)))continue;
          const bounds=bracket(donor.anchors,indices,source);
          const forced=exact&&forcedScope(donor,reader,indices,source,bounds);
          const edge=edges&&exact&&!forced?verseEdge(donor,reader,indices,source,positions,records.length):null;
          if(!bounds&&!edge&&donor.id==='asv')continue;
          const proof={source:donor.id,indices:source,terms:donorWords,anchors:edge?.anchors||bounds||[],forced:forced||Boolean(edge),
            ...(edge&&!forced?{edge:edge.side}:{}),
            kind:exact?'exact':genitive?'english-genitive':inflected?'inflection':'historical'};
          const entry=choices.get(p)||{positions,proof:new Map()};
          if(!entry.proof.has(donor.id))entry.proof.set(donor.id,proof);
          choices.set(p,entry);
        }
      }
      if(ids.length===1)continue;
      // Multi-token ownership is attested as a single full English scope by
      // both donors. An internal partition from one donor is not expanded.
      for(const groups of donor.scopes.values()){
        const positions=groups[0].positions;
        if(positions.length!==ids.length||positions.some(p=>!matches.includes(records[p]))||
          !equal(ordered(positions.map(p=>ids.indexOf(records[p].strongsNumber))),interval(0,ids.length)))continue;
        for(const group of groups){
          const source=usableScope(group,donor);
          const terms=source.map(i=>donor.terms[i]);
          if(!source.length||!sameWords(words,terms))continue;
          const bounds=bracket(donor.anchors,indices,source);
          if(!bounds)continue;
          const key=positions.join(',');
          const entry=choices.get(key)||{positions,proof:new Map()};
          if(!entry.proof.has(donor.id))entry.proof.set(donor.id,{source:donor.id,indices:source,terms,anchors:bounds,kind:'compound'});
          choices.set(key,entry);
        }
      }
    }
    const potential=[...choices.values()].map(({positions,proof})=>({positions,proof:[...proof.values()]}));
    const nativeUnique=records.filter(record=>ids.includes(record.strongsNumber)).length===ids.length;
    const viable=potential.filter(({proof})=>{
      const exact=proof.filter(row=>row.kind==='exact');
      const bounded=proof.filter(row=>row.anchors.length===2);
      const completelyBounded=includesManual(bounded)&&supportingFamilies(bounded).length>=2;
      const strictlyOrdered=exact.some(row=>row.forced)&&includesManual(proof)&&supportingFamilies(proof).length>=2;
      // A computed-only English correspondence must be an unavoidable edge
      // in the gap-aware comparison and have independent CrossWire scope
      // and two previously accepted, mutually positioned content anchors.
      const computed=proof.some(row=>row.source==='asv'&&row.forced);
      const uniqueAgreement=nativeUnique&&potential.length===1&&includesManual(exact)&&supportingFamilies(proof).length>=2;
      return completelyBounded||strictlyOrdered||computed||uniqueAgreement;
    });
    if(viable.length!==1)continue;
    const [{positions,proof}]=viable;
    const method=positions.length>1?'clause-compound':proof.some(row=>row.kind!=='exact')?'clause-historical':'clause-positioned';
    out.push({spans:selected.map(span),positions,sources:proof.map(p=>p.source),method,proof});
  }
  return out;
}

const particles={
  H413:[/^R$/,[['to','unto']]], H4480:[/^R$/,[['from'],['out of']]], H5973:[/^R$/,[['with']]],
  H5921:[/^R$/,[['on','upon'],['over']]], H8478:[/^R$/,[['under','beneath']]],
  H3808:[/^Tn$/,[['not']]], H408:[/^Tn$/,[['not']]], H996:[/^R$/,[['between']]],
  H5704:[/^R$/,[['until','till'],['unto','to']]], H384:[/^R$/,[['like']]],
  H6440:[/^N[a-z]*[ac]$/,[['before']]], H834:[/^(?:Tr|Pr)$/,[['who'],['which'],['that']]],
  H3588:[/^(?:C|Tr|Ta)$/,[['because','for'],['if'],['that']]], H176:[/^C$/,[['or']]],
  H637:[/^(?:D|Ta)$/,[['also'],['even']]]
};
function particularParticles(reader,records,old,tags,donors,occupied,lexical){
  const starts=new Map(reader.map((word,i)=>[word.start,i]));
  const selected=new Set(lexical.flatMap(row=>row.spans.map(([start])=>start)));
  const out=[];
  for(const tag of tags){
    if(tag.ids.length!==1||tag.words.length>2||tag.words.some(word=>
      !eligibleAt(reader,starts.get(word.start))||old.has(starts.get(word.start))||selected.has(word.start)))continue;
    const [id]=tag.ids, rule=particles[id];
    if(!rule)continue;
    const positions=records.flatMap((record,position)=>authoritative(record,position)&&
      record.strongsNumber===id&&has(stem(record),rule[0])?[position]:[]);
    if(positions.length!==1||occupied.has(positions[0]))continue;
    const phrase=tag.words.map(word=>word.term).join(' ');
    const choices=rule[1].find(family=>family.includes(phrase));
    if(!choices)continue;
    const indices=tag.words.map(word=>starts.get(word.start));
    const proof=donors.flatMap(donor=> (donor.scopes.get(String(positions[0]))||[]).flatMap(group=>{
      if(group.indices.some(i=>!equal(donor.owners.get(i),positions)))return [];
      const terms=group.indices.map(i=>donor.terms[i]);
      if(!choices.includes(terms.join(' ')))return [];
      const anchors=bracket(donor.anchors,indices,group.indices);
      return [{source:donor.id,indices:group.indices,terms,anchors:anchors||[],kind:'particle'}];
    }).slice(0,1));
    if(supportingFamilies(proof).length<2||!includesManual(proof)||
      !proof.some(row=>row.terms.join(' ')===phrase||row.terms.map(plain).join(' ')===phrase.split(' ').map(plain).join(' ')))continue;
    out.push({spans:tag.words.map(span),positions,sources:proof.map(row=>row.source),method:'clause-particle',proof});
  }
  return out;
}

function untaggedClauses(reader,records,old,byTag,donors,occupied,lexical){
  const selected=new Set(lexical.flatMap(row=>row.spans.map(([start])=>start)));
  const evidence=new Map();
  const matches=Map.groupBy(reader.flatMap((word,i)=>eligibleAt(reader,i)&&!old.has(i)&&!byTag.has(word.start)&&!selected.has(word.start)&&
    content(word.term)?[i]:[]),i=>plain(reader[i].term));
  for(const donor of donors){
    for(const group of donor.groups){
      const source=usableScope(group,donor);
      if(source.length!==1||group.positions.length!==1)continue;
      const [position]=group.positions,[d]=source;
      if(occupied.has(position)||!authoritative(records[position],position)||!has(stem(records[position]),/^(?:Np|Nc|Aa|V)/))continue;
      const viable=(matches.get(plain(donor.terms[d]))||[]).flatMap(i=>{
        const anchors=bracket(donor.anchors,[i],source);
        return forcedScope(donor,reader,[i],source,anchors)?[{i,anchors}]:[];
      });
      if(viable.length!==1)continue;
      const [{i,anchors}]=viable;
      const key=i+':'+position;
      const row=evidence.get(key)||{i,position,proof:new Map()};
      row.proof.set(donor.id,{source:donor.id,indices:source,terms:[donor.terms[d]],anchors,kind:'exact'});
      evidence.set(key,row);
    }
  }
  return [...evidence.values()].flatMap(({i,position,proof})=>{
    const sources=[...proof.values()];
    if(!includesManual(sources)||supportingFamilies(sources).length<2)return [];
    return [{spans:[span(reader[i])],positions:[position],sources:[...proof.keys()],method:'clause-untagged',proof:sources}];
  });
}

function compatibleAffix(term,side,record){
  const parts=stem(record),morphemes=clean(record.surface);
  if(parts.length!==morphemes.length)return null;
  const finite=parts.map(code=>/^V\w[pwiq]([123][mfc][sp])$/.exec(code)).find(Boolean);
  const suffix=parts.map(code=>/^Sp([123][mfc][sp])$/.exec(code)).find(Boolean);
  const noun=has(parts,/^(?:N[cpg]|A[ag])/);
  if(side==='after')return objects[term]&&finite&&suffix&&objects[term].test(suffix[1])?'object':null;
  if(term==='and')return parts[0]==='C'&&morphemes[0]==='ו'?'conjunction':null;
  if(term==='the')return noun&&has(parts,/^(?:Td|Rd)$/)?'article':null;
  if(subjects[term]&&finite&&subjects[term].test(finite[1]))return 'subject';
  if(possessives[term]&&noun&&suffix&&possessives[term].test(suffix[1]))return 'possession';
  if(adpositions[term]&&noun&&parts.some((part,i)=>/^Rd?$/.test(part)&&morphemes[i]===adpositions[term]))return 'preposition';
  return null;
}

function localScope(reader,text,i,direction,old){
  for(let j=i+direction;eligibleAt(reader,j)&&near(i,j,4);j+=direction){
    if(!transparent(reader,text,Math.min(j,j-direction),Math.max(j,j-direction)))break;
    const word=reader[j].term;
    const owners=old.get(j);
    if(content(word))return owners?.length===1?{head:j,position:owners[0]}:null;
    if(!functionWords.has(word)&&!filler.has(word))break;
  }
  return null;
}

function hostEvidence(donor,reader,i,head,position,direction,kind){
  const occupied=donor.single.get(position)||[];
  const expected=plain(reader[i].term);
  const lexical=occupied.filter(index=>content(donor.terms[index])&&plain(donor.terms[index])===plain(reader[head].term));
  if(lexical.length!==1)return null;
  const [host]=lexical;
  const scopes=occupied.filter(index=>Math.sign(host-index)===direction&&near(host,index,5)&&
    plain(donor.terms[index])===expected&&interval(Math.min(index,host)+1,Math.max(index,host)).every(j=>
      !content(donor.terms[j])||equal(donor.owners.get(j),[position])));
  if(scopes.length!==1)return null;
  return {source:donor.id,indices:[scopes[0],host],terms:[donor.terms[scopes[0]],donor.terms[host]],anchor:[head,host,position],kind};
}

function attachedGrammar(reader,records,old,byTag,donors,nativeSources,text){
  const out=[];
  for(const [i,word] of reader.entries()){
    const term=word.term;
    if(word.blocked||old.has(i)||!functionWords.has(term))continue;
    const choices=[];
    for(const direction of [1,-1]){
      const selected=localScope(reader,text,i,direction,old);
      if(!selected)continue;
      const {head,position}=selected;
      const record=records[position];
      if(!authoritative(record,position)||!nativeSources[position]?.length||
        byTag.get(word.start)?.ids.some(id=>id!==record.strongsNumber))continue;
      const kind=compatibleAffix(term,direction===1?'before':'after',record);
      if(!kind||[...old].some(([j,owner])=>owner.includes(position)&&plain(reader[j].term)===plain(term)))continue;
      const between=interval(Math.min(head,i)+1,Math.max(head,i));
      if(between.some(j=>old.has(j)&&!equal(old.get(j),[position]))||
        (kind==='subject'||kind==='object'||kind==='possession')&&between.some(j=>!filler.has(reader[j].term)))continue;
      if(kind==='subject'&&records.slice(Math.max(0,position-2),position+2).some(r=>has(stem(r),/^Pp/)))continue;
      const proof=donors.map(donor=>hostEvidence(donor,reader,i,head,position,direction,kind)).filter(Boolean);
      if(!includesManual(proof)&&supportingFamilies(proof).length<2)continue;
      choices.push({spans:[span(word)],positions:[position],
        sources:unique([...proof.map(row=>row.source),...nativeSources[position]]),method:'clause-'+kind,proof});
    }
    if(choices.length===1)out.push(choices[0]);
  }
  return out;
}

const indefiniteNouns={
  man:['H376','H120'],woman:['H802'],child:['H3206','H5288'],son:['H1121'],daughter:['H1323'],father:['H1'],mother:['H517'],
  servant:['H5650'],king:['H4428','H4430'],priest:['H3548'],prophet:['H5030'],prophetess:['H5031'],city:['H5892'],
  house:['H1004','H1005'],field:['H7704'],land:['H776'],mountain:['H2022'],river:['H5104'],sea:['H3220'],
  place:['H4725'],tent:['H168'],tower:['H4026'],altar:['H4196'],well:['H875'],stone:['H68'],tree:['H6086'],
  sheep:['H7716'],cow:['H6510'],bullock:['H6499'],lamb:['H3532'],ram:['H352'],goat:['H5795'],horse:['H5483'],
  law:['H2706','H8451'],feast:['H2282'],gift:['H4979'],dream:['H2472'],sign:['H226'],vision:['H2377'],word:['H1697'],
  book:['H5612'],letter:['H107'],vessel:['H3627'],sword:['H2719'],bow:['H7198'],arrow:['H2671'],rod:['H4294','H7626'],
  garment:['H899','H8071'],crown:['H5850'],table:['H7979'],throne:['H3678'],wall:['H2346'],gate:['H8179'],
  covenant:['H1285'],sacrifice:['H2077'],pledge:['H2258'],witness:['H5707'],token:['H226'],path:['H734'],way:['H1870']
};

function indefiniteNotes(reader,records,old,byTag,donors,accepted,existing,text){
  const out=[];
  for(const [i,word] of reader.entries()){
    if(word.blocked||old.has(i)||!['a','an'].includes(word.term)||
      accepted.has(word.start)||existing.has(word.start)||!eligibleAt(reader,i+1)||!transparent(reader,text,i,i+1))continue;
    const head=i+1;
    if(!content(reader[head].term)||old.get(head)?.length!==1)continue;
    const [position]=old.get(head),record=records[position];
    if(!authoritative(record,position))continue;
    if(!indefiniteNouns[reader[head].term]?.includes(record.strongsNumber))continue;
    const tag=byTag.get(word.start);
    if(tag&&(!equal(tag.ids,[record.strongsNumber])||!tag.words.some(w=>w.start===reader[head].start)))continue;
    const parts=stem(record);
    if(!has(parts,/^Nc[mfb]sa$/)||has(parts,/^(?:Rd|Td|Sp|Ac)/))continue;
    // A neighboring cardinal or an article would allow a separate native
    // reading. An explicitly shared position was already screened above.
    if(records.slice(Math.max(0,position-1),position+2).some((row,j)=>
      j!==Math.min(1,position)&&has(stem(row),/^(?:Ac|Td)/)))continue;
    const evidence=donors.flatMap(donor=>{
      if(!human.has(donor.id))return [];
      const lexical=(donor.single.get(position)||[]).filter(j=>plain(donor.terms[j])===plain(reader[head].term));
      if(lexical.length!==1)return [];
      const [j]=lexical;
      if(!['a','an'].includes(donor.terms[j-1])||donor.owners.has(j-1)&&!equal(donor.owners.get(j-1),[position]))return [];
      return [{source:donor.id,indices:[j-1,j],terms:[donor.terms[j-1],donor.terms[j]],anchor:[head,j,position],kind:'indefinite'}];
    });
    if(!evidence.length)continue;
    const phrase=text.slice(word.start,reader[head].end);
    const language=record.language==='aramaic'?'Aramaic':'Hebrew';
    out.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'indefinite article',
      explanation:'The English phrase “'+phrase+'” uses an indefinite article to introduce or describe what the noun refers to. The '+language+' has no separate word for the article here.',
      morphology:[[position,record.surface,record.morphology]],evidence});
  }
  return out;
}

function establishedConstructs(reader,records,old,byTag,donors,nativeSources,text){
  const groups=[],notes=[];
  for(let head=1;head+2<reader.length;head++){
    const link=head+1;
    if(reader[link].term!=='of'||!content(reader[head].term)||![head,link,link+1].every(i=>eligibleAt(reader,i)))continue;
    const article=reader[link+1].term==='the';
    const dependent=link+(article?2:1);
    if(!eligibleAt(reader,dependent)||!content(reader[dependent].term)||old.get(head)?.length!==1||old.get(dependent)?.length!==1||
      !interval(head,dependent).every(i=>transparent(reader,text,i,i+1)))continue;
    const [first]=old.get(head),[last]=old.get(dependent);
    if(last!==first+1||![first,last].every(i=>authoritative(records[i],i)&&nativeSources[i]?.length))continue;
    const noun=records[first],complement=records[last];
    if(!has(stem(noun),/^N[cg][mfb][spd]c$/)||has(stem(noun),/^(?:Sp|Rd|Td)/)||
      !has(stem(complement),/^N(?:p|[cg])/))continue;
    const proof=donors.flatMap(donor=>{
      if(!human.has(donor.id))return [];
      const a=(donor.single.get(first)||[]).filter(j=>plain(donor.terms[j])===plain(reader[head].term));
      const b=(donor.single.get(last)||[]).filter(j=>plain(donor.terms[j])===plain(reader[dependent].term));
      if(a.length!==1||b.length!==1||donor.terms[a[0]+1]!=='of'||
        !(b[0]===a[0]+2||b[0]===a[0]+3&&donor.terms[a[0]+2]==='the'))return [];
      const namedLink=donor.owners.get(a[0]+1);
      if(namedLink&&!namedLink.every(i=>i===first||i===last))return [];
      return [{source:donor.id,indices:[a[0],a[0]+1,b[0]],terms:[donor.terms[a[0]],'of',donor.terms[b[0]]],
        anchors:[[head,a[0],first],[dependent,b[0],last]],kind:'construct'}];
    });
    if(!proof.length)continue;
    const tag=byTag.get(reader[link].start);
    if(!old.has(link)&&(!tag||tag.ids.every(id=>id===noun.strongsNumber||id===complement.strongsNumber))&&
      ![...old].some(([i,positions])=>positions.includes(first)&&reader[i].term==='of')){
      const withPrimary=proof.filter(row=>donorById(donors,row.source).owners.get(row.indices[1])?.includes(first));
      if(withPrimary.length||supportingFamilies(proof).length>=2){
        const selected=withPrimary.length?withPrimary:proof;
        groups.push({spans:[span(reader[link])],positions:[first],sources:selected.map(row=>row.source),method:'clause-construct',proof:selected});
      }
    }
    const i=head-1,word=reader[i];
    if(!eligibleAt(reader,i)||word.term!=='the'||old.has(i)||!transparent(reader,text,i,head)||article||
      has(stem(complement),/^(?:C|R|Rd|Td|Sp)$/)||!has(stem(complement),/^Np$/)||
      !/^\p{Lu}/u.test(text.slice(reader[dependent].start,reader[dependent].end)))continue;
    const articleTag=byTag.get(word.start);
    if(articleTag&&(!equal(articleTag.ids,[noun.strongsNumber])||!articleTag.words.some(w=>w.start===reader[head].start)))continue;
    const rest=text.slice(reader[head].start,reader[dependent].end);
    const chosen=proof.filter(row=>{
      const donor=donorById(donors,row.source),index=row.indices[0]-1;
      return donor.terms[index]==='the'&&(!donor.owners.has(index)||equal(donor.owners.get(index),[first]));
    });
    if(!chosen.length)continue;
    const language=noun.language==='aramaic'?'Aramaic':'Hebrew';
    notes.push({start:word.start,end:word.end,word:text.slice(word.start,word.end),kind:'English article',
      explanation:'“The” marks “'+rest+'” as definite. The '+language+' makes the expression definite through the name at the end of the phrase, without a separate article.',
      morphology:[first,last].map(i=>[i,records[i].surface,records[i].morphology]),evidence:chosen});
  }
  return {groups,notes};
}

const donorById=(donors,id)=>donors.find(donor=>donor.id===id);

function clauseCandidates(reader,records,tags,donorRows,alignment,nativeSources,text,protectedRows=[],existing=new Set(),edges=false){
  const old=verifiedAnchors(reader,alignment?.groups||[]);
  const occupied=new Set([...old.values()].flat());
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const donors=donorRows.map(prepareDonor);
  for(const donor of donors)donor.anchors=anchorPairs(donor,reader,old);
  const blockedPositions=new Set(protectedRows.flatMap(row=>row.positions));
  const blockedOffsets=new Set(protectedRows.flatMap(row=>row.spans.map(([start])=>start)));
  const proposed=[];
  const seen=new Set();
  const lexical=clauseLexical(reader,records,old,tags,donors,occupied,text,edges);
  const constructs=establishedConstructs(reader,records,old,byTag,donors,nativeSources,text);
  for(const row of [
    ...lexical,
    ...particularParticles(reader,records,old,tags,donors,occupied,lexical),
    ...untaggedClauses(reader,records,old,byTag,donors,occupied,lexical),
    ...constructs.groups,
    ...attachedGrammar(reader,records,old,byTag,donors,nativeSources,text)
  ]){
    if(row.positions.some(pos=>blockedPositions.has(pos))||row.spans.some(([start])=>blockedOffsets.has(start)||existing.has(start)))continue;
    const key=JSON.stringify([row.spans,row.positions]);
    if(!seen.has(key)){seen.add(key);proposed.push(row);}
  }
  const byOffset=new Map(),byNative=new Map();
  for(const row of proposed){
    for(const [start] of row.spans)byOffset.set(start,(byOffset.get(start)||0)+1);
    for(const position of row.positions)byNative.set(position,(byNative.get(position)||0)+1);
  }
  const candidates=proposed.filter(row=>row.spans.every(([start])=>byOffset.get(start)===1)&&
    row.positions.every(position=>occupied.has(position)||byNative.get(position)===1));
  const accepted=new Set(candidates.flatMap(row=>row.spans.map(([start])=>start)));
  const notes=[...indefiniteNotes(reader,records,old,byTag,donors,accepted,existing,text),...constructs.notes]
    .filter(row=>!existing.has(row.start)&&!accepted.has(row.start)&&!blockedOffsets.has(row.start)&&
      row.morphology.every(([position])=>!blockedPositions.has(position)));
  return {candidates,notes,withheld:proposed.length-candidates.length};
}

module.exports={clauseCandidates,compatibleAffix,prepareDonor,plain,safeInflection,usableScope};
