'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {run,tokens}=require('./audit-word-study-corpus');
const canon=require('../js/bible/canon');
const destination=path.resolve(__dirname,'../data/word-study/alignment/kjv-reviewed');
const catalogPath='kjv-reviewed';
const key=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const oldBooks=canon.order('kjv').filter(bookId=>canon.book(bookId).testament==='old');
const attachments=new Set(['sequence-affix','sequence-construct','sequence-bound-morpheme']);
const methods=new Set([...attachments,'sequence-scope','sequence-tagged','sequence-repeated','sequence-compound','sequence-particle','sequence-historical','sequence-untagged']);
const clauseAttachments=new Set(['clause-conjunction','clause-subject','clause-object','clause-possession',
  'clause-article','clause-preposition','clause-construct']);
const clauseMethods=new Set([...clauseAttachments,'clause-positioned','clause-historical','clause-compound',
  'clause-particle','clause-untagged']);
const syntaxAttachments=new Set(['syntax-article','syntax-conjunction','syntax-construct','syntax-object','syntax-possession',
  'syntax-preposition','syntax-subject','syntax-tense-auxiliary']);
const syntaxMethods=new Set([...syntaxAttachments,'syntax-lexical','syntax-repeated','syntax-partition',
  'syntax-positioned-subspan','syntax-untagged','syntax-particle','syntax-compound','syntax-complete-phrase',
  'syntax-independent-constituent','syntax-cherith-exact',...clauseMethods]);
const residualAttachments=['residual-typed-attachment','residual-shared-construction','residual-dual-gloss-attachment'];
const residualMethods=new Set([...residualAttachments,'residual-standalone-construction','residual-named-entity',
  'residual-semantic-lexical','residual-semantic-repeat','residual-whole-constituent','residual-dual-gloss-unit']);
const oetAttachments=new Set(['oet-typed-attachment','oet-finite-auxiliary','oet-clause-attachment','oet-construct-attachment','oet-unit-attachment']);
const oetMethods=new Set([...oetAttachments,'oet-positioned-lexical','oet-historical-lexical','oet-repeated-lexical',
  'oet-closed-constituent','oet-closed-unit','oet-clause-standalone','cpb-positioned-lexical']);
const sourceNames=new Set(['step','clear','berean','ult','asv']);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const tuple=row=>[row.surface,row.strongsNumber,row.morphology,row.language];

function verifyEvaluation(byVerse,data,notes){
  for(const [bookId,chapter,verse,english,positions,method,offsets] of data.positives){
    const address=key({bookId,chapter,verse});
    if(!byVerse.get(address)?.some(row=>row.english===english&&row.method===method&&JSON.stringify(row.positions)===JSON.stringify(positions)&&
      (!offsets||JSON.stringify(row.spans)===JSON.stringify(offsets))))
      throw Error('Editorial positive missing at '+address+' '+english);
  }
  for(const [bookId,chapter,verse,english,position] of data.negatives){
    const address=key({bookId,chapter,verse});
    if(byVerse.get(address)?.some(row=>row.english.toLowerCase().split(/\s+/).includes(english.toLowerCase())&&
      (position===null||row.positions.includes(position))))
      throw Error('Editorial exclusion returned at '+address+' '+english);
  }
  const summary={positives:data.positives.length,negatives:data.negatives.length};
  if(notes){
    const noteAt=(bookId,chapter,verse,start)=>notes.some(row=>row.bookId===bookId&&row.chapter===chapter&&row.verse===verse&&row.start===start);
    for(const [b,c,v,start] of data.implicitPositives)assert.ok(noteAt(b,c,v,start),[b,c,v,start].join(':'));
    for(const [b,c,v,start] of data.implicitNegatives)assert.ok(!noteAt(b,c,v,start),[b,c,v,start].join(':'));
    summary.implicitPositives=data.implicitPositives.length;
    summary.implicitNegatives=data.implicitNegatives.length;
  }
  return summary;
}

