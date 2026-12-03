'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {runtime,run}=require('./audit-word-study-corpus');
const {loadEvidence,matchEnglish,mostSpecific,contextualWording}=require('./word-study-kjv-ubs-senses');
const {loadEntities}=require('./word-study-kjv-step-entities');
const {readSource:readOet}=require('./word-study-kjv-ot-oet');
const {chooseOetSense}=require('./word-study-kjv-oet-senses');
const canon=require('../js/bible/canon');

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const germanic=/^[a-z]/;
const orderedBooks=canon.order('kjv');

function makeFilter(occurrences){
  const bits=2**Math.ceil(Math.log2(Math.max(1024,occurrences.length*8)));
  const buffer=Buffer.alloc(bits/8),mask=bits-1;
  for(const key of occurrences){
    let hash=2166136261,stride=5381;
    for(let i=0;i<key.length;i++){
      const unit=key.charCodeAt(i);
      hash=Math.imul(hash^unit,16777619);
      stride=Math.imul(stride,33)^unit;
    }
    stride|=1;
    for(const position of [hash&mask,(hash+stride)&mask,(hash+Math.imul(stride,2))&mask])buffer[position>>3]|=1<<(position&7);
  }
  return buffer.toString('base64');
}

function acceptedContext(catalog,chosen,groups,occurrences){
  const release=require('../docs/shell-104-kjv-context-publication.json');
  for(const [relative,expected] of Object.entries(release.checksums)){
    if(relative==='index.json')continue;
    const [book,chapter]=relative.slice(0,-5).split('/');
    if(!chosen.has(book))continue;
    const bytes=fs.readFileSync(path.join(catalog,relative),'utf8').replace(/\r\n/g,'\n');
    assert.equal(hash(bytes),expected,'Accepted contextual file '+relative);
    const {senses,verses}=JSON.parse(bytes);
    groups.set(book+'/'+chapter,{senses,verses,keys:new Map(senses.map((row,i)=>[row.join('|'),i]))});
    for(const [verse,rows] of Object.entries(verses))for(const [start] of rows)occurrences.push([book,chapter,verse,start].join(':'));
  }
}

