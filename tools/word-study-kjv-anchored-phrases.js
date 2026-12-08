'use strict';

const {tokens}=require('./audit-word-study-corpus');
const {projectKjvHistoricalSpelling}=require('./word-study-kjv-corpus-completion');

const excluded=/\b(?:not|no|none|never|neither|nor|without|unless|except|if|lest|only)\b|["?!\u201c\u201d]/i;
const normalize=text=>text.toLowerCase().trim().replace(/\s+/g,' ');

function countPhrase(words,phrase){
  const terms=phrase.split(' ');
  return words.filter((word,i)=>terms.every((term,j)=>words[i+j]?.term===term)).length;
}

function positionedOwners(source,phrase){
  const words=tokens(source.text);
  if(countPhrase(words,phrase)!==1) return null;
  const location=words.findIndex((_,i)=>words.slice(i,i+phrase.split(' ').length).map(word=>word.term).join(' ')===phrase);
  const end=words[location+phrase.split(' ').length-1].end;
  const start=words[location].start;
  if(normalize(source.text.slice(start,end))!==phrase) return null;
  const owners=new Set(), covered=new Set();
  for(const [spans,positions] of source.groups){
    if(!spans.some(([a,b])=>start<b&&a<end)) continue;
    if(spans.some(([a,b])=>a<start||end<b)||positions.some(pos=>owners.has(pos))) return null;
    for(const pos of positions) owners.add(pos);
    for(const word of words) if(spans.some(([a,b])=>a<=word.start&&word.end<=b)) covered.add(word.start);
  }
  if(words.some(word=>word.start>=start&&word.end<=end&&!covered.has(word.start))) return null;
  return [...owners].sort((a,b)=>a-b);
}

function anchoredHebrewPhrases(text,parsed,sources,records){
  if(!parsed||parsed.reason||sources.length!==2) return [];
  const words=tokens(parsed.text);
  const groups=parsed.tags.flatMap(tag=>{
    if(!tag.hebrewIds.length||new Set(tag.hebrewIds).size!==tag.hebrewIds.length) return [];
    const phrase=normalize(parsed.text.slice(tag.start,tag.end));
    if(!/^[a-z]+(?: [a-z]+){0,5}$/.test(phrase)||!/[a-z]{3}/.test(phrase)||excluded.test(phrase)||countPhrase(words,phrase)!==1) return [];
    const [left,right]=sources.map(source=>positionedOwners(source,phrase));
    if(!left||!right||left.length!==right.length||left.length!==tag.hebrewIds.length||
      !left.every((position,i)=>position===right[i]&&(!i||position===left[i-1]+1)&&/^[HA]/.test(records[position]?.morphology))||
      JSON.stringify(left.map(position=>records[position].strongsNumber).sort())!==JSON.stringify([...tag.hebrewIds].sort())) return [];
    return [[[[tag.start,tag.end]],left]];
  });
  return projectKjvHistoricalSpelling(parsed.text,text,groups);
}

// CrossWire supplies the complete KJV English scope. The independent annotation
// supplies the complete English scope AND a forced native position. Negation in
// an unrelated part of the verse does not invalidate that local agreement.
function localHebrewScopes(text,parsed,source,records){
  if(!parsed||parsed.reason||!source) return [];
  const words=tokens(parsed.text);
  const proposed=parsed.tags.flatMap(tag=>{
    if(!tag.hebrewIds.length||new Set(tag.hebrewIds).size!==tag.hebrewIds.length) return [];
    const phrase=normalize(parsed.text.slice(tag.start,tag.end));
    if(!/^[a-z]+(?: [a-z]+){0,5}$/.test(phrase)||excluded.test(phrase)||countPhrase(words,phrase)!==1) return [];
    const positions=positionedOwners(source,phrase);
    if(!positions?.length||positions.length!==tag.hebrewIds.length||
      !positions.every((p,i)=>records[p]?.status==='authoritative'&&records[p].tokenIndex===p&&
        /^[HA]/.test(records[p].morphology)&&(!i||p===positions[i-1]+1))||
      !positions.some(p=>/^[HA](?:[^/]+\/)*[NVA]/.test(records[p].morphology))||
      JSON.stringify(positions.map(p=>records[p].strongsNumber).sort())!==JSON.stringify([...tag.hebrewIds].sort())) return [];
    return [[[[tag.start,tag.end]],positions]];
  });
  return projectKjvHistoricalSpelling(parsed.text,text,proposed);
}

module.exports={anchoredHebrewPhrases,positionedOwners,localHebrewScopes};