function verifyProof(proof,sourceNames,positions,accepted,reader,address){
  const owns=(index,position)=>reader[index]&&accepted.some(([spans,owners])=>owners.length===1&&owners[0]===position&&
    spans.some(([a,b])=>a<=reader[index].start&&b>=reader[index].end));
  if(!Array.isArray(proof)||!proof.length||proof.some(({source,indices,terms,anchors,anchor,localOwners})=>
    !sourceNames.has(source)||!indices?.length||indices.some(i=>!Number.isInteger(i)||i<0)||
    terms?.length!==indices.length||terms.some(term=>typeof term!=='string'||!term)||
    ['crosswire','reader'].includes(source)&&indices.some((index,i)=>reader[index]?.term!==terms[i])||
    anchors?.some(([index,donor,position])=>!Number.isInteger(donor)||!owns(index,position))||
    localOwners?.some(([index,position])=>!owns(index,position))||
    anchor&&(!positions.includes(anchor[2])||!owns(anchor[0],anchor[2]))))
    throw Error('Position evidence check failed at '+address);
}

async function build(reviewCatalog,evidence,checkEvaluation=true){
  assert.deepEqual(Object.keys(evidence.books),oldBooks);
  const scalable=evidence.strategy==='scalable';
  const residual=evidence.strategy==='residual';
  const syntax=evidence.strategy==='syntax'||residual||scalable;
  const clause=evidence.strategy==='clause'||syntax;
  const pins=(scalable?require('../docs/shell-104-kjv-review-publication.json'):residual?require('../docs/shell-103-kjv-review-publication.json'):syntax?require('../docs/shell-102-kjv-review-publication.json'):clause?require('../docs/shell-101-kjv-review-publication.json'):
    require('../docs/shell-100-kjv-review-publication.json')).checksums;
  const profileMethods=scalable?oetMethods:residual?residualMethods:syntax?syntaxMethods:clause?clauseMethods:methods;
  const profileAttachments=scalable?oetAttachments:residual?new Set(residualAttachments):syntax?new Set([...syntaxAttachments,...clauseAttachments]):clause?clauseAttachments:attachments;
  const sourcesAllowed=syntax?new Set([...sourceNames,'macula','crosswire',...(residual?['reader','tipnr','ubs']:[]),
    ...(scalable?['reader','oet','ubs','cpb']:[])]):sourceNames;
  const byVerse=Map.groupBy(evidence.candidates,key);
  const evaluation=checkEvaluation?verifyEvaluation(byVerse,scalable?require('../docs/shell-105-kjv-ot-evaluation.json'):residual?require('../docs/shell-104-kjv-ot-evaluation.json'):syntax?require('../docs/shell-103-kjv-ot-evaluation.json'):clause?require('../docs/shell-102-kjv-ot-evaluation.json'):
    require('../docs/shell-101-kjv-ot-evaluation.json'),clause?evidence.notes:null):null;
  const disputes=clause?require('../docs/shell-101-kjv-comparison-disputes.json').conflicts:[];
  const withheld=syntax?require('../docs/shell-102-kjv-circular-anchor-withheld.json').occurrences:[];
  const protectedRows=Map.groupBy([...disputes,...withheld],key);
  if(clause)assert.equal(evidence.protectedCases,247,'Shell 101 disputed scope count');
  if(syntax)assert.equal(evidence.protectedCircularWords,19,'Shell 102 withheld scope count');
  const baseline=scalable?'Shell 104':residual?'Shell 103':syntax?'Shell 102':clause?'Shell 101':'Shell 100';
  const files=new Map();
  for(const [name,expected] of Object.entries(pins)){
    const input=fs.readFileSync(path.join(reviewCatalog,catalogPath,name));
    const canonical=input.toString('utf8').replace(/\r\n/g,'\n');
    if(hash(canonical)!==expected)throw Error('Accepted '+baseline+' shard differs at '+name);
    files.set(name,JSON.parse(canonical));
  }
  const index=files.get('index.json').kjv;
  const stats={methods:{},languages:{},books:{},notes:0};
  for(const {bookId} of evidence.candidates)if(!oldBooks.includes(bookId))throw Error('Unexpected Old Testament address '+bookId);
  const notes=clause?Object.fromEntries(Map.groupBy(evidence.notes,key)):require('../docs/shell-101-kjv-ot-implicit.json');
  for(const address of Object.keys(notes))if(!byVerse.has(address))byVerse.set(address,[]);
  await run({reviewCatalog,kjvBooks:new Set(oldBooks),inspectKjvVerse(context,records,alignment,eligible){
    const address=key(context);
    const candidates=byVerse.get(address);
    if(!candidates)return;
    byVerse.delete(address);
    const {bookId,chapter,verse,verseText}=context;
    const file=bookId+'/'+chapter+'.json';
    const chapterRows=files.get(file)||{};
    const witness=records.map(tuple);
    if(!witness.length||records.some((r,i)=>r.status!=='authoritative'||r.tokenIndex!==i||r.sameVerseAlternate||r.adjacentReference||
      !['hebrew','aramaic'].includes(r.language)))throw Error('Unexpected Reader witness in '+address);
    const row=chapterRows[verse]||[verseText,witness,[],[]];
    assert.equal(row[0],verseText,address);
    assert.deepEqual(row[1],witness,address);
    const accepted=(alignment?.groups||[]).map(group=>[group.english.map(span=>[span.start,span.end]),group.original]);
    const phraseScope=new Set((alignment?.groups||[]).filter(group=>group.completePhrase).map(group=>JSON.stringify(group.original)));
    const verifiedOwners=()=>accepted.filter(([,owners])=>!phraseScope.has(JSON.stringify(owners)));
    const available=new Map(eligible.map(w=>[w.start,w]));
    const reader=clause?tokens(verseText):[];
    const disputes=protectedRows.get(address)||[];
    const protectedScope=(spans,positions)=>disputes.some(dispute=>positions.some(i=>dispute.positions.includes(i))||
      spans.some(([a,b])=>dispute.spans.some(([x,y])=>a<y&&x<b)));
    const covering=(start,end)=>accepted.some(([spans])=>spans.some(([a,b])=>a<end&&start<b));
    for(const candidate of candidates){
      const {spans,positions,method,sources,english,proof}=candidate;
      if(!profileMethods.has(method)||!sources.length||new Set(sources).size!==sources.length||sources.some(source=>!sourcesAllowed.has(source))||
        !spans.length||!positions.length||new Set(positions).size!==positions.length||
        positions.some(i=>!Number.isInteger(i)||!witness[i])||
        spans.some(([a,b],i)=>available.get(a)?.end!==b||(i>0&&spans[i-1][1]>a)||covering(a,b))||
        spans.map(([a,b])=>verseText.slice(a,b)).join(' ')!==english||
        clause&&(protectedScope(spans,positions)||spans.some(([a,b])=>row[3].some(([x,y])=>a<y&&x<b))))
        throw Error('Scope validation failed at '+address+' '+english);
      if(JSON.stringify(positions.map(i=>witness[i]))!==JSON.stringify(candidate.witness))
        throw Error('Native token identity changed at '+address+' '+english);
      if(clause)verifyProof(proof,sourcesAllowed,positions,verifiedOwners(),reader,address);
      const recent=Object.fromEntries(positions.map(i=>[i,accepted.flatMap(([spans,o])=>o.includes(i)?spans:[])]));
      if(profileAttachments.has(method)?
        positions.length!==1||spans.length!==1||!recent[positions[0]].length:
        positions.some(i=>recent[i].length))
        throw Error('Unverified overlap with earlier ownership at '+address+' '+english);
      const wholePhrase=['syntax-complete-phrase','syntax-compound','residual-whole-constituent','oet-closed-constituent'].includes(method);
      const sourceMarker=scalable?(method==='cpb-positioned-lexical'?'ot-cpb':wholePhrase?'ot-oet-phrase':method==='oet-finite-auxiliary'?'ot-oet-tense':'ot-oet'):
        syntax&&!method.startsWith('clause-')?(wholePhrase?'ot-syntax-phrase':
        method==='syntax-tense-auxiliary'?'ot-syntax-tense':method==='residual-named-entity'?'ot-tipnr':
          method.startsWith('residual-semantic-')?'ot-ubs-scope':'ot-syntax'):clause?'ot-clause':'ot-sequence';
      const marker=sourceMarker+(sources.includes('ult')?'-ult':'');
      row[2].push(profileAttachments.has(method)?[spans,positions,marker,null,null,recent]:[spans,positions,marker]);
      accepted.push([spans,positions]);
      if(wholePhrase)phraseScope.add(JSON.stringify(positions));
      for(const [dict,name] of [[stats.methods,method],[stats.languages,witness[positions[0]][3]],[stats.books,bookId]]){
        const count=dict[name]??={groups:0,words:0};
        count.groups++;
        count.words+=spans.length;
      }
    }
    for(const entry of notes[address]||[]){
      const {start,end,word,explanation,morphology,evidence:reference,kind='implicit rendering'}=entry;
      if(!reference||!explanation||available.get(start)?.end!==end||verseText.slice(start,end)!==word||
        covering(start,end)||morphology.some(([i,form,code])=>witness[i]?.[0]!==form||witness[i]?.[2]!==code)||
        clause&&(protectedScope([[start,end]],morphology.map(([i])=>i))||row[3].some(([a,b])=>a<end&&start<b)))
        throw Error('Implicit rendering no longer fits the exact Reader witness at '+address);
      if(!accepted.length)throw Error('Expected valid original-language context for '+address);
      if(clause)verifyProof(reference,sourcesAllowed,morphology.map(([i])=>i),verifiedOwners(),reader,address);
      row[3].push([start,end,kind,explanation]);
      stats.notes++;
    }
    chapterRows[verse]=row;
    files.set(file,chapterRows);
    const verses=(index[bookId]??={})[chapter]??=[];
    if(!verses.includes(verse))verses.push(verse);
    verses.sort((a,b)=>a-b);
  }});
  assert.equal(byVerse.size,0,'Unvisited review coordinates');
  return {files,stats,evaluation};
}

