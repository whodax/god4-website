'use strict';

const {createHash}=require('node:crypto');
const {wholeWordGroups}=require('./word-study-extension-evidence');

const scope={
  'hebrews:3:7':{
    english:'5b8ebe422254a570ec48bba9b436fda79f1e32237e0026f8ac21110867d55421',
    witness:'0a7c710223399dbe95b4bc0f4341cac9c0ee6b2e9dfb50f11931015f263040ff',
    evidence:['https://biblehub.com/interlinear/hebrews/3-7.htm','https://classic.net.bible.org/verse.php?book=Heb&chapter=3&verse=7'],
    groups:[['says',[2]],['Today',[7]]]
  },
  'mark:4:3':{
    english:'a226de6db2948e67cbc4ae901045291e244d4ad875924731c130d1aeb884dd36',
    witness:'faa5ca979eda3a1df585845cdc0ec18353ca240f339fc06c3ce80d87c1ab8853',
    evidence:['https://biblehub.com/interlinear/mark/4-3.htm'],
    groups:[['Listen',[0]]]
  },
  'mark:5:36':{
    english:'f9c046587c1c5bb23c1085b03ed2e58bf7b39f30155221ff6cc23f3d4926ea9b',
    witness:'fa3e8dcf7579277e17be1e93ca79042b232cc5ce7863b19a45bdddcf3fb4c381',
    evidence:['https://www.openbible.com/text/mark/5-36.htm'],
    groups:[['Don\u2019t be afraid',[11,12]]]
  },
  'romans:12:1':{
    english:'c66f67849334efd730ebe76480b5023b712f6d746d57af21986a593edcca05ee',
    witness:'a2476b989b7eaad50aafc02868ef7c973956b3df6214755646aa2ecf43efeaec',
    evidence:['https://biblehub.com/interlinear/romans/12-1.htm'],
    groups:[['brothers',[3]]]
  }
};
const sha=value=>createHash('sha256').update(value).digest('hex');

function priorityGroups({translationId,bookId,chapter,verse,verseText},records){
  const row=scope[[bookId,chapter,verse].join(':')];
  if(translationId!=='web'||!row||sha(verseText)!==row.english||
    records.some((r,index)=>r.language!=='greek'||r.tokenIndex!==index||r.status!=='authoritative')||
    sha(JSON.stringify(records.map(r=>[r.tokenIndex,r.surface,r.strongsNumber,r.morphology])))!==row.witness) return [];
  const groups=row.groups.flatMap(([phrase,positions])=>{
    const start=verseText.indexOf(phrase);
    return start>=0&&start===verseText.lastIndexOf(phrase)&&positions.every(i=>records[i])?
      [[[[start,start+phrase.length]],positions]]:[];
  });
  return wholeWordGroups(verseText,groups);
}

module.exports={scope,priorityGroups};