async function build({ubs,syntax,greek,baseline,reviewCatalog,section,output,reportFile,check,tipnr,positionedDomains=false,oetPath}){
  const engine=runtime(null,reviewCatalog), original=runtime(fs.readFileSync(path.join(baseline,'alignment.js'),'utf8'),baseline);
  const source=loadEvidence(ubs,syntax,greek,{positionedDomains});
  const entities=tipnr?loadEntities(tipnr):null;
  const oet=oetPath?readOet(oetPath):null;
  const groups=new Map(), summaries={}, samples=new Map(), occurrences=[], totals={matched:0,old:0,new:0,ubs:0,step:0,...(oet&&{oet:0})};
  const chosen=new Set(orderedBooks.filter(book=>section==='all'||canon.book(book).testament===section));
  if(positionedDomains)acceptedContext(path.join(baseline,'kjv-context'),chosen,groups,occurrences);
  const preserved=occurrences.length, preceding=new Set(occurrences), proofs={};
  await run({reviewCatalog,kjvBooks:chosen,inspectKjvVerse(context,records,alignment,eligible){
    const {bookId,chapter,verse,verseText}=context;
    const witness=source.forVerse(context,records);
    if(!witness.size&&!entities&&!oet||alignment?.status!=='available')return;
    const oetVerse=oet&&records[0]?.language!=='greek'?oet.forVerse(context,records):null;
    const anchors=new Map(), byOwner=new Map();
    for(const group of alignment.groups){
      if(group.original.length!==1||group.completePhrase||group.grammatical)continue;
      const [position]=group.original;
      if(!witness.has(position)&&!entities&&!oetVerse)continue;
      for(const {start,end} of group.english){
        const prior=byOwner.get(start)||[];
        prior.push({end,position});
        byOwner.set(start,prior);
      }
      const r=records.find(r=>(r.panelTokenIndex??r.tokenIndex)===position);
      if(r)anchors.set(position,r);
    }
    const numbered=bookId+'/'+chapter;
    for(const word of eligible){
      if(!/^[a-z][a-z'-]{2,}$/i.test(word.displayWord)||!germanic.test(word.term))continue;
      const address=[bookId,chapter,verse,word.start].join(':');
      if(preceding.has(address))continue;
      const scope=byOwner.get(word.start);
      if(scope?.length!==1||scope[0].end!==word.end)continue;
      const {position}=scope[0], record=anchors.get(position);
      const study={...context,displayWord:word.displayWord,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true};
      if(engine.contextualOwner&&engine.contextualOwner(study,records,alignment)?.position!==position)continue;
      let sense=mostSpecific((witness.get(position)||[]).filter(row=>matchEnglish(word.term,row,record)));
      let definition=sense&&contextualWording(sense,word,context), origin='ubs';
      if(!definition&&/^[A-Z]/.test(word.displayWord)){
        const entity=entities?.match(context,records,position,word.displayWord);
        if(entity?.definition){
          sense={code:'step-'+entity.entity,part:'proper noun',glosses:[...entity.variants],ordinal:entity.order,morpheme:1};
          definition=entity.definition;
          origin='step';
        }
      }
      if(!definition&&oetVerse&&!witness.get(position)?.length){
        const chosen=chooseOetSense(word,record,context,position,oetVerse,source);
        if(chosen){
          sense=chosen;
          definition=chosen.definition;
          origin=chosen.code.startsWith('oet-ubs-')?'ubs':'oet';
        }
      }
      if(!definition)continue;
      if((original.contextualDefinition(study,records,alignment)||original.contextualGrammar(study,records,alignment))||
        engine.contextualDefinition(study,records,alignment)||engine.contextualGrammar(study,records,alignment))continue;
      const group=groups.get(numbered)||{senses:[],verses:{},keys:new Map()};
      groups.set(numbered,group);
      const row=[sense.code,sense.part,definition,record.strongsNumber,record.language,record.morphology];
      const key=row.join('|');
      if(!group.keys.has(key)){
        group.keys.set(key,group.senses.length);
        group.senses.push(row);
      }
      const thisVerse=group.verses[verse]??=[];
      thisVerse.push([word.start,word.end-word.start,position,group.keys.get(key)]);
      occurrences.push(address);
      const name=canon.book(bookId).testament;
      summaries[bookId]=(summaries[bookId]||0)+1;
      totals[name]++;
      totals[origin]++;
      totals.matched++;
      const signature=[bookId,chapter,verse,word.start,record.strongsNumber,sense.code].join(':');
      const rank=hash((positionedDomains?'god4-105-positioned-domains':'god4-104-ubs-senses')+'\0'+signature);
      const bucket=[record.language,sense.part].join(':');
      const list=samples.get(bucket)||[];
      list.push({rank,bookId,chapter,verse,word:word.displayWord,offset:[word.start,word.end],snippet:verseText,
        native:[position,record.surface,record.strongsNumber,record.morphology],source:[sense.code,sense.ordinal,sense.morpheme],
        glosses:sense.glosses,definition,...(sense.positionEvidence&&{positionEvidence:sense.positionEvidence})});
      list.sort((a,b)=>a.rank.localeCompare(b.rank));
      samples.set(bucket,list.slice(0,4));
      if(positionedDomains){
        const proof=sense.positionEvidence?.kind||origin+'-verse-reference';
        proofs[proof]=(proofs[proof]||0)+1;
      }
    }
  }});
  const checksums={},index={};
  for(const [chapter,{senses,verses}] of groups){
    const bytes=JSON.stringify({senses,verses})+'\n', filename=path.join(output,chapter+'.json');
    checksums[chapter+'.json']=hash(bytes);
    const [book,number]=chapter.split('/');
    (index[book]??={})[number]=Object.keys(verses).map(Number);
    if(check)assert.equal(fs.readFileSync(filename,'utf8').replace(/\r\n/g,'\n'),bytes,filename);
    else{
      fs.mkdirSync(path.dirname(filename),{recursive:true});
      fs.writeFileSync(filename,bytes);
    }
  }
  const filter=makeFilter(occurrences),filename=path.join(output,'index.json'),bytes=JSON.stringify({filter})+'\n';
  checksums['index.json']=hash(bytes);
  if(check)assert.equal(fs.readFileSync(filename,'utf8').replace(/\r\n/g,'\n'),bytes,filename);
  else {fs.mkdirSync(output,{recursive:true});fs.writeFileSync(filename,bytes);}
  const report={sources:{ubs:source.manifest.revision,...(entities&&{tipnr:{revision:entities.revision,sha256:entities.sha256}}),
    ...(oet&&{oet:{revision:oet.revision,version:oet.version}})},sourceStats:source.stats,totals,books:summaries,index,checksums,
    heldOut:Object.fromEntries(samples),totalBytes:Object.keys(checksums).reduce((n,key)=>n+fs.statSync(path.join(output,key)).size,0),
    ...(positionedDomains&&{preserved,proofs})};
  fs.writeFileSync(reportFile,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({totals,sourceStats:source.stats,chapters:groups.size,bytes:report.totalBytes}));
  return report;
}

if(require.main===module){
  const [ubs,syntax,greek,baseline,reviewCatalog,output,reportFile,section='all',tipnr,oetPath]=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
  if(!reportFile||!['all','old','new'].includes(section))throw Error('Expected UBS data, MACULA Hebrew, MACULA Greek, baseline, catalog, output, report and optional section');
  build({ubs,syntax,greek:greek==='-'?null:greek,baseline,reviewCatalog,output,reportFile,section,tipnr,
    check:process.argv.includes('--check'),positionedDomains:process.argv.includes('--positioned-domains'),oetPath}).catch(error=>{console.error(error);process.exitCode=1;});
}

module.exports={build,makeFilter};
