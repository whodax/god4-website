'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {gzipSync}=require('node:zlib');
const {TRANSLATIONS,loadBibleLibrary}=require('./audit-word-study-coverage');
const {runtime,tokens,supplied}=require('./audit-word-study-corpus');
const {provider,books,loadSource,readOriginal,readAlignment,validateVerse,manuscriptMatches}=require('./import-web-alignment');
const {englishAgreement,nativeKjvAgreement,properNameAgreement}=require('./import-word-study-corpus');
const {load:loadBerean,validate:validateBerean}=require('./word-study-berean');
const {readTaggedVerse,checksum,osisCodes}=require('./import-crosswire-kjv-alignment');
const {ignoreTransparentMarkup}=require('./audit-kjv-residual');
const {sharedText,terminalPunctuationProjection,nativeTuple,wholeWordGroups,selectGroups,taggedGreek,finiteSecondPerson,conflict,key:groupKey}=require('./word-study-extension-evidence');
const {greekCrosswalk,positionedConsensus,positionedUlt,positionedBerean,independentlyTaggedHebrew,corroboratedKjvHebrew,corroboratedKjvUlt,sparseGreekCrosswalk}=require('./word-study-positional-growth');
const {hebrewMorphologicalScopes}=require('./word-study-kjv-morphology');
const {greekFormKey,greekFormsCompatible}=require('./word-study-kjv-greek-forms');
const {expandedBereanMorphology}=require('./word-study-berean-morphology');
const {reviewedManuscriptScope,positionedManuscriptScope}=require('./word-study-kjv-manuscript-scopes');
const {reviewedMorphology}=require('./word-study-kjv-reviewed-morphology');
const morphologyEvidence=require('./word-study-kjv-morphology-evidence.json');
const {phraseBereanMorphology}=require('./word-study-berean-phrase-morphology');
const {positionedHebrewFrames,exactHebrewScopes}=require('./word-study-kjv-positioned-frames');
const {addGreekPhraseEvidence,adjacentPhrase,corroboratedGreekTuples}=require('./word-study-kjv-greek-phrase-evidence');
const {residualCandidates,preferCompleteScopes,evidence:residualReview}=require('./word-study-kjv-residual');
const scopeReview=require('./word-study-kjv-scopes-evidence.json');
const contextCompletionReview=require('./word-study-kjv-context-completion-evidence.json');
const {load:loadStep,loadGreek:loadStepGreek,positionedStep,positionedStepGreek,pin:stepPin}=require('./word-study-step');
const {hebrewGloss,anchoredHebrewAffixes}=require('./word-study-kjv-hebrew-grammar');
const phraseReview=require('./word-study-kjv-phrase-evidence.json');
const {projectKjvEnglish,reviewedKjvGroups,familiesInCensus,hostsInDivineTitle,normalizeDivineName,evidence:kjvSyntax}=require('./word-study-kjv-completion');
const {greekLabels,reviewedSupplement}=require('./word-study-kjv-advancement');
const {projectKjvClauses,hebrewScopes,convergenceGreekLabels,reviewedVariant}=require('./word-study-kjv-convergence');
const {projectKjvHistoricalSpelling,projectKjvMixedEditorial,hebrewLexicalCores,descendantVerseRepair,greekIndependentScopes}=require('./word-study-kjv-corpus-completion');
const {anchoredHebrewPhrases,localHebrewScopes}=require('./word-study-kjv-anchored-phrases');
const anchoredSyntax=require('./word-study-kjv-anchored-syntax.json');
const corpusSyntax=require('./word-study-kjv-corpus-completion-syntax.json');
const corpusLedger=require('../docs/shell-91-kjv-pending.json');
const convergenceEvidence=require('./word-study-kjv-convergence-evidence.json');
const advancementSyntax=require('./word-study-kjv-advancement-syntax.json');
const expansionSyntax=require('./word-study-kjv-expansion-syntax.json');
const {scope:priorityEvidence,priorityGroups}=require('./word-study-priority-evidence');
const {pins:scrivenerPin}=require('./audit-scrivener-witness');
const {address}=require('./scripture-crosswalk');
const canon=require('../js/bible/canon');

const baseline='748defc3fa1628dd79575ff3ca492a6a0836f8b0';
const ids=TRANSLATIONS.concat({id:'dra',file:'dra.js',variable:'draLibrary'});
const root=path.resolve(__dirname,'..');
const archive=path.join(root,'data/word-study/alignment');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const coordinate=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const witnesses={
  kjv:'76-crosswire-import','kjv-tr':'82-kjv-tr-publication',web:'80-web-alignment-report',
  editions:'83-edition-publication',corpus:'84-corpus-publication','kjv-scrivener':'84-scrivener-publication'
};
const heldout=require('../docs/shell-81-web-review-v1.json').holdout;
const protectedRefs=new Set(heldout.flatMap(row=>[row.passage.coordinate,...row.tokens.map(coordinate)]));
const priority=require('../data/word-study/web-common-words.json').entries;
const originalPins=require('./web-alignment-sources.json').slice(1);
const ultPin=require('./web-alignment-v92-source.json');
const count=(record,label,delta=1)=>{record[label]=(record[label]||0)+delta;};
const includes=(group,word)=>group[0].some(([a,b])=>a<=word.start&&b>=word.end);

