'use strict';

const {morphology}=require('./word-study-berean');
// Translate only enumerated publisher features. Every feature of the resulting
// code must equal the installed analysis; unsupported labels remain withheld.
function expandedBereanMorphology(source,record,extended=true){
 if(morphology(source,record,extended))return true;
 if(source.language!=='hebrew'||record.language!=='hebrew')return false;
 const fields=source.morph.split(' | ');
 const ending=/^[123][mfc][sp]$/.test(fields.at(-1))?'/Sp'+fields.pop():'';
 const lexical=fields.pop();
 const affixes={'Conj-w':'C','Art':'Td','Prep-b':'R','Prep-l':'R','Prep-k':'R','Prep-m':'R','Prep-b, Art':'Rd','Prep-l, Art':'Rd','Prep-k, Art':'Rd'};
 if(fields.some(f=>!Object.hasOwn(affixes,f)))return false;
 const prefix='H'+fields.map(f=>affixes[f]+'/').join('');
 let base;
 const noun=/^N-([mfc])([spd])(c?)$/.exec(lexical);
 if(noun)base='Nc'+(noun[1]==='c'?'b':noun[1])+noun[2]+(noun[3]||'a');
 else if(/^N-proper-[mf][sp]$/.test(lexical))base='Np';
 const adjective=/^(Adj|Number)-([mfc])([spd])(c?)$/.exec(lexical);
 if(adjective)base=(adjective[1]==='Adj'?'Aa':'Ac')+(adjective[2]==='c'?'b':adjective[2])+adjective[3]+(adjective[4]||'a');
 const verb=/^V-(Qal|QalPass|Nifal|Piel|Pual|Hifil|Hofal|Hitpael)-(Perf|Imperf|ConsecImperf|ConjPerf|ConjImperf|Imp|Prtcpl|QalPassPrtcpl|Inf|InfAbs)(?:-([123][mfc][sp]|[mfc][spd]c?))?$/.exec(lexical);
 if(verb){
  const stem={Qal:'q',QalPass:'Q',Nifal:'N',Piel:'p',Pual:'P',Hifil:'h',Hofal:'H',Hitpael:'t'}[verb[1]];
  const type={Perf:'p',Imperf:'i',ConsecImperf:'w',ConjPerf:'q',ConjImperf:'i',Imp:'v',Prtcpl:'r',QalPassPrtcpl:'s',Inf:'c',InfAbs:'a'}[verb[2]];
  let features=verb[3]||'';
  if(verb[2]==='Imp')features='2'+features;
  if(/Prtcpl$/.test(verb[2]))features=features.endsWith('c')?features:features+'a';
  if(/Inf/.test(verb[2])?features!=='' : /Prtcpl$/.test(verb[2])?!/^[mfc][spd][ac]$/.test(features):!/[123][mfc][sp]/.test(features))return false;
  base='V'+stem+type+features;
 }
 return Boolean(base&&prefix+base+ending===record.morphology);
}
module.exports={expandedBereanMorphology};
