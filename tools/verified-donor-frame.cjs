'use strict';
const {hash}=require('./build-word-study-chapter-packages.cjs'),{forcedPositions,anchoredGroups}=require('./word-study-positional-growth'),{form}=require('./word-study-berean');
// Reuse common primary Greek words as evidence; never import alternate records or
// relabel the recipient's witness. Both complete identities and the mapping persist.
function sharedGreekFrame(records,target,groups){
 if(!records.length||!target.length||target.some((r,i)=>r.language!=='greek'||r.status!=='authoritative'||r.tokenIndex!==i||r.sameVerseAlternate||r.adjacentReference||r.hebrewAlternate))return null;
 const primary=[];for(const[i,r]of records.entries()){if(r.language!=='greek'||r.status!=='authoritative'||r.tokenIndex!==i||(r.panelTokenIndex??i)!==i||r.sameVerseAlternate||r.adjacentReference||r.hebrewAlternate)break;primary.push(r);}
 if(!primary.length)return null;
 const pairs=forcedPositions(primary,target,(a,b)=>a.strongsNumber===b.strongsNumber&&a.morphology===b.morphology&&form(a.surface,'greek')===form(b.surface,'greek')&&(a.lemma||'').normalize('NFC')===(b.lemma||'').normalize('NFC'));
 if(!pairs.size)return null;
 const selected=groups.filter(g=>g.original.every(p=>p<primary.length)).map(g=>[g.english.map(s=>[s.start,s.end]),g.original]);
 const mapped=anchoredGroups(selected,pairs,primary.length,target.length);if(!mapped.length)return null;
 const frame={kind:'forced-primary-greek-native-frame',sourceFingerprint:hash(primary),targetFingerprint:hash(target),sourceRecordCount:primary.length,sourceWitness:primary[0].source,targetWitness:target[0].source,pairs:[...pairs],minimumSharedWitness:0.75,lemmaSurfaceStrongAndMorphologyMatch:true,alternateRecordsImported:false};frame.sha256=hash(frame);
 return {groups:mapped.map(([spans,original])=>({english:spans.map(([start,end])=>({start,end})),original})),frame};
}
module.exports={sharedGreekFrame};