function loadAccepted(includeExtensions=false,growth=false,completion=false,expansion=false,advancement=false,convergence=false,corpusCompletion=false,anchoredPhrases=false,morphologicalScopes=false,phraseEvidence=false,residualEvidence=false,corpusEvidence=false,nextCorpusEvidence=false){
  const inputs=growth?{...witnesses,extensions:'85-alignment-publication',continuations:'86-alignment-publication'}:includeExtensions?{...witnesses,extensions:'85-alignment-publication'}:witnesses;
  const files={};
  if(completion) inputs.growth='87-alignment-publication';
  if(expansion) inputs['kjv-completion']='88-alignment-publication';
  if(advancement) inputs['kjv-expansion']='89-alignment-publication';
  if(convergence) inputs['kjv-advancement']='90-alignment-publication';
  if(corpusCompletion) inputs['kjv-convergence']='91-alignment-publication';
  if(anchoredPhrases) inputs['kjv-corpus-completion']='92-alignment-publication';
  if(morphologicalScopes) inputs['kjv-anchored']='93-alignment-publication';
  if(phraseEvidence) inputs['kjv-morphology']='94-alignment-publication';
  if(residualEvidence) inputs['kjv-phrases']='95-alignment-publication';
  if(corpusEvidence) inputs['kjv-residual']='96-alignment-publication';
  if(nextCorpusEvidence) inputs['kjv-scopes']='97-alignment-publication';
  for(const [folder,name] of Object.entries(inputs)){
    const manifest=require('../docs/shell-'+name+'.json');
    files[folder]={};
    for(const [filename,pin] of Object.entries(manifest.files)){
      const bytes=fs.readFileSync(path.join(archive,folder,filename));
      if(sha(bytes)!==pin.sha256) throw Error('Accepted input changed: '+folder+'/'+filename);
      files[folder][filename]=JSON.parse(bytes);
    }
  }
  return files;
}
function sourceFiles(osis,scrivener,notice){
  const english=fs.readFileSync(osis), greek=fs.readFileSync(scrivener);
  if(sha(english)!==checksum||sha(greek)!==scrivenerPin.sha256||sha(fs.readFileSync(notice))!==scrivenerPin.noticeSha256)
    throw Error('CrossWire or Scrivener checksums differ');
  const rows=new Map(), alternate=new Map();
  for(const [,key,body] of english.toString('utf8').matchAll(/<verse\b[^>]*\bosisID="([^"]+)"[^>]*\bsID="[^"]+"[^>]*\/>([\s\S]*?)<verse\b[^>]*\beID="\1"[^>]*\/>/g)){
    if(rows.has(key)) throw Error('Duplicate CrossWire reference '+key);
    rows.set(key,body);
  }
  for(const {book_name_osis,chapter,verse,words} of JSON.parse(greek)){
    const key=[book_name_osis,chapter,verse].join('.');
    if(alternate.has(key)) throw Error('Duplicate Scrivener reference '+key);
    alternate.set(key,words);
  }
  if(rows.size!==31102||alternate.size!==7957) throw Error('Source population differs');
  return {rows,alternate};
}
function alternateRecords(words,context,numeralMarks=false){
  const surface=(text,grammar)=>{
    if(numeralMarks){
      text=text.replace(/^[()]+/u,'').replace(/[()\-]+(?=[\u00b7\u0387.,;:!?]*$)/u,'');
      if(grammar==='A-NUI-ABB')text=text.replace(/[\u00b4\u0374\u0384\u2032]+$/u,'');
    }
    return text.replace(/[\u00b7\u0387.,;:!?\u1fbd\u2019']+$/u,'');
  };
  const result=words?.map(({greek,strong,grammar},tokenIndex)=>({
    bookId:context.bookId,chapter:context.chapter,verse:context.verse,tokenIndex,
    surface:surface(greek,grammar),
    strongsNumber:'G'+strong,morphology:grammar,language:'greek',status:'authoritative'
  }));
  if(!result?.length||result.some(row=>!/^[\p{Script=Greek}\p{Mark}]+$/u.test(row.surface)||
    !/^G[1-9]\d{0,4}$/.test(row.strongsNumber)||!(/^[A-Z][A-Z0-9-]+$/).test(row.morphology))) return null;
  return result;
}
function compact(alignment){
  return alignment?.status==='available'?alignment.groups.map(group=>[
    group.english.map(span=>[span.start,span.end]),group.original
  ]):[];
}
function testPriority({bookId},convergence){return (convergence?['philemon','titus','ephesians','1-john','3-john','2-thessalonians']:['philemon','titus','ephesians']).includes(bookId);}
function authoritative(records,context){
  return records.length&&records.every((record,i)=>record.status==='authoritative'&&
    record.tokenIndex===i&&coordinate(record)===coordinate(context));
}

async function build(args){
  const {osis,scrivener,notice,ult,uhb,ugnt,berean,output,continuation=false,growth=false,completion=false,expansion=false,advancement=false,convergence=false,corpusCompletion=false,anchoredPhrases=false,morphologicalScopes=false,phraseEvidence=false,residualEvidence=false,stepDirectory,corpusEvidence=false,nextCorpusEvidence=false}=args;
  if(fs.existsSync(output)) throw Error('Use a fresh directory for extension output');
  const scope=completion?ids.filter(row=>row.id==='kjv'):ids;
  const previous=loadAccepted(continuation,growth,completion,expansion,advancement,convergence,corpusCompletion,anchoredPhrases,morphologicalScopes,phraseEvidence,residualEvidence,corpusEvidence,nextCorpusEvidence), engine=runtime(), original=provider();
  const {rows,alternate}=sourceFiles(osis,scrivener,notice);
  const [hebrew,greek]=[loadSource(uhb,originalPins[0]),loadSource(ugnt,originalPins[1])];
  const literal=loadSource(ult,ultPin), publisher=loadBerean(berean);
  const step=residualEvidence?loadStep(stepDirectory):null;
  const stepGreek=residualEvidence?loadStepGreek(stepDirectory):null;
  const bibles=Object.fromEntries(scope.map(({id,file,variable})=>[id,loadBibleLibrary(file,variable)]));
  const canonById=Object.fromEntries(scope.map(({id})=>[id,new Set(canon.order(id))]));
  const inline=new Set(engine.catalog.map(row=>row.translationId+':'+coordinate(row)));
  const sourcePins={crossWire:checksum,scrivener:scrivenerPin,ult:ultPin,original:originalPins,
    berean:{sha256:sha(fs.readFileSync(berean)),license:'CC0 1.0',source:'https://bereanbible.com/downloads.htm'}};
  if(step)sourcePins.stepBible=stepPin;
  const report={baseline:corpusCompletion?'e250fcebe670abc8a3cfb548ae95785e78bade77':convergence?'b938c105a2f7a8c0225a72a3c4542e019db138df':advancement?'35a45705272025da237bcbb69c4b1694e5202305':expansion?'5b5e57321e59c41f91f76b74a38dbfa6dbb41863':completion?'574bf8770c413c1516dc2ea27137ede4cb641aa5':growth?'d0092b6fffd737329bf1c95f61ca5fcac367b577':continuation?'170063fcbb98fb7222202194ff986527032adef4':baseline,sourcePins,protectedPassages:heldout.length,screening:{},editions:{},files:{},priorityBooks:{}};
  const ledger=nextCorpusEvidence?require('../docs/shell-97-kjv-pending.json'):corpusEvidence?require('../docs/shell-96-kjv-pending.json'):residualEvidence?require('../docs/shell-95-kjv-pending.json'):phraseEvidence?require('../docs/shell-94-kjv-pending.json'):morphologicalScopes?require('../docs/shell-93-kjv-pending.json'):anchoredPhrases?require('../docs/shell-92-kjv-pending.json'):corpusLedger;
  const review=nextCorpusEvidence?contextCompletionReview:corpusEvidence?scopeReview:residualReview;
  if(anchoredPhrases) report.baseline='83230d405f9600209d065a6a28beb2b6fca98cdd';
  if(morphologicalScopes) report.baseline='093b792a78c4e84da8c476a3cb26f28ab8707138';
  if(phraseEvidence){
    report.baseline='9beefb50827f5c66c2125284bf65d5e63f6eae42';
    report.verifiedByMethod={};
    report.verifiedByLanguage={};
  }
  if(residualEvidence)report.baseline='0ef2842bf05f22d2f9da90c68d3e183f23c9e3a9';
  if(corpusEvidence)report.baseline='adb932eebf867bebf672861b13d72f5fd782c705';
  if(nextCorpusEvidence)report.baseline='560714a3b24eb4857553f2f00a06d125d639f4c9';
  const residual=new Set(corpusCompletion?[...ledger.missing,...ledger.partial].map(coordinate):[]);
  const residualRows=residualEvidence?new Map([...ledger.missing,...ledger.partial].map(row=>[coordinate(row),row])):null;
  if(residualRows)report.newTestamentReview={};
  if(corpusCompletion) report.residualScreened={};
  if(convergence) report.kjvConvergence=convergenceEvidence;
  if(completion) report.kjvSyntax=advancement?advancementSyntax:expansion?expansionSyntax:kjvSyntax;
  else if(growth) report.priorityEvidence=priorityEvidence;
  const index={}, chapters=new Map();
  const metrics=()=>({newVerses:0,improvedVerses:0,occurrences:0,groups:0,methods:{},screening:{},priority:{},books:{}});
  for(const {id} of scope) report.editions[id]=metrics();

  async function resolve(context,file,records){
    const {translationId:id,verse}=context;
    const hasInline=inline.has(id+':'+coordinate(context));
    const hasPrimary=(id==='kjv'||id==='web')&&previous[id][file]?.[verse];
    const hasTR=id==='kjv'&&previous['kjv-tr'][file]?.verses[verse]&&!records[0]?.source?.startsWith('Textus Receptus,');
    const hasEdition=previous.editions[file]?.[id]?.[verse];
    const hasCorpus=previous.corpus[file]?.editions[id]?.[verse];
    const hasScrivener=id==='kjv'&&previous['kjv-scrivener'][file]?.verses[verse]&&!records[0]?.source?.startsWith('Textus Receptus,');
    let resolved=hasInline&&engine.lookup(context,records);
    if(resolved?.status!=='available'&&hasPrimary) resolved=await engine.lookupChapter(context,records);
    if(resolved?.status!=='available'&&hasTR){
      const hit=await engine.lookupKjvWitness(context);
      if(hit){records=hit.records;resolved=hit.alignment;}
    }
    if(resolved?.status!=='available'&&hasEdition) resolved=await engine.lookupEdition(context,records);
    if(resolved?.status!=='available'&&hasCorpus) resolved=await engine.lookupCorpus(context,records);
    if(resolved?.status!=='available'&&hasScrivener){
      const hit=await engine.lookupScrivenerWitness(context);
      if(hit){records=hit.records;resolved=hit.alignment;}
    }
    if(continuation&&previous.extensions[file]?.editions?.[id]?.[verse]){
      const hit=await engine.lookupExtension(context,records,resolved);
      if(!hit) throw Error('Accepted extension missing '+id+':'+coordinate(context));
      records=hit.records;
      resolved=hit.alignment;
    }
    if(growth&&(previous.continuations[file]?.editions?.[id]?.[verse]||id==='kjv'&&previous.continuations[file]?.crossVerse?.[verse])){
      const hit=await engine.lookupContinuation(context,records,resolved);
      if(!hit) throw Error('Accepted continuation missing '+id+':'+coordinate(context));
      records=hit.records;
      resolved=hit.alignment;
    }
    if(completion&&previous.growth[file]?.editions?.[id]?.[verse]){
      const hit=await engine.lookupGrowth(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 87 row missing '+id+':'+coordinate(context));
      records=hit.records;
      resolved=hit.alignment;
    }
    if(expansion&&previous['kjv-completion'][file]?.editions?.[id]?.[verse]){
      const hit=await engine.lookupCompletion(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 88 row missing '+id+':'+coordinate(context));
      records=hit.records;
      resolved=hit.alignment;
    }
    if(advancement&&previous['kjv-expansion'][file]?.editions?.[id]?.[verse]){
      const hit=await engine.lookupKjvExpansion(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 89 row missing '+id+':'+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    if(convergence&&(previous['kjv-advancement'][file]?.editions?.[id]?.[verse]||
      id==='kjv'&&previous['kjv-advancement'][file]?.sameVerse?.[verse])){
      const hit=await engine.lookupKjvAdvancement(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 90 row missing '+id+':'+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    if(corpusCompletion&&(previous['kjv-convergence'][file]?.editions?.[id]?.[verse]||
      id==='kjv'&&previous['kjv-convergence'][file]?.sameVerse?.[verse])){
      const hit=await engine.lookupKjvConvergence(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 91 row missing '+id+':'+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    if(anchoredPhrases&&previous['kjv-corpus-completion'][file]?.editions?.[id]?.[verse]){
      const hit=await engine.lookupKjvCorpusCompletion(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 92 row missing '+id+':'+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    if(morphologicalScopes&&previous['kjv-anchored'][file]?.editions?.[id]?.[verse]){
      const hit=await engine.lookupKjvAnchored(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 93 row missing '+id+':'+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    if(phraseEvidence&&id==='kjv'&&(previous['kjv-morphology'][file]?.editions?.[id]?.[verse]||
      previous['kjv-morphology'][file]?.sameVerse?.[verse])){
      const hit=await engine.lookupKjvMorphology(context,records,resolved);
      if(!hit) throw Error('Accepted Shell 94 row missing '+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    const phrase=residualEvidence&&id==='kjv'&&previous['kjv-phrases'][file];
    if(phrase&&(phrase.editions?.[id]?.[verse]||phrase.sameVerse?.[verse]||phrase.crossVerse?.[verse])){
      const hit=await engine.lookupKjvPhrases(context,records,resolved);
      if(!hit)throw Error('Accepted Shell 95 row missing '+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    const residualCatalog=corpusEvidence&&id==='kjv'&&previous['kjv-residual'][file];
    if(residualCatalog&&(residualCatalog.editions?.[id]?.[verse]||residualCatalog.sameVerse?.[verse]||residualCatalog.crossVerse?.[verse])){
      const hit=await engine.lookupKjvResidual(context,records,resolved);
      if(!hit)throw Error('Accepted Shell 96 row missing '+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    const scopes=nextCorpusEvidence&&id==='kjv'&&previous['kjv-scopes'][file];
    if(scopes&&(scopes.editions?.[id]?.[verse]||scopes.sameVerse?.[verse]||scopes.crossVerse?.[verse])){
      const hit=await engine.lookupKjvScopes(context,records,resolved);
      if(!hit)throw Error('Accepted Shell 97 row missing '+coordinate(context));
      records=hit.records;resolved=hit.alignment;
    }
    return {records,groups:compact(resolved),alternate:/^(?:Scrivener 1894|Textus Receptus,)/.test(records[0]?.source||'')};
  }

  function save(context,file,records,mode,selected,existing){
    const {bookId,chapter,verse,translationId:id,verseText}=context;
    const shard=chapters.get(file)||{witnesses:[],editions:{}};
    const tuple=(residualEvidence?records.filter((r,i)=>r.verse===verse&&r.chapter===chapter&&
      r.tokenIndex===i&&!r.sameVerseAlternate):records).map(nativeTuple), signature=JSON.stringify(tuple);
    let witness=shard.witnesses.findIndex(row=>JSON.stringify(row)===signature);
    if(witness<0) witness=shard.witnesses.push(tuple)-1;
    const groups=selected.map(row=>row.group);
    const methods=[...new Set(selected.flatMap(row=>[...row.methods]))].sort();
    (shard.editions[id]||={})[verse]=[verseText,witness,groups,methods,mode,selected.map(row=>[...row.donors].sort()),selected.flatMap((row,i)=>row.shared?[i]:[])];
    chapters.set(file,shard);
    (((index[id]||={})[bookId]||={})[chapter]||=[]).push(verse);
    const ed=report.editions[id], book=ed.books[bookId]||=metrics();
    const delta=tokens(verseText).filter(word=>groups.some(group=>includes(group,word))&&!existing.some(group=>includes(group,word)));
    if(phraseEvidence) for(const word of delta){
      const owner=selected.find(candidate=>includes(candidate.group,word));
      count(report.verifiedByLanguage,records[owner.group[1][0]].language);
      for(const method of owner.methods) count(report.verifiedByMethod,method);
    }
    for(const scope of [ed,book]){
      count(scope,existing.length?'improvedVerses':'newVerses');
      scope.occurrences+=delta.length;
      scope.groups+=groups.length;
      for(const method of methods) count(scope.methods,method);
      for(const {term} of delta) if(Object.hasOwn(priority,term)) count(scope.priority,term);
    }
  }

  function savePhraseSupplement(target,file,field,row,method,englishSpans){
    const {bookId,chapter,verse,verseText}=target.context;
    const shard=chapters.get(file)||{witnesses:[],editions:{}};
    (shard[field]||={})[verse]=row;
    chapters.set(file,shard);
    const listed=((index.kjv||={})[bookId]||={})[chapter]||=[];
    if(!listed.includes(verse))listed.push(verse);
    const edition=report.editions.kjv,book=edition.books[bookId]||=metrics();
    const extra=tokens(verseText).filter(w=>englishSpans.some(([a,b])=>a<=w.start&&w.end<=b));
    for(const scope of [edition,book]){
      if(!shard.editions.kjv?.[verse])scope.improvedVerses++;
      scope.groups+=row.groups.length;
      count(scope.methods,method);
      scope.occurrences+=extra.length;
      for(const {term} of extra)if(Object.hasOwn(priority,term))count(scope.priority,term);
    }
    count(report.verifiedByMethod,method,extra.length);
    count(report.verifiedByLanguage,'greek',extra.length);
  }

  async function addPhrases(kjv,file,bookIndex,usfm,key,full,ref,variant,protectedReview){
    const {context,records,groups}=kjv,{verseText,bookId,verse}=context;
    let selectionBaseline=groups;
    const body=rows.get(full);
    const parsed=body?readTaggedVerse(ignoreTransparentMarkup(body)):null;
    const pending=residualRows?.get(ref);
    const issues={};
    const screen=reason=>{
      count(report.screening,reason);
      if(pending)count(issues,reason);
    };
    if(residualEvidence){
      const isGreek=bookIndex>=39;
      if(isGreek)count(report.residualScreened,nextCorpusEvidence?'Shell 97 residual verses':corpusEvidence?'Shell 96 residual verses':'Shell 95 residual verses');
      if(!isGreek&&variant)return;
      const witnesses=isGreek?greek:hebrew;
      const raw=literal.get(usfm)?.get(key),witness=witnesses.get(usfm)?.get(key),table=publisher.get(bookId)?.get(key);
      const local=isGreek?records.filter((r,i)=>r.tokenIndex===i&&r.verse===context.verse&&!r.sameVerseAlternate):records;
      const stepScope=isGreek?positionedStepGreek(stepGreek.get(full),local,screen):
        positionedStep(step.get(usfm)?.get(key),local,screen,corpusEvidence,nextCorpusEvidence);
      kjv.candidates=residualCandidates(kjv,parsed,raw,witness,table,isGreek,screen,stepScope,corpusEvidence,nextCorpusEvidence);
      const alternative=isGreek?alternateRecords(alternate.get(full),context,true):null;
      if(isGreek){
        kjv.candidates.push(...corroboratedGreekTuples(verseText,parsed,local,alternative,groups,screen));
        const reviewed=reviewedMorphology(context,local,groups,review.syntax);
        if(nextCorpusEvidence&&review.syntax[ref]&&reviewed.candidates.length!==review.syntax[ref].groups.length)
          throw Error('Shell 98 reviewed scope no longer matches '+ref);
        kjv.candidates.push(...reviewed.candidates.map(candidate=>({...candidate,adjudicated:true})));
        if(reviewed.repair){
          kjv.repair=reviewed.repair;
          selectionBaseline=groups.filter(group=>!kjv.repair.remove.some(old=>groupKey(old)===groupKey(group)));
          kjv.candidates.push(...kjv.repair.groups.map((group,i)=>({
            group,shared:kjv.repair.shared[i],adjudicated:true,method:'kjv-clause-repair'
          })));
        }
        kjv.cross=await adjacentPhrase(context,local,groups,original,bibles.kjv,review.adjacent);
        if(!kjv.cross&&review.adjacent[ref])throw Error('Reviewed adjacent phrase no longer matches '+ref);
        kjv.supplement=reviewedManuscriptScope(context,local,alternative,groups,review.variants);
        if(kjv.supplement&&local.length!==records.length){
          const previousAlternate=records.slice(local.length);
          if(previousAlternate.some(r=>!r.sameVerseAlternate||kjv.supplement.sourcePositions.includes(r.sourceTokenIndex)))
            throw Error('Reviewed alternate overlaps a different witness '+ref);
          kjv.supplement.groups=kjv.supplement.groups.map(([spans,positions])=>[
            spans,positions.map(p=>p+previousAlternate.length)
          ]);
        }
        if(!kjv.supplement&&review.variants[ref])throw Error('Reviewed alternate scope no longer matches '+ref);
      }
    }else if(protectedReview){
      kjv.candidates.push(...reviewedKjvGroups(context,records,groups,morphologyEvidence.deferredHoldouts)
        .map(candidate=>({...candidate,method:'kjv-edition-only-reviewed-phrase'})));
    }else if(bookIndex<39&&!variant){
      if(!parsed||parsed.reason){screen('unsupported CrossWire Hebrew scope');return;}
      const raw=literal.get(usfm)?.get(key),witness=hebrew.get(usfm)?.get(key),table=publisher.get(bookId)?.get(key);
      const ultSource=raw&&witness&&positionedUlt(raw,witness,records);
      const bereanSource=table&&positionedBerean(table,records,(row,record)=>{
        const compatible=phraseBereanMorphology(row,record);
        if(!compatible)screen('Berean compatible surface but unsupported morphology');
        else if(!expandedBereanMorphology(row,record))screen('newly decoded Berean morphology');
        return compatible;
      });
      const sources=[['ult',ultSource],['berean',bereanSource]].filter(([,source])=>source?.groups.length);
      kjv.candidates.push(...exactHebrewScopes(verseText,parsed,sources,records,screen));
      kjv.candidates.push(...positionedHebrewFrames(verseText,parsed,sources,records,groups,screen));
      const tagged=normalizeDivineName(parsed);
      for(const [origin,source] of sources){
        const decoded=origin==='berean'?hebrewMorphologicalScopes(verseText,tagged,source,records,groups):[];
        const signatures=new Set(decoded.map(c=>groupKey(c.group)));
        const gloss=hebrewMorphologicalScopes(verseText,tagged,source,records,groups,hebrewGloss)
          .filter(c=>!signatures.has(groupKey(c.group)));
        kjv.candidates.push(...decoded.map(c=>({...c,method:c.shared?'kjv-morphology-attachment':'kjv-decoded-berean-scope'})),
          ...gloss.map(c=>({...c,method:c.shared?'kjv-morphology-attachment':'kjv-reviewed-gloss-'+origin})));
      }
      kjv.candidates.push(...anchoredHebrewAffixes(verseText,sources,records,groups,screen));
      kjv.candidates.push(...reviewedKjvGroups(context,records,groups,phraseReview.hebrew)
        .map(candidate=>({...candidate,method:'kjv-reviewed-hebrew-phrase'})));
    }
    if(!residualEvidence&&bookIndex>=39&&residual.has(ref)){
      count(report.residualScreened,'Shell 94 residual verses');
      await addGreekPhraseEvidence(kjv,parsed,alternateRecords(alternate.get(full),context,true),original,bibles.kjv,screen);
    }
    const supplementSpans=kjv.supplement?.groups.flatMap(([spans])=>spans)||kjv.cross?.groups.flatMap(row=>row.english)||[];
    const available=kjv.candidates.filter(c=>!c.group[0].some(([a,b])=>supplementSpans.some(([x,y])=>x<b&&a<y)));
    const reviewed=selectGroups(selectionBaseline,available.filter(c=>c.adjudicated)).accepted;
    const adjudicated=reviewed.length?available.filter(c=>!reviewed.some(r=>
      groupKey(r.group)!==groupKey(c.group)&&conflict(r.group,c.group))):available;
    const {accepted,counts}=selectGroups(selectionBaseline,residualEvidence?preferCompleteScopes(adjudicated):adjudicated);
    for(const [label,n] of Object.entries(counts))if(n)count(report.editions.kjv.screening,label,n);
    if(accepted.length)save(context,file,records,'reader',accepted,groups);
    if(kjv.repair){
      if(kjv.repair.groups.some(group=>!accepted.some(row=>groupKey(row.group)===groupKey(group))))
        throw Error('Reviewed correction lost during arbitration '+ref);
      chapters.get(file).editions.kjv[verse][7]=kjv.repair.remove;
    }
    if(kjv.supplement)savePhraseSupplement(kjv,file,'sameVerse',kjv.supplement,'kjv-scrivener-phrase',supplementSpans);
    if(kjv.cross)savePhraseSupplement(kjv,file,'crossVerse',kjv.cross,'kjv-adjacent-phrase',supplementSpans);
    if(pending){
      const acceptedSpans=accepted.flatMap(row=>row.group[0]).concat(supplementSpans);
      const candidateSpans=available.flatMap(row=>row.group[0]).concat(supplementSpans);
      const matches=([start,end],spans)=>spans.some(([a,b])=>a<=start&&end<=b);
      report.newTestamentReview[ref]={
        baseline:pending.strictCrossWire||pending.reason,
        words:pending.unresolvedWords.map(word=>{
          const status=matches(word,acceptedSpans)?'verified':matches(word,candidateSpans)?'withheld after arbitration':'independent scope unestablished';
          return [...word,status];
        }),
        recordedUnusedPositions:pending.unownedSourcePositions,
        ...(Object.keys(issues).length?{issues}:{}),
        ...(review.syntax[ref]?.source?{review:review.syntax[ref].source}:{})
      };
    }
  }
  for(const [bookIndex,bookId] of canon.order('kjv').entries()){
    const code=osisCodes[bookIndex], usfm=books[bookIndex];
    for(const [chapterLabel,section] of Object.entries(bibles.kjv[bookId])){
      if(!Array.isArray(section?.verses)) continue;
      const chapter=Number(chapterLabel), file=bookId+'/'+chapter+'.json';
      const pinnedVariant=verse=>fs.existsSync(path.join(archive,'../original-language-variants',bookId+'-'+chapter+'-'+verse+'.json'));
      for(const [i,kjvText] of section.verses.entries()){
        const verse=i+1, location={bookId,chapter,verse}, ref=coordinate(location);
        const protectedReview=phraseEvidence&&!residualEvidence&&scope.length===1&&scope[0].id==='kjv'&&
          protectedRefs.has(ref)&&Object.hasOwn(morphologyEvidence.deferredHoldouts,ref);
        if(protectedRefs.has(ref)){
          count(report.screening,'held-out');
          if(!protectedReview)continue;
          count(report.screening,'KJV-only reviewed holdout location');
        }
        const key=chapter+':'+verse, full=code+'.'+chapter+'.'+verse;
        if(phraseEvidence&&bookIndex>=39&&!residual.has(ref))continue;
        const entries=scope.flatMap(({id})=>{
          const verseText=bibles[id][bookId]?.[chapter]?.verses?.[i];
          return verseText?.trim()&&canonById[id].has(bookId)&&address('reader-'+id,ref)?[
            {translationId:id,...location,verseText}]:[];
        });
        if(!entries.length) continue;
        const validationContext=entries.find(entry=>entry.translationId==='kjv')||entries[0];
        const {records:native}=await original.lookupVerse(validationContext);
        if(!authoritative(native,location)){count(report.screening,'Reader witness unavailable or shifted');continue;}
        const variant=pinnedVariant(verse);
        const evaluations=[];
        for(const context of entries){
          const records=context===validationContext?native:(await original.lookupVerse(context)).records;
          if(!authoritative(records,location)){
            count(report.editions[context.translationId].screening,'edition reference or witness differs');
            continue;
          }
          const current=await resolve(context,file,records);
          evaluations.push({context,...current,candidates:[],mode:'reader'});
        }
        if(growth&&!completion&&!variant){
          const web=evaluations.find(row=>row.context.translationId==='web');
          if(web) web.candidates.push(...priorityGroups(web.context,web.records).map(group=>({group,method:'priority-passage'})));
        }
        const kjv=evaluations.find(row=>row.context.translationId==='kjv');
        if(phraseEvidence&&kjv){
          await addPhrases(kjv,file,bookIndex,usfm,key,full,ref,variant,protectedReview);
          continue;
        }
        const omitted=completion?supplied(kjvText,'kjv'):[];
        if(morphologicalScopes&&bookIndex>=39&&kjv){
          const reviewed=reviewedMorphology(kjv.context,kjv.records,kjv.groups,morphologyEvidence.syntax);
          kjv.candidates.push(...reviewed.candidates);
          if(reviewed.repair)kjv.repair=reviewed.repair;
          const alternative=alternateRecords(alternate.get(full),location,true);
          const parsed=rows.has(full)?readTaggedVerse(ignoreTransparentMarkup(rows.get(full))):null;
          const projected=(s,t,g)=>projectKjvMixedEditorial(s,t,g,true);
          const scopes=positionedManuscriptScope(kjv.context,kjv.records,alternative,kjv.groups,parsed,projected);
          if(scopes)kjv.candidates.push(...scopes.ordinary.map(group=>({group,method:'scrivener-positioned-scope'})));
          const supplement=reviewedManuscriptScope(kjv.context,kjv.records,alternative,kjv.groups,morphologyEvidence.variants)||scopes?.supplement;
          if(supplement)kjv.supplement=supplement;
        }
        if(anchoredPhrases&&bookIndex>=39&&kjv){
          const rule=anchoredSyntax[coordinate(kjv.context)];
          const proposed=reviewedKjvGroups(kjv.context,kjv.records,kjv.groups,anchoredSyntax);
          if(rule?.remove&&proposed.length===rule.groups.length&&rule.remove.every(old=>kjv.groups.some(group=>JSON.stringify(group)===JSON.stringify(old)))){
            kjv.repair={groups:proposed.map(row=>row.group),remove:rule.remove,shared:proposed.map(row=>row.shared)};
          }else kjv.candidates.push(...proposed);
        }
        if(bookIndex>=39&&kjv&&(!growth||!variant)&&tokens(kjvText).some(word=>
          !omitted.some(([a,b])=>a<=word.start&&word.end<=b)&&!kjv.groups.some(group=>includes(group,word)))){
          const body=rows.get(full);
          const parsed=body?readTaggedVerse(ignoreTransparentMarkup(body)):null;
          const greekCandidates=records=>{
            if(!completion) return growth?{groups:greekCrosswalk(kjvText,parsed,records)}:taggedGreek(kjvText,parsed,records);
            if(corpusCompletion){
              const project=morphologicalScopes?((s,t,g)=>projectKjvMixedEditorial(s,t,g,true)):anchoredPhrases?projectKjvMixedEditorial:projectKjvHistoricalSpelling;
              const match=taggedGreek(kjvText,parsed,records,project,(record,morphology)=>
                greekLabels(record,morphology)||convergenceGreekLabels(record,morphology)||morphologicalScopes&&greekFormsCompatible(record,morphology));
              if(match.groups?.length) return match;
              // A tag without a verse-local coordinate cannot own an installed
              // token. Keep the independently numbered tags; never shift them.
              const positioned=anchoredPhrases&&parsed&&!parsed.reason?{...parsed,tags:parsed.tags.filter(tag=>
                tag.indexes.length&&tag.indexes.every(p=>Number.isInteger(p)&&p>0&&p<=161))}:parsed;
              const morphologyKey=morphologicalScopes?greekFormKey:undefined;
              const framed=anchoredPhrases?greekCrosswalk(kjvText,positioned,records,project,morphologyKey):[];
              return {groups:framed.length?framed:sparseGreekCrosswalk(kjvText,positioned,records,project,morphologyKey),reason:match.reason};
            }
            const strict=taggedGreek(kjvText,parsed,records,projectKjvEnglish);
            return strict.reason?{groups:greekCrosswalk(kjvText,parsed,records,projectKjvEnglish),reason:strict.reason}:strict;
          };
          let result=greekCandidates(kjv.records);
          if(!result.groups?.length&&!kjv.groups.length&&!variant){
            const witness=alternateRecords(alternate.get(full),location);
            if(witness){
              const next=greekCandidates(witness);
              if(next.groups?.length){result=next;kjv.records=witness;kjv.mode='scrivener';}
            }
          }
          count(report.screening,result.reason||'CrossWire positional groups passed');
          if(result.morphologyWithheld) count(report.screening,'CrossWire groups withheld for morphology',result.morphologyWithheld);
          if(corpusCompletion){
            if(residual.has(coordinate(kjv.context))) count(report.residualScreened,result.reason||'projectable positional candidate');
            kjv.candidates.push(...reviewedKjvGroups(kjv.context,kjv.records,kjv.groups,corpusSyntax));
            if(!anchoredPhrases) kjv.repair=descendantVerseRepair(kjv.context,kjv.records,kjv.groups);
          }
          if(convergence){
            kjv.candidates.push(...reviewedKjvGroups(kjv.context,kjv.records,kjv.groups,convergenceEvidence.syntax));
            const variant=reviewedVariant(kjv.context,kjv.records,alternateRecords(alternate.get(full),location),kjv.groups);
            if(variant) kjv.supplement=variant;
            const clause=taggedGreek(kjvText,parsed,kjv.records,projectKjvClauses,(record,morphology)=>
              greekLabels(record,morphology)||convergenceGreekLabels(record,morphology));
            const clauseGroups=clause.groups||sparseGreekCrosswalk(kjvText,parsed,kjv.records,projectKjvClauses);
            kjv.candidates.push(...clauseGroups.map(group=>({group,method:'crosswire-exact-clause'})));
          }
          if(advancement){
            kjv.candidates.push(...reviewedKjvGroups(kjv.context,kjv.records,kjv.groups,advancementSyntax));
            const labels=taggedGreek(kjvText,parsed,kjv.records,projectKjvEnglish,greekLabels);
            if(labels.groups) kjv.candidates.push(...labels.groups.map(group=>({group,method:'crosswire-grammar-label'})));
            const supplement=reviewedSupplement(kjv.context,kjv.records,alternateRecords(alternate.get(full),location),kjv.groups);
            if(supplement) kjv.supplement=supplement;
          }
          if(result.groups) kjv.candidates.push(...result.groups.map(group=>({group,method:completion?'crosswire-kjv-frame':growth?'crosswire-anchored':'crosswire-position'})));
          kjv.candidates.push(...finiteSecondPerson(kjvText,kjv.records,kjv.groups));
          if(expansion){
            kjv.candidates.push(...sparseGreekCrosswalk(kjvText,parsed,kjv.records,projectKjvEnglish).map(group=>({group,method:'crosswire-sparse-frame'})));
            kjv.candidates.push(...reviewedKjvGroups(kjv.context,kjv.records,kjv.groups,expansionSyntax));
          }
          if(completion) kjv.candidates.push(...reviewedKjvGroups(kjv.context,kjv.records,kjv.groups));
        }
        const raw=literal.get(usfm)?.get(key), br=publisher.get(bookId)?.get(key);
        const rawWitness=(bookIndex<39?hebrew:greek).get(usfm)?.get(key);
        if(morphologicalScopes&&bookIndex<39&&kjv){
          kjv.candidates.push(...reviewedKjvGroups(kjv.context,kjv.records,kjv.groups,morphologyEvidence.syntax)
            .map(candidate=>({...candidate,method:'hebrew-reviewed-phrase'})));
        }
        if(corpusCompletion&&bookIndex>=39&&kjv&&raw&&rawWitness&&!variant&&residual.has(ref)){
          const body=rows.get(full);
          const parsed=body?readTaggedVerse(ignoreTransparentMarkup(body)):null;
          const positioned=positionedUlt(raw,rawWitness,kjv.records);
          kjv.candidates.push(...greekIndependentScopes(kjvText,parsed,positioned,kjv.records)
            .map(group=>({group,method:'greek-ult-exact-scope'})));
        }
        if(advancement&&bookIndex<39&&kjv&&raw&&rawWitness&&!variant){
          const body=rows.get(full);
          const parsed=body?normalizeDivineName(readTaggedVerse(ignoreTransparentMarkup(body))):null;
          const groups=corroboratedKjvUlt(kjvText,parsed,raw,rawWitness,native,projectKjvEnglish);
          kjv.candidates.push(...groups.map(group=>({group,method:'crosswire-ult-hebrew'})));
          if(convergence){
            const source=positionedUlt(raw,rawWitness,native);
            if(source){
              if(morphologicalScopes){
                if(args.onScope) args.onScope({context:kjv.context,parsed,source,records:native,prior:kjv.groups,origin:'ULT'});
                kjv.candidates.push(...hebrewMorphologicalScopes(kjvText,parsed,source,native,kjv.groups).map(c=>({...c,method:c.method+'-ult'})));
              }
              if(anchoredPhrases) kjv.candidates.push(...localHebrewScopes(kjvText,parsed,source,native)
                .map(group=>({group,method:'hebrew-local-scope'})));
              kjv.candidates.push(...hebrewScopes(kjvText,parsed,[source],native).map(group=>({group,method:'hebrew-ult-scope'})));
              if(corpusCompletion) kjv.candidates.push(...hebrewLexicalCores(kjvText,parsed,[source],native)
                .map(group=>({group,method:'hebrew-lexical-core'})));
            }
          }
        }
        if(expansion&&bookIndex<39&&kjv&&br&&rawWitness&&!variant){
          const body=rows.get(full);
          const parsed=body?normalizeDivineName(readTaggedVerse(ignoreTransparentMarkup(body))):null;
          if(morphologicalScopes){
            const source=positionedBerean(br,native,expandedBereanMorphology);
            if(source){
              if(args.onScope) args.onScope({context:kjv.context,parsed,source,records:native,prior:kjv.groups,origin:'Berean'});
              kjv.candidates.push(...hebrewMorphologicalScopes(kjvText,parsed,source,native,kjv.groups).map(c=>({...c,method:c.method+'-berean'})));
            }
          }
          const groups=corroboratedKjvHebrew(kjvText,parsed,br,rawWitness,native,projectKjvEnglish);
          if(groups.length) count(report.screening,'CrossWire and Berean scoped support '+native[0].language);
          kjv.candidates.push(...groups.map(group=>({group,method:'crosswire-berean-hebrew'})));
        }
        if(completion&&bookIndex<39&&kjv&&br&&rawWitness&&!variant&&/\bLORD of hosts\b/.test(kjvText)){
          const body=rows.get(full), parsed=body&&readTaggedVerse(ignoreTransparentMarkup(body));
          if(parsed&&!parsed.reason) kjv.candidates.push(...hostsInDivineTitle(kjvText,parsed,br,rawWitness,native)
            .map(group=>({group,method:'hebrew-kjv-frame'})));
        }
        // Only independent positional datasets are paired. A second copy of a
        // Berean annotation, or a Strong number by itself, is insufficient.
        if(growth&&bookIndex<39&&raw&&br&&rawWitness&&!variant){
          const scoped=positionedConsensus(raw,rawWitness,br,native);
          if(scoped?.every(source=>source.groups.length)){
            if(completion) count(report.screening,'both crosswalks resolved '+native[0].language);
            else count(report.screening,'both crosswalks resolved');
            const [left,right]=scoped;
            for(const row of evaluations){
              if(JSON.stringify(row.records.map(nativeTuple))!==JSON.stringify(native.map(nativeTuple))) continue;
              const text=row.context.verseText;
              const groups=englishAgreement(text,left,right).concat(properNameAgreement(text,left,right,native));
              if(row===kjv){
                const body=rows.get(full);
                if(body){
                  const tagged=readTaggedVerse(ignoreTransparentMarkup(body));
                  const parsed=completion?normalizeDivineName(tagged):tagged;
                  groups.push(...nativeKjvAgreement(text,parsed,left,right,native));
                  if(anchoredPhrases) row.candidates.push(...anchoredHebrewPhrases(text,parsed,[left,right],native)
                    .map(group=>({group,method:'hebrew-anchored-phrase'})));
                  if(corpusCompletion) row.candidates.push(...hebrewLexicalCores(text,parsed,[left,right],native)
                    .map(group=>({group,method:'hebrew-lexical-core'})));
                  if(convergence) row.candidates.push(...hebrewScopes(text,parsed,[left,right],native)
                    .map(group=>({group,method:'hebrew-dual-scope'})));
                  row.candidates.push(...independentlyTaggedHebrew(text,parsed,[left,right],native,completion?projectKjvEnglish:undefined)
                    .map(group=>({group,method:completion?'hebrew-kjv-frame':'independent-hebrew-tag'})));
                  if(completion&&!parsed.reason&&bookId==='numbers') row.candidates.push(
                    ...familiesInCensus(text,parsed,[left,right],native).map(group=>({group,method:'hebrew-kjv-frame'})));
                }
              }
              row.candidates.push(...wholeWordGroups(text,groups).map(group=>({group,method:'anchored-hebrew-consensus'})));
            }
          }
        }
        if(!growth&&raw&&br&&rawWitness&&!variant){
          const anchor=readOriginal(rawWitness), parsed=readAlignment(raw);
          const bereanHit=validateBerean(br,anchor,native,manuscriptMatches,continuation);
          if(!parsed.reason&&bereanHit.groups){
            const ultHit=validateVerse(parsed.english,raw,anchor,native);
            if(ultHit.alignments){
              const left={text:br.english,groups:bereanHit.groups},right={text:parsed.english,groups:ultHit.alignments};
              count(report.screening,'both external positional datasets resolved');
              for(const row of evaluations){
                if(row.alternate||row.mode!=='reader'||JSON.stringify(row.records.map(nativeTuple))!==JSON.stringify(native.map(nativeTuple))) continue;
                const text=row.context.verseText;
                if(tokens(text).every(word=>row.groups.some(group=>includes(group,word)))) continue;
                const groups=englishAgreement(text,left,right);
                if(bookIndex<39) groups.push(...properNameAgreement(text,left,right,native));
                if(bookIndex<39&&row===kjv){
                  const body=rows.get(full);
                  if(body){
                    const parsed=readTaggedVerse(ignoreTransparentMarkup(body));
                    groups.push(...nativeKjvAgreement(text,parsed,left,right,native));
                  }
                }
                row.candidates.push(...wholeWordGroups(text,groups).map(group=>({group,method:continuation?'berean-ult-morphology':'berean-ult'})));
              }
            }else count(report.screening,'ULT '+ultHit.reason);
          }else count(report.screening,parsed.reason?'ULT '+parsed.reason:'Berean '+bereanHit.reason);
        }
        for(const target of evaluations){
          if(!authoritative(target.records,location)) continue;
          const signature=JSON.stringify(target.records.map(nativeTuple));
          for(const donor of evaluations){
            if(donor===target||!(donor.groups.length||growth&&donor.candidates.length)||!authoritative(donor.records,location)||
              signature!==JSON.stringify(donor.records.map(nativeTuple))) continue;
            const newDonor=growth?selectGroups(donor.groups,donor.candidates.filter(candidate=>!candidate.donor)).accepted.map(x=>x.group):[];
            const {groups,method}=sharedText(donor.context.verseText,target.context.verseText,donor.groups.concat(newDonor));
            target.candidates.push(...groups.map(group=>({group,method,donor:donor.context.translationId})));
          }
          if(continuation&&!growth){
            for(const donor of evaluations){
              if(donor===target||!(donor.groups.length||growth&&donor.candidates.length)||!authoritative(donor.records,location)||
                signature!==JSON.stringify(donor.records.map(nativeTuple))) continue;
              const groups=terminalPunctuationProjection(donor.context.verseText,target.context.verseText,donor.groups);
              target.candidates.push(...groups.map(group=>({group,method:'terminal-punctuation',donor:donor.context.translationId})));
            }
          }
          const proposed=morphologicalScopes&&target.supplement?target.candidates.filter(c=>!c.group[0].some(([a,b])=>
            target.supplement.groups.some(([spans])=>spans.some(([x,y])=>x<b&&a<y)))):target.candidates;
          // A pinned review can adjudicate competing generated groups only if
          // the review itself agrees with all previously accepted ownership.
          const reviewed=morphologicalScopes?selectGroups(target.groups,proposed.filter(c=>c.adjudicated)).accepted:[];
          const adjudicated=reviewed.length?proposed.filter(c=>!reviewed.some(r=>
            groupKey(r.group)!==groupKey(c.group)&&conflict(r.group,c.group))):proposed;
          const {accepted,counts}=selectGroups(target.groups,adjudicated);
          const editionMetrics=report.editions[target.context.translationId];
          for(const [category,n] of Object.entries(counts)) if(n) count(editionMetrics.screening,category,n);
          if(target.repair){
            save(target.context,file,target.records,target.mode,target.repair.groups.map(group=>
              ({group,methods:['kjv-clause-repair','kjv-passage-syntax'],donors:[],shared:target.repair.shared?.[target.repair.groups.indexOf(group)]})),target.groups);
            chapters.get(file).editions.kjv[verse][7]=target.repair.remove;
          }else if(accepted.length) save(target.context,file,target.records,target.mode,accepted,target.groups);
          if(target.supplement){
            if((accepted.length||target.repair)&&!morphologicalScopes) throw Error('Alternate witness overlaps ordinary supplement at '+bookId+' '+chapter+':'+verse);
            const candidate=target.supplement;
            const shard=chapters.get(file)||{witnesses:[],editions:{}};
            (shard.sameVerse||={})[verse]=candidate;
            chapters.set(file,shard);
            const listed=(((index.kjv||={})[bookId]||={})[chapter]||=[]);
            if(!listed.includes(verse))listed.push(verse);
            const ed=report.editions.kjv, book=ed.books[bookId]||=metrics();
            for(const row of [ed,book]){
              if(!accepted.length&&!target.repair)row.improvedVerses++;
              row.groups+=candidate.groups.length;
              count(row.methods,'scrivener-same-verse');
              for(const word of tokens(kjvText).filter(word=>candidate.groups.some(group=>includes(group,word)))){
                row.occurrences++;
                if(Object.hasOwn(priority,word.term)) count(row.priority,word.term);
              }
            }
          }
          if(target===kjv&&(testPriority(location,convergence)||anchoredPhrases&&['1-thessalonians','galatians','2-peter','philippians'].includes(bookId)||morphologicalScopes&&['1-timothy','2-timothy','colossians','1-peter'].includes(bookId))){
            const selected=target.groups.concat(accepted.map(row=>row.group),target.supplement?.groups||[],target.repair?.groups||[]);
            const remaining=tokens(target.context.verseText).filter(word=>!selected.some(group=>includes(group,word))&&
              ![...target.context.verseText.matchAll(/\[[^\]]*\]/g)].some(mark=>mark.index<=word.start&&mark.index+mark[0].length>=word.end));
            const book=report.priorityBooks[bookId]||={verses:0,fullyAligned:0,remaining:{}};
            book.verses++;
            if(!remaining.length) book.fullyAligned++;
            else book.remaining[chapter+':'+verse]=remaining.map(word=>word.displayWord);
          }
        }
      }
    }
  }

  if(residualRows&&Object.keys(report.newTestamentReview).length!==residualRows.size)
    throw Error('Shell 96 residual review omitted a New Testament verse');

  function write(file,value){
    const bytes=Buffer.from(JSON.stringify(value)+'\n');
    const out=path.join(output,file);
    fs.mkdirSync(path.dirname(out),{recursive:true});
    fs.writeFileSync(out,bytes);
    report.files[file]={bytes:bytes.length,gzipBytes:gzipSync(bytes).length,sha256:sha(bytes)};
  }
  for(const [file,shard] of chapters) write(file,shard);
  write('index.json',index);
  return report;
}

if(require.main===module){
  const [osis,scrivener,notice,ult,uhb,ugnt,berean,output,report,mode,stepDirectory]=process.argv.slice(2);
  if(!report) throw Error('Expected CrossWire OSIS, Scrivener JSON and README, ULT, UHB, UGNT, Berean TSV, fresh output and report');
  const stages=['continuation','growth','completion','expansion','advancement','convergence','corpus-completion','anchored-phrases','morphological-scopes','phrase-evidence','residual-evidence','corpus-evidence','next-corpus-evidence'];
  const stage=stages.indexOf(mode);
  build({osis,scrivener,notice,ult,uhb,ugnt,berean,output,continuation:stage>=0,growth:stage>=1,completion:stage>=2,
    expansion:stage>=3,advancement:stage>=4,convergence:stage>=5,corpusCompletion:stage>=6,anchoredPhrases:stage>=7,morphologicalScopes:stage>=8,phraseEvidence:stage>=9,residualEvidence:stage>=10,stepDirectory,corpusEvidence:stage>=11,nextCorpusEvidence:stage>=12})
    .then(value=>fs.writeFileSync(report,JSON.stringify(value,null,2)+'\n'))
    .catch(error=>{console.error(error);process.exitCode=1;});
}

module.exports={build,sourceFiles,alternateRecords};
