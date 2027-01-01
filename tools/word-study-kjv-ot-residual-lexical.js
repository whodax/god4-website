'use strict';

const {verifiedAnchors}=require('./word-study-kjv-ot-sequence');
const {lexicalBounds}=require('./audit-kjv-ot-phrase-correspondence');
const {prepareDonor,usableScope,plain,safeInflection}=require('./word-study-kjv-ot-clauses');
const {matchEnglish,mostSpecific}=require('./word-study-kjv-ubs-senses');

const human=new Set(['clear','berean','ult']);
const family=id=>id==='clear'?'berean':id;
const span=word=>[word.start,word.end];
const same=(a,b)=>a.length===b.length&&a.every((item,i)=>item===b[i]);
const token=record=>[record.surface,record.strongsNumber,record.morphology];

function lexicalResidual(context,reader,records,tags,donorRows,alignment,structure,source,entities,protectedRows){
  const old=verifiedAnchors(reader,alignment?.groups||[]);
  const occupied=new Set([...old.values()].flat());
  const noted=new Set((alignment?.reviewNotes||[]).map(([start])=>start));
  const excluded=new Set(protectedRows.flatMap(row=>row.spans.map(([start])=>start)));
  const excludedNative=new Set(protectedRows.flatMap(row=>row.positions));
  const unowned=(word,i)=>!word.blocked&&!old.has(i)&&!noted.has(word.start)&&!excluded.has(word.start);
  const openPosition=p=>!occupied.has(p)&&!excludedNative.has(p);
  const byStart=new Map(reader.map((word,i)=>[word.start,i]));
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const donors=donorRows.filter(row=>human.has(row.id)).map(prepareDonor);
  const byStrong=Map.groupBy(records,record=>record.strongsNumber);
  const byTerm=Map.groupBy(reader,word=>plain(word.term));
  const semantic=source?.forVerse(context,records)||new Map();
  const candidates=[];
  for(const tag of tags){
    if(tag.ids.length!==1)continue;
    const nativePossibilities=byStrong.get(tag.ids[0])||[];
    const repeated=nativePossibilities.length>1;
    const [a,b]=lexicalBounds(tag.words.map(word=>plain(word.term)));
    if(b-a!==1)continue;
    const word=tag.words[a],i=byStart.get(word.start), shown=context.verseText.slice(word.start,word.end);
    if(!unowned(reader[i],i)||byTerm.get(plain(word.term))?.length!==1)continue;
    const printed={source:'crosswire',indices:[i],terms:[reader[i].term],kind:'exact single KJV lexical boundary'};
    const possible=[];
    for(const record of nativePossibilities){
      const p=record.tokenIndex;
      if(!openPosition(p)||record.status!=='authoritative'||record.sameVerseAlternate||record.adjacentReference)continue;
      if(repeated&&nativePossibilities.some(other=>Math.abs(other.tokenIndex-p)===1))continue;
      const entity=!repeated&&entities?.match(context,records,p,shown);
      if(entity){
        const proof=[printed,{source:'tipnr',indices:[p],terms:[shown],kind:'independently disambiguated proper name at the exact verse and native form',entity:entity.entity}];
        possible.push({spans:[span(word)],positions:[p],proof,sources:proof.map(row=>row.source),method:'residual-named-entity'});
        continue;
      }
      const sense=mostSpecific((semantic.get(p)||[]).filter(sense=>matchEnglish(word.term,sense,record)));
      if(!sense||!structure?.trusted[p]?.exact||!structure.byPosition[p].some(node=>node.positions.length>=2))continue;
      const peers=donors.flatMap(donor=>{
        const matches=(donor.scopes.get(String(p))||[]).map(group=>usableScope(group,donor)).filter(indices=>indices.length===1&&
          (plain(donor.terms[indices[0]])===plain(word.term)||safeInflection(plain(donor.terms[indices[0]]),plain(word.term),record)||
            matchEnglish(donor.terms[indices[0]],sense,record)));
        if(matches.length!==1)return [];
        const [indices]=matches, k=indices[0];
        const anchors=[];
        if(repeated)for(const [j,positions] of old){
          const distance=j-i;
          if(positions.length!==1||Math.abs(distance)>4||!distance)continue;
          const left=Math.min(i,j), right=Math.max(i,j);
          if(/[,.;:?!—]/.test(context.verseText.slice(reader[left].end,reader[right].start)))continue;
          const [owner]=positions;
          if(owner===p||!structure.byPosition[p].some(node=>node.positions.includes(owner)&&node.positions.length<=14))continue;
          const d=k+distance;
          if(!(donor.single.get(owner)||[]).includes(d)||plain(donor.terms[d])!==plain(reader[j].term)||
            reader.slice(left+1,right).some((item,offset)=>item.blocked||
              plain(item.term)!==plain(donor.terms[k+left+1+offset-i]||'')))continue;
          anchors.push([j,d,owner]);
        }
        if(repeated&&!anchors.length)return [];
        return [{source:donor.id,indices,terms:indices.map(j=>donor.terms[j]),kind:'independently positioned lexical rendering of the same sense',
          ...(anchors.length&&{anchors:anchors.slice(0,3)})}];
      });
      const cherith=structure.trusted[p].owners.map(([,gloss])=>gloss.replace(/\[[^\]]*]/g,'').replace(/\./g,' ').trim())
        .find(gloss=>matchEnglish(word.term,{glosses:[gloss.toLowerCase()]},record));
      if(repeated&&!peers.length||!peers.length&&!cherith)continue;
      const proof=[printed,...peers,{source:'ubs',indices:[p],terms:[sense.glosses[0]],kind:'exact positioned UBS semantic sense',sense:sense.code,
        ordinal:sense.ordinal,morpheme:sense.morpheme}];
      if(cherith)proof.push({source:'macula',indices:[p],terms:[cherith],kind:'independently authored Cherith lexical rendering at the same position'});
      possible.push({spans:[span(word)],positions:[p],proof,sources:proof.map(row=>row.source),method:repeated?'residual-semantic-repeat':'residual-semantic-lexical'});
    }
    if(possible.length===1)candidates.push(possible[0]);
  }
  const scopes=closedPhrases(context,reader,records,byTag,donors,structure,semantic,unowned,openPosition);
  return {candidates:[...candidates,...scopes],notes:[]};
}

