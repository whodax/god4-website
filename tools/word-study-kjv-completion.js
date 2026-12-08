'use strict';

const {createHash}=require('node:crypto');
const evidence=require('./word-study-kjv-reviewed.json');
const {tokens,supplied}=require('./audit-word-study-corpus');
const {projectExactTypography}=require('./audit-kjv-expansion');
const {wholeWordGroups}=require('./word-study-extension-evidence');
const {forcedPositions}=require('./word-study-positional-growth');
const {validate:validateBerean}=require('./word-study-berean');
const {readOriginal,manuscriptMatches}=require('./import-web-alignment');

const typography=value=>value.replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/\s+/g,'');
const prosePunctuation=/^[,.:;]*$/;

function englishFrame(text){
  const marked=supplied(text,'kjv');
  const words=tokens(text).map((word,i,all)=>({
    ...word,
    visible:!marked.some(([start,end])=>word.start<end&&start<word.end),
    previous:typography(text.slice(i?all[i-1].end:0,word.start)).replace(/[\[\]]/g,''),
    spelling:typography(word.displayWord)
  }));
  const tail=typography(text.slice(words.at(-1)?.end||0)).replace(/[\[\]]/g,'');
  return {words,tail};
}

function projectKjvEnglish(source,target,groups){
  const exact=projectExactTypography(source,target,groups);
  if(exact) return exact;
  const left=englishFrame(source),right=englishFrame(target);
  const a=left.words,b=right.words;
  const sameWord=(x,y)=>x.spelling===y.spelling&&x.visible===y.visible;
  const sameSpelling=(x,y)=>x.spelling===y.spelling;
  const sameWords=a.length===b.length&&a.every((word,i)=>sameSpelling(word,b[i]));
  if(!sameWords&&[source,target].some(text=>/\b(?:not|no|never|neither|nor|without|unless|except|if|lest|only)\b|[?!\u201c\u201d"]/i.test(text))) return [];
  const wordPairs=sameWords?new Map(a.flatMap((word,i)=>sameWord(word,b[i])?[[i,i]]:[])):
    forcedPositions(a,b,sameWord);
  const safeGap=(x,y,relaxed)=>x===y||relaxed&&prosePunctuation.test(x)&&prosePunctuation.test(y);

  function projectRange(start,end){
    const first=a.findIndex(word=>word.end>start);
    if(first<0||a[first].start<start) return null;
    let last=first;
    while(last+1<a.length&&a[last+1].start<end) last++;
    if(a[last].end>end) return null;
    const position=wordPairs.get(first);
    if(position===undefined) return null;
    const margin=sameWords?1:2;
    const floor=Math.max(0,first-margin),ceiling=Math.min(a.length-1,last+margin);
    // A local match must have its neighbors in the same order, or have a
    // shared verse edge. A disputed or newly supplied token breaks the frame.
    if((floor===0&&position!==first)||(ceiling===a.length-1&&position+a.length-b.length!==first)) return null;
    for(let i=floor;i<=ceiling;i++){
      const j=position+i-first;
      if(wordPairs.get(i)!==j||!safeGap(a[i].previous,b[j].previous,sameWords&&(i<=first||i>last))) return null;
      if(i>=first&&i<=last&&!a[i].visible) return null;
    }
    if(ceiling===a.length-1&&!safeGap(left.tail,right.tail,sameWords)) return null;
    return [b[position].start,b[position+last-first].end];
  }

  return wholeWordGroups(target,groups.flatMap(([spans,positions])=>{
    const mapped=spans.map(([start,end])=>projectRange(start,end));
    return mapped.every(Boolean)?[[mapped,positions]]:[];
  }));
}

const sha=value=>createHash('sha256').update(value).digest('hex');

function reviewedKjvGroups(context,records,prior,rules=evidence){
  const {translationId,bookId,chapter,verse,verseText}=context;
  const row=rules[[bookId,chapter,verse].join(':')];
  if(translationId!=='kjv'||!row||sha(verseText)!==row.english||
    records.some((r,i)=>r.status!=='authoritative'||r.language!==(row.language||'greek')||r.tokenIndex!==i)||
    sha(JSON.stringify(records.map(r=>[r.tokenIndex,r.surface,r.strongsNumber,r.morphology])))!==row.witness) return [];
  return row.groups.flatMap(([piece,positions,frame=piece,previous,anchor=frame],index)=>{
    const outer=verseText.indexOf(frame), offset=frame.indexOf(piece);
    if(outer<0||outer!==verseText.lastIndexOf(frame)||offset<0||offset!==frame.lastIndexOf(piece)||
      !positions.every(position=>records[position])) return [];
    const start=outer+offset,group=[[[start,start+piece.length]],positions];
    if(!wholeWordGroups(verseText,[group]).length) return [];
    const anchorStart=verseText.indexOf(anchor);
    if(previous&&(anchorStart<0||anchorStart!==verseText.lastIndexOf(anchor)||!prior.some(([spans,native])=>positions.every(position=>native.includes(position))&&
      spans.some(([a,b])=>verseText.slice(a,b)===previous&&a>=anchorStart&&b<=anchorStart+anchor.length)))) return [];
    return [{group,method:'kjv-passage-syntax',shared:Boolean(previous)||row.grammatical?.includes(index)===true,
      ...(row.precedence?.includes(index)?{adjudicated:true}:{})}];
  });
}

function familiesInCensus(text,parsed,sources,records){
  const matches=records.filter(row=>row.strongsNumber==='H4940');
  if(matches.length!==1||matches[0].morphology!=='HR/Ncfpc/Sp3mp') return [];
  const position=matches[0].tokenIndex;
  // The two English annotations use the same plural possession with different
  // glosses. Accept only these complete census phrases with one native owner.
  const frames=['according to their clans','by their clans'];
  if(sources.length!==2||!sources.every((source,i)=>source.groups.some(([spans,p])=>
    p.length===1&&p[0]===position&&spans.map(([a,b])=>source.text.slice(a,b)).join(' ').toLowerCase()===frames[i]))) return [];
  const tags=parsed.tags.filter(tag=>tag.hebrewIds.length===1&&tag.hebrewIds[0]==='H4940'&&
    parsed.text.slice(tag.start,tag.end)==='after their families');
  if(tags.length!==1) return [];
  return projectKjvEnglish(parsed.text,text,[[[[tags[0].start,tags[0].end]],[position]]]);
}

function normalizeDivineName(parsed){
  if(!parsed||parsed.reason) return parsed;
  let text=parsed.text;
  for(const tag of parsed.tags){
    if(tag.hebrewIds.length!==1||tag.hebrewIds[0]!=='H3068') continue;
    const name=/^(?:the )?(Lord)$/d.exec(text.slice(tag.start,tag.end));
    if(!name) continue;
    const [a,b]=name.indices[1];
    text=text.slice(0,tag.start+a)+'LORD'+text.slice(tag.start+b);
  }
  return {...parsed,text};
}

function hostsInDivineTitle(text,parsed,publisher,original,records){
  const phrase='of hosts', matches=records.filter(row=>row.strongsNumber==='H6635');
  if(!/\bLORD of hosts\b/.test(text)||matches.length!==1||matches[0].morphology!=='HNcbpa') return [];
  const tags=parsed.tags.filter(tag=>tag.hebrewIds.length===1&&tag.hebrewIds[0]==='H6635'&&
    parsed.text.slice(tag.start,tag.end)===phrase&&/\bLord\s+$/i.test(parsed.text.slice(0,tag.start)));
  if(tags.length!==1||!validateBerean(publisher,readOriginal(original),records,manuscriptMatches,true).groups) return [];
  const position=matches[0].tokenIndex;
  // Validate the complete verse against the UHB and publisher positions, then
  // reconcile the publisher's common-gender plural label at the entry itself.
  const row=publisher.rows.filter(item=>item.form).sort((a,b)=>a.order-b.order)[position];
  if(row?.id!=='6635'||row.morph!=='N-cp'||row.words!=='of Hosts'||
    !/\bLORD\s+$/.test(publisher.english.slice(0,row.start))) return [];
  // CrossWire displays the divine name as "Lord". Normalize casing only at
  // the word explicitly tagged as YHWH immediately before this phrase.
  const tag=tags[0], divine=parsed.text.slice(0,tag.start).match(/\bLord\s+$/i);
  if(!parsed.tags.some(row=>row.start<=divine.index&&row.end===divine.index+4&&
    row.hebrewIds.length===1&&row.hebrewIds[0]==='H3068'&&/^(?:the )?Lord$/.test(parsed.text.slice(row.start,row.end)))) return [];
  const sourceText=normalizeDivineName(parsed).text;
  const groups=projectKjvEnglish(sourceText,text,[[[[tag.start,tag.end]],[position]]]);
  return groups.filter(([spans])=>spans.every(([start,end])=>text.slice(start,end)===phrase&&/\bLORD\s+$/.test(text.slice(0,start))));
}

module.exports={projectKjvEnglish,reviewedKjvGroups,familiesInCensus,hostsInDivineTitle,normalizeDivineName,evidence};
