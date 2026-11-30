'use strict';

const {tokens,supplied}=require('./audit-word-study-corpus');
const {key,wholeWordGroups}=require('./word-study-extension-evidence');
const {projectKjvHistoricalSpelling}=require('./word-study-kjv-corpus-completion');

const historical={unto:'to',hath:'has',hast:'have',doth:'does',saith:'says',spake:'spoke',
  shalt:'shall',wilt:'will',wert:'were',wast:'were',shew:'show',shewed:'showed'};
const minor=/^(?:a|an|and|as|at|be|but|by|for|from|has|have|he|her|his|i|in|is|it|of|on|or|our|shall|that|the|their|them|then|they|to|was|we|were|will|with|ye|you|your)$/;
const interval=(words,a,b)=>words.filter(w=>a<=w.start&&w.end<=b);
const covers=([spans],[start,end])=>spans.some(([a,b])=>a<=start&&end<=b);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>b[i]===v);
const ordered=ids=>[...ids].sort();
const joined=words=>words.map(w=>w.plain).join(' ');

function englishWords(text){
  const barred=supplied(text,'kjv');
  return tokens(text).map(word=>({...word,plain:historical[word.term]||word.term,
    blocked:barred.some(([a,b])=>a<word.end&&word.start<b)}));
}

function positionedRuns(from,to,sourceText,targetText,includeRepeated=false){
  const positions=new Map();
  for(const [i,word] of to.entries()){
    if(!positions.has(word.plain))positions.set(word.plain,[]);
    positions.get(word.plain).push(i);
  }
  const spanOK=(words,text,i,j)=>i>=0&&j<words.length&&
    !words[i].blocked&&!words[j].blocked&&/^\s+$/.test(text.slice(words[i].end,words[j].start));
  const runs=[];
  for(const [a,word] of from.entries())for(const b of positions.get(word.plain)||[]){
    if(word.blocked||to[b].blocked)continue;
    // Start at a real edge. An interior sub-run has the same evidence as its
    // enclosing phrase and must never break ties between repeated candidates.
    if(from[a-1]?.plain===to[b-1]?.plain&&spanOK(from,sourceText,a-1,a)&&spanOK(to,targetText,b-1,b))continue;
    let size=1;
    while(spanOK(from,sourceText,a+size-1,a+size)&&spanOK(to,targetText,b+size-1,b+size)&&
      from[a+size].plain===to[b+size].plain)size++;
    if(size>=2&&from.slice(a,a+size).some(w=>!minor.test(w.plain)))runs.push({a,b,size});
  }
  const count=(words,text,terms)=>words.filter((word,i)=>
    !word.blocked&&terms.every((term,j)=>words[i+j]?.plain===term&&(!j||spanOK(words,text,i+j-1,i+j)))).length;
  return runs.flatMap(run=>{
    const {a,size}=run;
    const terms=from.slice(a,a+size).map(w=>w.plain);
    const unique=count(from,sourceText,terms)===1&&count(to,targetText,terms)===1;
    return unique||includeRepeated?[includeRepeated?{...run,unique}:run]:[];
  });
}

function positionedHebrewFrames(text,parsed,sources,records,prior,screen,options={}){
  if(!parsed||parsed.reason||!parsed.tags.length||!sources.length)return [];
  const identifiers=options.greek?'ids':'hebrewIds';
  const english=englishWords(parsed.text);
  const tags=parsed.tags.filter(t=>t.start<t.end&&t[identifiers].length);
  const candidates=new Map(),owners=new Map();
  for(const [origin,source] of sources){
    if(!source?.groups.length)continue;
    const other=englishWords(source.text),runs=positionedRuns(other,english,source.text,parsed.text,options.repeated);
    const supported=source.groups.filter(([,positions])=>positions.length&&new Set(positions).size===positions.length&&
      positions.every(p=>records[p]?.status==='authoritative'&&records[p].tokenIndex===p));
    for(const run of runs){
      const {a,b,size}=run;
      const projected=supported.flatMap(([spans,positions])=>{
        const mapped=[];
        for(const [start,end] of spans){
          const first=other.findIndex(w=>w.start===start),last=other.findIndex(w=>w.end===end);
          if(first<a||last<first||last>=a+size)return [];
          mapped.push([english[b+first-a].start,english[b+last-a].end]);
        }
        const installed=projectKjvHistoricalSpelling(parsed.text,text,[[mapped,positions]])[0];
        return installed&&wholeWordGroups(text,[installed]).length?[{group:installed,spans:mapped,positions}]:[];
      });
      const anchors=projected.filter(({group,positions})=>prior.some(([spans,owned])=>
        same(ordered(owned),ordered(positions))&&spans.every(span=>covers(group,span))&&
        spans.some(([start,end])=>englishWords(text.slice(start,end)).some(w=>!minor.test(w.plain)))));
      for(const {group,spans,positions} of projected){
        const bracketed=anchors.some(left=>left.group[0].at(-1)[1]<=group[0][0][0])&&
          anchors.some(right=>group[0].at(-1)[1]<=right.group[0][0][0]);
        if(run.unique===false&&!bracketed)continue;
        if(options.repeated&&!options.greek&&run.unique)continue;
        const ownerIds=ordered(positions.map(p=>records[p].strongsNumber));
        const lexicalTags=tags.filter(t=>spans.some(([x,y])=>x<t.end&&t.start<y));
        const start=spans[0][0],end=spans.at(-1)[1];
        const englishKey=JSON.stringify(group[0]);
        if(!owners.has(englishKey))owners.set(englishKey,new Set());
        owners.get(englishKey).add(JSON.stringify(ordered(positions)));
        // Exact aligned lexical tags may corroborate a complete group. A
        // larger overlapping tag is evidence for that owner, not permission
        // to give an unrelated native token part of its English phrase.
        if(lexicalTags.some(t=>!t[identifiers].every(id=>ownerIds.includes(id)))){
          screen?.('positioned frame lexical conflict');
          continue;
        }
        const tagOwners=ordered(lexicalTags.flatMap(t=>t[identifiers]));
        const exactTag=same(ownerIds,tagOwners)&&lexicalTags.every(t=>start<=t.start&&t.end<=end)&&
          spans.every(([x,y])=>interval(english,x,y).every(w=>lexicalTags.some(t=>t.start<=w.start&&w.end<=t.end)));
        const signature=key(group);
        const current=candidates.get(signature)||{group,origins:new Set(),exactTag:false,hasNativeAnchor:false};
        current.origins.add(origin);
        current.exactTag||=exactTag;
        current.hasNativeAnchor||=Boolean(anchors.length);
        candidates.set(signature,current);
      }
    }
  }
  return [...candidates.values()].flatMap(({group,origins,exactTag,hasNativeAnchor})=>{
    if(owners.get(JSON.stringify(group[0])).size>1){
      screen?.('positioned frame has conflicting native positions');
      return [];
    }
    if(options.greek)return origins.size>1||exactTag&&hasNativeAnchor?[{group,method:'kjv-positioned-greek-frame'}]:[];
    if(options.repeatedConsensus)return origins.size>1?[{group,method:'kjv-bracketed-hebrew-consensus'}]:[];
    if(options.repeated)return origins.size>1||exactTag?[{group,method:'kjv-bracketed-hebrew-frame'}]:[];
    if(origins.size>1)return [{group,method:'kjv-independent-phrase-agreement'}];
    if(exactTag||hasNativeAnchor)return [{group,method:'kjv-positioned-phrase-'+[...origins][0]}];
    screen?.('positioned frame lacks second evidence');
    return [];
  });
}

