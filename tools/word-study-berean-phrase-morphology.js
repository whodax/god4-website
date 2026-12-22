'use strict';

const {expandedBereanMorphology}=require('./word-study-berean-morphology');

// A publisher lexical analysis may describe its own translation, while the
// installed tag describes the native word. Expand only compatible analyses.
const particles={Prep:'R',Conj:'C',Adv:'D',DirObjM:'To','Adv-NegPrt':'Tn','Pro-r':'Tr',Interrog:'Ti'};
const affixes={
  'Conj-w':['C'],Art:['Td'],'Prep-b':['R'],'Prep-l':['R'],'Prep-k':['R'],'Prep-m':['R'],
  'Prep-b, Art':['Rd'],'Prep-l, Art':['Rd'],'Prep-k, Art':['Rd'],
  'Conj-w, Art':['C','Td'],'Conj-w, Prep-b':['C','R'],'Conj-w, Prep-l':['C','R'],
  'Conj-w, Prep-k':['C','R'],'Conj-w, Prep-m':['C','R']
};
const stems={Qal:'q',QalPass:'Q',Nifal:'N',Piel:'p',Pual:'P',Hifil:'h',Hofal:'H',Hitpael:'t'};
const forms={Perf:'p',Imperf:'i',ConsecImperf:'w',ConjPerf:'q',ConjImperf:'i',Imp:'v',Prtcpl:'r',QalPassPrtcpl:'s',Inf:'c',InfAbs:'a'};

function phraseBereanMorphology(source,record,compound=false){
  if(expandedBereanMorphology(source,record))return true;
  if(!['hebrew','aramaic'].includes(source.language)||source.language!==record.language)return false;
  const fields=source.morph.split(' | ');
  let suffix=/^[123][mfc][sp]$/.test(fields.at(-1))?'/Sp'+fields.pop():'';
  const lexical=fields.pop();
  const prefixCodes=field=>{
    if(Object.hasOwn(affixes,field))return affixes[field];
    if(compound&&/^Conj-w, Prep-[blk], Art$/.test(field))return ['C','Rd'];
    return [];
  };
  if(fields.some(f=>!prefixCodes(f).length))return false;
  const language=source.language==='hebrew'?'H':'A';
  const prefixes=fields.flatMap(prefixCodes);
  const codes=[];
  const push=code=>codes.push(code);
  if(Object.hasOwn(particles,lexical))push(particles[lexical]);
  if(lexical==='Interjection'&&['2009','431','718'].includes(source.id))push('Tm');
  if(lexical==='Adv'&&['369','408','3808','3809'].includes(source.id))push('Tn');
  if(lexical==='Conj'&&['1571','637'].includes(source.id))push('Ta');
  const personal=/^Pro-([123][mfc][sp])$/.exec(lexical);
  if(personal)push('Pp'+personal[1]);
  const demonstrative=/^Pro-([mfc][sp])$/.exec(lexical);
  if(demonstrative)push('Pdx'+demonstrative[1]);
  if(/^N-proper-[mf][sp]$/.test(lexical))push('Np');
  const variant=/^(N|Adj|Number)-([om]?[mfbco])([spd])([cd]?)$/.exec(lexical);
  if(variant){
    const [,part,gender,number,state='']=variant;
    const type=part==='N'?'Nc':part==='Adj'?'Aa':gender.startsWith('o')?'Ao':'Ac';
    const plainGender=gender.replace(/^o(?=.)/,'').replace('c','b');
    if(/^[mfb]$/.test(plainGender)&&(!state||state==='c'||language==='A')){
      push(type+plainGender+number+(state||'a'));
      // Earth, hand and person/life admit both genders in the source
      // tradition. The manuscript spelling, number and state still agree.
      if(part==='N'&&['776','3027','5315','3899'].includes(source.id)&&/^[mf]$/.test(plainGender))
        push(type+'b'+number+(state||'a'));
    }
    if(language==='A'&&state==='d')suffix='/Td'+suffix;
  }
  const verb=/^V-([A-Za-z]+)-([A-Za-z]+)(?:-([123][mfc][sp]|[mfc][spd][cd]?))?$/.exec(lexical);
  if(verb&&Object.hasOwn(stems,verb[1])&&Object.hasOwn(forms,verb[2])){
    const [,stem,form,features='']=verb;
    const nominal=/Prtcpl$/.test(form);
    const person=form==='Imp'?'2'+features:features;
    if(language==='A'&&/d$/.test(features)&&nominal)suffix='/Td'+suffix;
    const detail=nominal&&/^[mfc][spd][cd]?$/.test(features)?features+(/[cd]$/.test(features)?'':'a'):
      /^Inf(?:Abs)?$/.test(form)&&!features?'':/^[123][mfc][sp]$/.test(person)?person:null;
    if(detail!==null){
      const code=(language==='A'&&form==='QalPassPrtcpl'&&stem==='Qal'?'Q':stems[stem])+forms[form];
      push('V'+code+detail);
    }
  }
  return codes.some(code=>language+prefixes.concat(code).join('/')+suffix===record.morphology);
}

module.exports={phraseBereanMorphology};
