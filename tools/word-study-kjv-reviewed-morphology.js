'use strict';
const {reviewedKjvGroups}=require('./word-study-kjv-completion');
function reviewedMorphology(context,records,prior,rules){
 const row=rules[[context.bookId,context.chapter,context.verse].join(':')];
 let candidates=reviewedKjvGroups(context,records,prior,rules);
 if(!row)return {candidates};
 if((row.join||row.remove)&&candidates.length!==row.groups.length)return {candidates:[]};
 if(row.join){
  const used=new Set(),merged=[];
  for(const indexes of row.join){
   if(!indexes.length||indexes.some(i=>used.has(i)||!candidates[i]))return {candidates:[]};
   const entries=indexes.map(i=>candidates[i]),positions=entries[0].group[1];
   if(entries.some(c=>JSON.stringify(c.group[1])!==JSON.stringify(positions)))return {candidates:[]};
   indexes.forEach(i=>used.add(i));
   merged.push({...entries[0],group:[entries.flatMap(c=>c.group[0]).sort((a,b)=>a[0]-b[0]),positions],shared:entries.some(c=>c.shared)});
  }
  candidates=candidates.filter((_,i)=>!used.has(i)).concat(merged);
 }
 if(row.remove){
  if(row.remove.some(old=>!prior.some(g=>JSON.stringify(g)===JSON.stringify(old))))return {candidates:[]};
  return {candidates:[],repair:{groups:candidates.map(c=>c.group),shared:candidates.map(c=>c.shared),remove:row.remove}};
 }
 return {candidates};
}
module.exports={reviewedMorphology};
