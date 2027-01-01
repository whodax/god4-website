'use strict';

const {nativeTuple,wholeWordGroups}=require('./word-study-extension-evidence');
const {pins}=require('./audit-scrivener-witness');
const fold=word=>word.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/\u03c2/g,'\u03c3');

function greekLabels(record,expected){
  const form=fold(record.surface);
  if(expected==='ADV'&&record.morphology==='PREP'&&
    ((record.strongsNumber==='G561'&&form==='απεναντι')||(record.strongsNumber==='G1799'&&form==='ενωπιον'))) return true;
  if(record.strongsNumber!=='G756') return false;
  return (form==='ηρξατο'&&expected==='V-ADI-3S'&&record.morphology==='V-AMI-3S')||
    (form==='ηρξαντο'&&expected==='V-ADI-3P'&&record.morphology==='V-AMI-3P');
}

// Scrivener 1894 and the independent verse parsing document this clause at
// 1 John 2:23. The English conjunction "but" is marked supplied.
const clause='he that acknowledgeth the Son hath the Father also';
const tail=[
  ['ο','G3588','T-NSM'],['ομολογων','G3670','V-PAP-NSM'],
  ['τον','G3588','T-ASM'],['υιον','G5207','N-ASM'],['και','G2532','CONJ'],
  ['τον','G3588','T-ASM'],['πατερα','G3962','N-ASM'],['εχει','G2192','V-PAI-3S']
];

function reviewedSupplement(context,local,alternate,prior){
  if(context.translationId!=='kjv'||context.bookId!=='1-john'||context.chapter!==2||context.verse!==23||
    !context.verseText.endsWith('[[but] '+clause+'].')||local.length!==9||alternate?.length!==17) return null;
  const equal=(record,expected)=>JSON.stringify([fold(record.surface),record.strongsNumber,record.morphology])===JSON.stringify(expected);
  if(!local.every((record,i)=>equal(record,[fold(alternate[i].surface),alternate[i].strongsNumber,alternate[i].morphology]))||
    !tail.every((tuple,i)=>equal(alternate[i+9],tuple))||
    new Set(prior.flatMap(([,positions])=>positions)).size!==local.length) return null;
  const start=context.verseText.indexOf(clause);
  const groups=[
    [[[start,start+21]],[9,10]],
    [[[start+22,start+29]],[11,12]],
    [[[start+30,start+34]],[16]],
    [[[start+35,start+45]],[14,15]],
    [[[start+46,start+50]],[13]]
  ];
  if(groups.map(([spans])=>spans.map(([a,b])=>context.verseText.slice(a,b)).join('')).join(' ')!==clause||
    wholeWordGroups(context.verseText,groups).length!==groups.length||
    prior.some(([spans])=>spans.some(([,end])=>end>start))) return null;
  return {text:context.verseText,revision:pins.revision,local:local.map(nativeTuple),tail:alternate.slice(9).map(nativeTuple),groups};
}

module.exports={greekLabels,reviewedSupplement};