if(require.main===module){
  const [baseline,input,report,mode,snapshot]=process.argv.slice(2);
  if(!baseline||!input||!report||!['--write','--check','--snapshot'].includes(mode))
    throw Error('Expected baseline, audit evidence, manifest and --write, --check or --snapshot <fresh directory>');
  const staging=mode==='--snapshot';
  if(staging&&(!snapshot||fs.existsSync(snapshot)))throw Error('An intermediate snapshot needs a fresh directory');
  const output=staging?path.resolve(snapshot,catalogPath):destination;
  build(baseline,json(input),!staging).then(({files,stats,evaluation})=>{
    const checksums={};
    for(const [relative,row] of files){
      const file=path.join(output,relative),bytes=JSON.stringify(row)+'\n';
      if(mode==='--write'||staging){
        fs.mkdirSync(path.dirname(file),{recursive:true});
        if(!fs.existsSync(file)||fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==bytes)fs.writeFileSync(file,bytes);
      }else if(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==bytes)throw Error('Compiled runtime bytes differ at '+relative);
      checksums[relative]=hash(bytes);
    }
    if(staging){
      const folder=path.resolve(snapshot,'kjv-catalog-route');
      fs.mkdirSync(folder,{recursive:true});
      const route=require('./build-kjv-catalog-route').build(files.get('index.json'));
      fs.writeFileSync(path.join(folder,'index.json'),JSON.stringify(route)+'\n');
    }
    fs.writeFileSync(report,JSON.stringify({stats,evaluation,checksums})+'\n');
    console.log(JSON.stringify({methods:stats.methods,languages:stats.languages,notes:stats.notes,evaluation,files:files.size}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports={build};
