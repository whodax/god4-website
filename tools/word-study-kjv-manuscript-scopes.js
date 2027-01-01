'use strict';
const {createHash}=require('node:crypto');
const {nativeTuple,wholeWordGroups,taggedGreek}=require('./word-study-extension-evidence');
const {forcedPositions}=require('./word-study-positional-growth');
const {greekFormKey,greekFormsCompatible}=require('./word-study-kjv-greek-forms');
const {greekLabels}=require('./word-study-kjv-advancement');
const {convergenceGreekLabels}=require('./word-study-kjv-convergence');
const {projectKjvMixedEditorial}=require('./word-study-kjv-corpus-completion');
const {pins}=require('./audit-scrivener-witness');
const sha=s=>createHash('sha256').update(s).digest('hex');
const signature=records=>sha(JSON.stringify(records.map(r=>[r.tokenIndex,r.surface,r.strongsNumber,r.morphology])));
const fold=s=>s.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/ς/g,'σ');
const overlap=([spans],prior)=>spans.some(([a,b])=>prior.some(([older])=>older.some(([x,y])=>x<b&&a<y)));

function compileSupplement(context,local,alternate,groups){
 const positions=[...new Set(groups.flatMap(([,p])=>p))].sort((a,b)=>a-b);
 const panel=new Map(positions.map((position,i)=>[position,local.length+i]));
 return {text:context.verseText,revision:pins.revision,local:local.map(nativeTuple),tail:positions.map(p=>nativeTuple(alternate[p])),sourcePositions:positions,
  groups:groups.map(([spans,p])=>[spans,p.map(i=>panel.get(i))])};
}

function reviewedManuscriptScope(context,local,alternate,prior,rules){
 const row=rules[[context.bookId,context.chapter,context.verse].join(':')];
 if(context.translationId!=='kjv'||!row||!alternate||sha(context.verseText)!==row.english||signature(local)!==row.witness||signature(alternate)!==row.alternate)return null;
 const groups=row.groups.map(([phrase,positions,frame=phrase])=>{
  const a=context.verseText.indexOf(frame),b=frame.indexOf(phrase);
  if(a<0||a!==context.verseText.lastIndexOf(frame)||b<0||b!==frame.lastIndexOf(phrase)||positions.some(p=>!alternate[p]))return null;
  return [[[a+b,a+b+phrase.length]],positions];
 });
 if(groups.some(g=>!g)||wholeWordGroups(context.verseText,groups).length!==groups.length||groups.some(g=>overlap(g,prior)))return null;
 return compileSupplement(context,local,alternate,groups);
}

function positionedManuscriptScope(context,local,alternate,prior,parsed,project=projectKjvMixedEditorial,sparse,comparable){
 if(context.translationId!=='kjv'||!alternate||local.some((r,i)=>r.status!=='authoritative'||r.language!=='greek'||r.tokenIndex!==i))return null;
 const validated=taggedGreek(context.verseText,parsed,alternate,project,(r,m)=>greekFormsCompatible(r,m)||greekLabels(r,m)||convergenceGreekLabels(r,m));
 const sourceGroups=validated.groups?.length?validated.groups:sparse?.(context.verseText,parsed,alternate,project);
 if(!sourceGroups?.length)return null;
 const sameForm=comparable||((a,b)=>fold(a.surface)===fold(b.surface)&&a.strongsNumber===b.strongsNumber&&
  greekFormKey(a.morphology,a.strongsNumber)===greekFormKey(b.morphology,b.strongsNumber));
 const pairs=forcedPositions(alternate,local,sameForm);
 if(!pairs.size)return null;
 // An unmatched but ambiguous repeat within the nearest forced anchors is
 // insufficient evidence of a distinct alternate reading.
 const differs=p=>{
  if(pairs.has(p))return false;
  if(comparable&&local.some(record=>sameForm(alternate[p],record)))return false;
  let left=p-1,right=p+1;
  while(left>=0&&!pairs.has(left))left--;
  while(right<alternate.length&&!pairs.has(right))right++;
  return !local.slice((pairs.get(left)??-1)+1,pairs.get(right)??local.length).some(record=>sameForm(alternate[p],record));
 };
 const owned=new Set(prior.flatMap(([,positions])=>positions));
 const ordinary=[],foreign=[];
 for(const group of sourceGroups){
  if(overlap(group,prior))continue;
  if(group[1].every(p=>pairs.has(p)&&!owned.has(pairs.get(p))))ordinary.push([group[0],group[1].map(p=>pairs.get(p))]);
  else if(group[1].every(differs))foreign.push(group);
 }
 return {ordinary,supplement:foreign.length?compileSupplement(context,local,alternate,foreign):null};
}

module.exports={reviewedManuscriptScope,positionedManuscriptScope,signature};
