'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {form}=require('./word-study-berean');
const {forcedPositions,anchoredGroups}=require('./word-study-positional-growth');
const {greekFormsCompatible}=require('./word-study-kjv-greek-forms');
const {stepFeatures,stepScope}=require('./word-study-kjv-step-scopes');

const files={
  'Gen-Deu':'7763ef367bb0e6e1c1a95fb9b652e1d611b2481827611433e82abbf229216d70',
  'Jos-Est':'b79add01a8c95673e31ec3ab8ad86183d2312cd96421ddf21f3d1f74377526a7',
  'Job-Sng':'e0416880bb78f46715bb17ce526b623c3051da0ef83f7bf83beaad350e6272e8',
  'Isa-Mal':'d5a609f5a4b9f7757a2615e55877b07f9f6931a8afccef012c0b4bf662caf540'
};
const greekFiles={
  'Mat-Jhn':'d4c0c820fdf9f2b450c9f96ce6103d6875028affd2e44094d753f1329ca1fd85',
  'Act-Rev':'122040eeeaeba50d6abbf67b39cacaff687211bda69b080e5d53927c830d9968'
};
const pin={
  editions:['TAHOT','TAGNT'],revision:'5de0a47f35f0fc13dfe1430d104e5db8a4285f9c',
  source:'https://github.com/STEPBible/STEPBible-Data',attribution:'STEP Bible, based on work at Tyndale House Cambridge',
  license:'CC BY 4.0',files,greekFiles
};
const usfmNames={
  Gen:'GEN',Exo:'EXO',Lev:'LEV',Num:'NUM',Deu:'DEU',Jos:'JOS',Jdg:'JDG',Rut:'RUT',
  '1Sa':'1SA','2Sa':'2SA','1Ki':'1KI','2Ki':'2KI','1Ch':'1CH','2Ch':'2CH',Ezr:'EZR',Neh:'NEH',Est:'EST',
  Job:'JOB',Psa:'PSA',Pro:'PRO',Ecc:'ECC',Sng:'SNG',Isa:'ISA',Jer:'JER',Lam:'LAM',Ezk:'EZK',Dan:'DAN',
  Hos:'HOS',Jol:'JOL',Amo:'AMO',Oba:'OBA',Jon:'JON',Mic:'MIC',Nam:'NAM',Hab:'HAB',Zep:'ZEP',Hag:'HAG',Zec:'ZEC',Mal:'MAL'
};
const osisNames={Mat:'Matt',Mrk:'Mark',Luk:'Luke',Jhn:'John',Act:'Acts','1Co':'1Cor','2Co':'2Cor',
  Php:'Phil','1Th':'1Thess','2Th':'2Thess','1Ti':'1Tim','2Ti':'2Tim',Tit:'Titus',Phm:'Phlm','1Pe':'1Pet',
  '2Pe':'2Pet','1Jn':'1John','2Jn':'2John','3Jn':'3John',Jud:'Jude'};

function read(directory,name,expected){
  const content=fs.readFileSync(path.join(directory,name),'utf8').replaceAll('\r\n','\n');
  if(createHash('sha256').update(content).digest('hex')!==expected)throw Error('STEP Bible checksum mismatch: '+name);
  return content.split('\n');
}

function load(directory){
  if(!directory)throw Error('Shell 96 requires the pinned STEP Bible TAHOT directory');
  const books=new Map();
  for(const [range,expected] of Object.entries(files)){
    const name='TAHOT '+range+' - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt';
    for(const line of read(directory,name,expected)){
      const [ref,surface,,gloss,,morphology,,,identity]=line.split('\t',9);
      const match=/^([123A-Za-z]+)\.(\d+)\.(\d+)#(\d+)=L$/.exec(ref);
      if(!match)continue;
      const [,book,chapter,verse,position]=match,usfm=usfmNames[book];
      if(!usfm)throw Error('Unrecognized STEP Bible book '+book);
      if(!books.has(usfm))books.set(usfm,new Map());
      const key=chapter+':'+verse,verses=books.get(usfm);
      if(!verses.has(key))verses.set(key,[]);
      verses.get(key).push({
        position:Number(position),form:form(surface.split('\\')[0],'hebrew'),morphology,
        identity:identity?.match(/^H(\d{4})(?:[A-Z]|_|$)/)?.[1],
        gloss:gloss.replace(/\/\s*/g,' ').trim()
      });
    }
  }
  return books;
}

