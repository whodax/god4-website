'use strict';

const {hebrewGloss}=require('./word-study-kjv-hebrew-grammar');
const {projectKjvHistoricalSpelling}=require('./word-study-kjv-corpus-completion');

// These equivalences compare complete lexical cores in independently
// positioned glosses. Their context is evaluated before any surrounding
// English grammar can be attached to the same native record.
const families={
  H1121:[['children','sons','descendants','people']],
  H1697:[['word','message'],['words','messages']],
  H2233:[['seed','offspring','descendants']],
  H2416:[['living creature','animal'],['living creatures','animals']],
  H3427:[['dwell','live'],['dwells','lives'],['dwelt','lived'],['dwelling','living']],
  H4172:[['fear','terror']],
  H4687:[['commandment','command'],['commandments','commands']],
  H5315:[['soul','self'],['souls','persons']],
  H6485:[['numbered','enrolled'],['number','enroll'],['numbering','enrolling']],
  H6944:[['holiness','sanctity']],
  H7227:[['many','numerous']],
  H8085:[['hearken','listen'],['hearkens','listens'],['hearkened','listened'],['hearkening','listening']],
  H8451:[['law','instruction']]
};

function expansionGloss(phrase,record){
  const ordinary=hebrewGloss(phrase,record);
  if(record.strongsNumber==='H1121'&&!/(?:^H|\/)Ncmpc(?:\/|$)/.test(record.morphology))return ordinary;
  return families[record.strongsNumber]?.find(family=>family.includes(ordinary))?.[0]||ordinary;
}

function positionedDivineName(text,parsed,step,records,prior,screen){
  if(!parsed||parsed.reason||!step)return [];
  let sourceText=parsed.text;
  const names=[];
  for(const tag of parsed.tags){
    if(tag.hebrewIds.length!==1||tag.hebrewIds[0]!=='H3068'||tag.start>=tag.end)continue;
    const hits=[...parsed.text.slice(tag.start,tag.end).matchAll(/\b(?:Lord|LORD)\b/g)];
    if(hits.length!==1)continue;
    const start=tag.start+hits[0].index,end=start+4;
    sourceText=sourceText.slice(0,start)+'LORD'+sourceText.slice(end);
    names.push([start,end]);
  }
  const installed=records.filter(record=>record.strongsNumber==='H3068');
  if(!names.length||names.length!==installed.length||[...text.matchAll(/\bLORD\b/g)].length!==names.length)return [];
  const supported=new Set(step.groups.flatMap(([spans,positions])=>{
    if(positions.length!==1)return [];
    const [position]=positions,record=records[position];
    const gloss=spans.map(([start,end])=>step.text.slice(start,end)).join(' ');
    return record?.status==='authoritative'&&record.tokenIndex===position&&record.strongsNumber==='H3068'&&
      /^H(?:[^/]+\/)*Np(?:\/|$)/.test(record.morphology)&&/\bYahweh\b/.test(gloss)?[position]:[];
  }));
  if(supported.size!==installed.length)return [];
  return names.flatMap(span=>{
    const projected=projectKjvHistoricalSpelling(sourceText,text,[[[span],[0]]])[0];
    if(!projected)return [];
    const [[start,end]]=projected[0];
    if(text.slice(start,end)!=='LORD')return [];
    // A repeated title needs independently verified neighbors on both
    // sides. A uniquely positioned name in both witnesses needs no tie-break.
    let candidates=installed;
    if(installed.length>1){
      const left=prior.filter(([spans,owners])=>spans.at(-1)[1]<=start&&owners.every(position=>records[position]));
      const right=prior.filter(([spans,owners])=>spans[0][0]>=end&&owners.every(position=>records[position]));
      const before=left.sort((a,b)=>b[0].at(-1)[1]-a[0].at(-1)[1])[0];
      const after=right.sort((a,b)=>a[0][0][0]-b[0][0][0])[0];
      if(!before||!after)return [];
      candidates=installed.filter(record=>Math.max(...before[1])<record.tokenIndex&&record.tokenIndex<Math.min(...after[1]));
    }
    if(candidates.length!==1){
      screen?.('repeated divine name lacks unique native position');
      return [];
    }
    return [{group:[[[start,end]],[candidates[0].tokenIndex]],method:'kjv-positioned-divine-name'}];
  });
}

module.exports={expansionGloss,positionedDivineName};