function closedPhrases(context,reader,records,byTag,donors,structure,semantic,unowned,openPosition){
  if(!structure||donors.length<2)return [];
  const byLength=new Map(), proposals=[];
  const candidateWindows=size=>{
    if(byLength.has(size))return byLength.get(size);
    const windows=new Map();
    for(let start=0;start+size<=reader.length;start++){
      const words=reader.slice(start,start+size);
      if(words.some((word,j)=>!unowned(word,start+j)||j&&/[^\s-]/.test(context.verseText.slice(words[j-1].end,word.start))))continue;
      const normalized=words.map(word=>plain(word.term));
      const key=normalized.join(' ');
      const matches=windows.get(key)||[];
      matches.push([start,words]);
      windows.set(key,matches);
    }
    byLength.set(size,windows);
    return windows;
  };
  const seen=new Set();
  for(const node of structure.nodes){
    const {positions}=node;
    if(!['np','pp','vp','cl'].includes(node.type)||positions.length<2||positions.length>9||
      positions.some(p=>!openPosition(p)||!structure.trusted[p]?.exact)||!positions.some(p=>semantic.has(p)))continue;
    const key=positions.join(',');
    if(seen.has(key))continue;
    seen.add(key);
    const projections=[];
    for(const donor of donors){
      const mapped=[...donor.owners].filter(([,owners])=>owners.some(p=>positions.includes(p)));
      if(!mapped.length||mapped.some(([,owners])=>owners.some(p=>!positions.includes(p)))||
        positions.some(p=>!mapped.some(([,owners])=>owners.includes(p))))continue;
      const indices=mapped.map(([i])=>i).sort((a,b)=>a-b);
      if(indices.length<2||indices.length>10||indices.some((value,i)=>i&&value!==indices[i-1]+1))continue;
      const terms=indices.map(i=>donor.terms[i]);
      if(terms.some(term=>!term))continue;
      const [a,b]=lexicalBounds(terms.map(plain));
      if(a!==0||b!==terms.length)continue;
      projections.push({source:donor.id,indices,terms,kind:'whole constituent with the same closed English and native scope'});
    }
    for(const [phrase,projectionsForPhrase] of Map.groupBy(projections,row=>row.terms.map(plain).join(' '))){
      if(new Set(projectionsForPhrase.map(row=>family(row.source))).size<2)continue;
      const windows=candidateWindows(projectionsForPhrase[0].indices.length).get(phrase)||[];
      if(windows.length!==1)continue;
      const [,words]=windows[0];
      const identities=[...new Set(positions.map(p=>records[p].strongsNumber))].sort();
      const mentioned=[...new Set(words.flatMap(word=>byTag.get(word.start)?.ids||[]))].sort();
      if(!same(identities,mentioned)||!words.some(word=>positions.some(p=>(semantic.get(p)||[]).some(sense=>matchEnglish(word.term,sense,records[p])))))continue;
      const proof=[...projectionsForPhrase,{source:'macula',indices:positions,terms:positions.map(p=>token(records[p])[0]),
        rule:node.rule,kind:'entire MACULA constituent without any invented token partition'}];
      proposals.push({spans:words.map(span),positions,proof,sources:proof.map(row=>row.source),method:'residual-whole-constituent'});
    }
  }
  return proposals;
}

module.exports={lexicalResidual};
