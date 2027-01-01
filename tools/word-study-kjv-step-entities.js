'use strict';

const fs=require('node:fs');
const {createHash}=require('node:crypto');
const canon=require('../js/bible/canon');
const {form}=require('./word-study-berean');

const sha256='d595b9163d32a400bb0ef96b27a6de58335a63da840b82531fe9f5e1d16a318c';
const revision='5de0a47f35f0fc13dfe1430d104e5db8a4285f9c';
const bookIds=new Map(canon.sourceBooks('kjv').map(([code,id])=>[code.toLowerCase(),id]));
const normalName=name=>name.toLowerCase().replace(/[’‘]/g,"'").replace(/['’]s$/,'');
const peopleAndPeoples=/^(?:israel|judah|benjamin|reuben|ephraim|levi|naphtali|zebulun|dan|asher|joseph|simeon|issachar|gad|manasseh|canaan|ammon|moab|edom|egypt|cush)$/i;
const cleanName=value=>/^[A-Z][A-Za-z'-]*(?: [A-Z][A-Za-z'-]*){0,3}$/.test(value)?value:null;
const proper=record=>record.language==='greek'?/^N-/.test(record.morphology):/^[HA](?:[^/]+\/)*Np(?:\/|$)/.test(record.morphology);
const namesOf=text=>text.split(/\s*(?:,|;|\bor\b|\bKJV\b:?|\bNIV\b:?|[()[\]|=])\s*/).map(cleanName).filter(Boolean);
const locations={
  'Jerusalem@Gen.14.18-Rev':'The city of Jerusalem in the hill country of Judah.',
  'Assyria@Gen.2.14-Zec':'Assyria, the Mesopotamian region associated with the Tigris River.',
  'Egypt@Gen.12.10-Rev':'The land of Egypt, centered on the Nile Valley.',
  'Babylon@Gen.10.10-Rev':'Babylon, the city or territory in southern Mesopotamia.',
  'Jordan@Gen.13.10-Mrk':'The Jordan River, which runs south through the valley to the Dead Sea.'
};
const people={
  Meshach:'A companion of Daniel during the Babylonian exile.',
  Nebuchadnezzar:'The king of Babylon in the time of Daniel.'
};

function description(kind,entity,fields){
  if(kind==='PLACE'){
    if(locations[entity])return locations[entity];
    const geographic=fields[6]?.trim();
    if(!geographic||/[#<>@?]|^[-_]+$/.test(geographic)||geographic.length>84||!/[a-z]{3}/i.test(geographic))return null;
    if(/^territory of /i.test(geographic))return 'A place in the '+geographic[0].toLowerCase()+geographic.slice(1)+'.';
    if(/^in /i.test(geographic))return 'A place '+geographic[0].toLowerCase()+geographic.slice(1)+'.';
    return 'A place in the area identified as '+geographic.replace(/[.]$/,'')+'.';
  }
  if(kind!=='PERSON')return null;
  const name=entity.split('@')[0];
  if(people[name])return people[name];
  let role=fields[1]?.trim().replace(/ living at the time of .+$/i,'').replace(/ living before .+$/i,'');
  if(!role||/[^a-z '-]/i.test(role)||role.length>30)return null;
  role=role.replace(/^[A-Z]/,letter=>letter.toLowerCase()).replace(/\blevite\b/i,'Levite').replace(/\bdaniel's\b/i,'Daniel’s');
  const parents=fields[2]?.split(' + ').map(person=>person.includes('(?)')?null:cleanName(person.split('@')[0])).filter(Boolean)||[];
  const kindred=/^Tribe of ([A-Za-z-]+)$/.exec(fields[6]||'')?.[1];
  const title=(/^[aeiou]/i.test(role)?'An ':'A ')+role;
  if(name==='Joseph'&&/^jacob's son$/i.test(role))return 'A son of Jacob and Rachel.';
  if(/^jacob's son$/i.test(role))return 'A son of Jacob'+(parents.find(parent=>!['Israel','Jacob'].includes(parent))?' and '+parents.find(parent=>!['Israel','Jacob'].includes(parent)):'')+'.';
  if(parents.length)return title+' identified as a child of '+parents.join(' and ')+(kindred?' from the tribe of '+kindred:'')+'.';
  if(kindred)return title+' from the tribe of '+kindred+'.';
  if(/^(?:man|woman|person|brother|sister|son|daughter)$/.test(role))return null;
  const era=(fields[1]||'').match(/ living at the time of (.+)$/i)?.[1];
  if(!era||/[^a-z ']/i.test(era))return null;
  return title+' from the time of '+(/^the |^Jesus/i.test(era)?era:'the '+era)+'.';
}

function loadEntities(file){
  const input=fs.readFileSync(file);
  if(createHash('sha256').update(input).digest('hex')!==sha256)throw Error('Unverified STEP TIPNR input');
  const byVerse=new Map();
  let kind,entity,definition;
  for(const line of input.toString('utf8').split(/\r?\n/)){
    const fields=line.split('\t');
    const start=/^\$=+\s*(PERSON|PLACE)(?:\(s\))?\s*$/.exec(fields[0]);
    if(start||fields[0].startsWith('$=')){kind=start?.[1];entity=null;continue;}
    if(!kind)continue;
    if(/^[^@=]+@[1-3A-Za-z]+\.\d+\.\d+[^=]*=[HG]\d/.test(fields[0])){
      entity=fields[0].split('=').shift();
      definition=description(kind,entity,fields);
      continue;
    }
    if(!entity||entity.includes('?')||!/^– (?:Named|Spelled|Aramaic|Greek)$/.test(fields[0]))continue;
    const original=/^[HG]\d{4}[A-Za-z]*«([HG]\d{4})[a-z]*=([^<]+)$/u.exec(fields[2]||'');
    if(!original)continue;
    const identity=original[1][0]+Number(original[1].slice(1));
    const variants=new Set(namesOf(fields[3]||'').map(normalName));
    const primary=cleanName(entity.split('@')[0]);
    if(primary&&!variants.size)variants.add(normalName(primary));
    if(!variants.size)continue;
    const native=original[2].split(',').map(word=>word.trim()).filter(Boolean);
    for(const value of fields.slice(4).join(';').split(';')){
      const ref=/^([1-3]?[A-Za-z]{3})\.(\d+)\.(\d+)([a-z])?$/.exec(value.trim());
      if(!ref)continue;
      const book=bookIds.get(ref[1].toLowerCase());
      if(!book||!Number(ref[2])||!Number(ref[3]))continue;
      const coordinate=[book,Number(ref[2]),Number(ref[3])].join(':');
      const known=byVerse.get(coordinate)||[];
      known.push({entity,kind,definition,identity,variants,native,order:ref[4]||null});
      byVerse.set(coordinate,known);
    }
  }
  return {revision,sha256,match(context,records,position,printed){
    const record=records.find(row=>(row.panelTokenIndex??row.tokenIndex)===position);
    if(!record||!proper(record)||record.status!=='authoritative'||record.sameVerseAlternate||record.adjacentReference)return null;
    const coordinate=[context.bookId,context.chapter,context.verse].join(':');
    const source=byVerse.get(coordinate)||[];
    const word=normalName(printed), greek=record.language==='greek';
    const original=form((greek?record.surface:record.surface.split('/').at(-1)),greek?'greek':'hebrew');
    const matched=source.filter(row=>row.identity===record.strongsNumber&&row.variants.has(word)&&
      (row.kind!=='PERSON'||!peopleAndPeoples.test(word)||context.bookId==='genesis')&&
      (greek||row.native.some(shape=>form(shape,'hebrew')===original)));
    const allOwners=new Set(source.filter(row=>row.identity===record.strongsNumber&&row.variants.has(word)).map(row=>row.entity));
    const entities=new Map(matched.map(row=>[row.entity,row]));
    if(entities.size!==1||allOwners.size!==1)return null;
    return [...entities.values()][0];
  }};
}

module.exports={loadEntities};