function loadGreek(directory){
  const verses=new Map();
  for(const [range,expected] of Object.entries(greekFiles)){
    const name='TAGNT '+range+' - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt';
    for(const line of read(directory,name,expected)){
      const [ref,surface,gloss,morph,,editions]=line.split('\t',6);
      const match=/^([123A-Za-z]+\.\d+\.\d+)#(\d+)=/.exec(ref);
      if(!match)continue;
      const coordinate=match[1].replace(/^[^.]+/,book=>osisNames[book]||book);
      if(!verses.has(coordinate))verses.set(coordinate,[]);
      const parsed=/^G(\d{4})[A-Z]?=([A-Z0-9-]+)$/.exec(morph);
      const columns=editions?.split('+')||[];
      verses.get(coordinate).push({position:Number(match[2]),gloss,
        form:form(surface.split(' ')[0].replace(/[^\p{Script=Greek}\p{Mark}]/gu,''),'greek'),
        identity:parsed?.[1],morphology:parsed?.[2],supported:columns.includes('Byz')||columns.includes('TR')});
    }
  }
  return verses;
}

function positionedStepGreek(rows,records,screen){
  if(!rows?.length||rows.some((row,i)=>row.position!==i+1))return null;
  const comparable=(a,b)=>a.supported&&a.identity&&'G'+Number(a.identity)===b.strongsNumber&&
    a.form===form(b.surface,b.language);
  const pairs=forcedPositions(rows,records,comparable);
  if(!pairs.size)return null;
  let text='';
  const groups=[];
  for(const [i,row] of rows.entries()){
    if(text)text+=' ';
    const start=text.length;
    if(!/^[\p{L}\d]+(?:[ '\u2019-][\p{L}\d]+)*$/u.test(row.gloss)){
      text+='[unavailable]';
      continue;
    }
    text+=row.gloss;
    const position=pairs.get(i);
    if(position===undefined)continue;
    if(!greekFormsCompatible(records[position],row.morphology)){
      screen('STEP Bible Greek surface agrees but morphology differs');
      continue;
    }
    groups.push([[[start,text.length]],[i]]);
  }
  return {text,groups:anchoredGroups(groups,pairs,rows.length,records.length)};
}

function positionedStep(rows,records,screen,extended=false,contextualParticles=false){
  if(!rows?.length||rows.some((row,i)=>row.position!==i+1)||records.some((r,i)=>
    r.status!=='authoritative'||r.tokenIndex!==i))return null;
  const pairs=forcedPositions(rows,records,(a,b)=>a.identity&&'H'+Number(a.identity)===b.strongsNumber&&
    a.form===form(b.surface,b.language));
  if(!pairs.size)return null;
  let text='';
  const groups=[];
  const recovered=new Map();
  for(const [i,row] of rows.entries()){
    if(text)text+=' ';
    const position=pairs.get(i),record=records[position];
    const start=text.length,gloss=extended&&record?stepScope(row,record):row.gloss;
    if(!gloss||!/^[\p{L}\d]+(?:[ '\u2019-][\p{L}\d]+)*$/u.test(gloss)){
      text+='[unavailable]';
      continue;
    }
    text+=gloss;
    if(!record)continue;
    const morph=row.morphology.replace(/^([HA])c\//,'$1C/');
    if(morph!==record.morphology){
      const compatible=extended&&stepFeatures(morph,record,contextualParticles,gloss);
      if(!compatible){
        screen('STEP Bible native surface agrees but morphology differs');
        continue;
      }
      recovered.set(position,compatible);
      screen(compatible+' decoded');
    }
    if(extended&&gloss!==row.gloss){
      recovered.set(position,recovered.get(position)||'STEP Bible segmented gloss');
      screen('STEP Bible segmented gloss normalized');
    }
    groups.push([[[start,text.length]],[i]]);
  }
  return {text,groups:anchoredGroups(groups,pairs,rows.length,records.length),...(extended?{recovered}:{})};
}

module.exports={load,loadGreek,pin,positionedStep,positionedStepGreek};