function exactHebrewScopes(text,parsed,sources,records,screen,options={}){
  if(!parsed||parsed.reason||!sources.length)return [];
  const target=englishWords(parsed.text);
  const prepared=sources.map(([origin,source])=>[origin,source,englishWords(source.text)]);
  return parsed.tags.flatMap(({start,end,hebrewIds,ids})=>{
    const lexicalIds=options.greek?ids:hebrewIds;
    const phrase=joined(interval(target,start,end));
    if(!lexicalIds.length||!phrase||!/^[\p{L}\d]+(?:[ '\-][\p{L}\d]+)*$/u.test(parsed.text.slice(start,end)))return [];
    const terms=phrase.split(' ');
    const occurrences=words=>words.flatMap((w,i)=>{
      if(w.blocked||!terms.every((p,j)=>words[i+j]?.plain===p&&!words[i+j].blocked))return [];
      return [[w.start,words[i+terms.length-1].end]];
    });
    const location=occurrences(target);
    if(location.length!==1||location[0][0]!==start||location[0][1]!==end)return [];
    const owners=prepared.flatMap(([origin,source,words])=>{
      const matches=occurrences(words);
      if(matches.length!==1)return [];
      const [[a,b]]=matches;
      if(!/^[\p{L}\d]+(?:[ '\-][\p{L}\d]+)*$/u.test(source.text.slice(a,b)))return [];
      const enclosed=source.groups.filter(([spans])=>spans.some(([x,y])=>x<b&&a<y));
      if(!enclosed.length||enclosed.some(([spans])=>spans.some(([x,y])=>x<a||b<y))||
        interval(words,a,b).some(w=>!enclosed.some(group=>covers(group,[w.start,w.end]))))return [];
      const positions=enclosed.flatMap(([,p])=>p).sort((x,y)=>x-y);
      if(new Set(positions).size!==positions.length||positions.some((p,i)=>!records[p]||records[p].tokenIndex!==p||
        records[p].status!=='authoritative'||!options.reordered&&i&&p!==positions[i-1]+1))return [];
      return [{origin,positions}];
    });
    if(!owners.length)return [];
    const [{origin,positions}]=owners;
    if(owners.some(other=>!same(positions,other.positions))){
      screen?.('complete scope has conflicting native positions');
      return [];
    }
    if(!same(ordered(lexicalIds),ordered(positions.map(p=>records[p].strongsNumber)))){
      screen?.('complete scope lexical conflict');
      return [];
    }
    if(options.reordered&&(owners.length<2||positions.every((p,i)=>!i||p===positions[i-1]+1)))return [];
    const groups=projectKjvHistoricalSpelling(parsed.text,text,[[[[start,end]],positions]]);
    if(options.greek)return groups.map(group=>({group,method:'kjv-positioned-greek-frame'}));
    if(options.reordered)return groups.map(group=>({group,method:'kjv-reordered-hebrew-scope'}));
    return groups.map(group=>({group,method:owners.length>1?'kjv-independent-phrase-agreement':'kjv-complete-scope-'+origin}));
  });
}

module.exports={positionedHebrewFrames,positionedRuns,englishWords,exactHebrewScopes};
