'use strict';
const {readOriginal,readAlignment,positionedVerse,manuscriptMatches}=require('./import-web-alignment'),{forcedPositions,anchoredGroups}=require('./word-study-positional-growth'),{hash}=require('./build-word-study-chapter-packages.cjs');
const caseKey=text=>text.normalize('NFC').replace(/\u2060/g,'').toLowerCase();
function positionedGreek(raw,original,records){
 if(!records.length||records.some((r,i)=>r.language!=='greek'||r.status!=='authoritative'||r.tokenIndex!==i||r.sameVerseAlternate||r.adjacentReference))return null;
 const parsed=readAlignment(raw),witness=readOriginal(original);if(parsed.reason||!witness.length)return null;
 const strict=positionedVerse(parsed.english,parsed,witness);if(strict.alignments)return null;
 if(strict.reason!=='ambiguous original occurrence')return null;
 // The pinned data sometimes declares one occurrence sequence for e.g. Θεοῦ
 // and θεοῦ. Normalize case only; explicit counts, ordinals, Strong, lemma,
 // morphology, one-use ownership and independent native anchors remain checked.
 const positioned=positionedVerse(parsed.english,parsed,witness,{nativeOccurrenceKey:caseKey,allowRepeatedUniqueMilestones:true});if(!positioned.alignments)return null;
 const pairs=forcedPositions(witness,records,(a,b)=>manuscriptMatches(a,b,'greek')),groups=anchoredGroups(positioned.alignments,pairs,witness.length,records.length);if(!groups.length)return null;
 const frame={kind:'explicit-ugt-occurrences-nfc-casefold',sourceFingerprint:hash(witness),targetFingerprint:hash(records),sourceWitness:'unfoldingWord UGNT v0.34',targetWitness:records[0].source,pairs:[...pairs],minimumSharedWitness:0.75,normalization:'NFC plus lowercase; accents, Strong identity, lemma and morphology remain explicit checks',strictFailure:strict.reason,alternateRecordsImported:false};frame.sha256=hash(frame);return{text:parsed.english,groups,frame};
}
module.exports={positionedGreek,caseKey};
