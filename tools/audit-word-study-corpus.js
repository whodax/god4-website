'use strict';

const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {TRANSLATIONS,loadBibleLibrary,READER_TOKEN_PATTERN,normalizeDictionaryTerm}=require('./audit-word-study-coverage');
const {provider}=require('./import-web-alignment');
const {studyClass}=require('./word-study-grammar');
const canon=require('../js/bible/canon');
const root=path.resolve(__dirname,'..');
const repo=file=>path.join(root,file);
const read=file=>JSON.parse(fs.readFileSync(repo(file),'utf8'));
const editionList=TRANSLATIONS.concat({id:'dra',file:'dra.js',variable:'draLibrary'});
const priority=require('../data/word-study/web-common-words.json').entries;
const base='data/word-study/alignment/';
const baseline='99d5deb81ce7ddac555f61a5d0a8f87923e3988f';

function tokens(text){
  return [...text.matchAll(READER_TOKEN_PATTERN)].map(word=>({
    start:word.index,end:word.index+word[0].length,term:normalizeDictionaryTerm(word[0]),displayWord:word[0]
  }));
}
function counts(){return {verseSlots:0,verses:0,anyAlignedVerses:0,fullyAlignedVerses:0,eligibleWords:0,
  suppliedWords:0,verifiedWords:0,linkedContextDefinitions:0,sources:{}};}
function merge(total,chapter){
  for(const [key,value] of Object.entries(chapter)) if(typeof value==='number') total[key]+=value;
  for(const [key,n] of Object.entries(chapter.sources)) total.sources[key]=(total.sources[key]||0)+n;
}
function supplied(text,id){
  return id==='kjv'?[...text.matchAll(/\[[^\]]*\]/g)].map(word=>[word.index,word.index+word[0].length]):[];
}

function runtime(inputCode,researchBase,contextCatalog,options={}){
  const realm=vm.createContext({BibleCanon:canon,AbortController,setTimeout,clearTimeout,crypto:require('node:crypto').webcrypto,TextEncoder,atob:value=>Buffer.from(value,'base64').toString('latin1'),async fetch(file){
    const relative=file.replace(/^\//,'');
    options.onRead?.(relative);
    const reviewed=researchBase&&relative.startsWith(base)&&/^kjv-(?:reviewed|catalog-route)\//.test(relative.slice(base.length));
    const contextPrefix=base+'kjv-context/';
    const filename=contextCatalog&&relative.startsWith(contextPrefix)?path.join(contextCatalog,relative.slice(contextPrefix.length)):
      reviewed?path.join(researchBase,relative.slice(base.length)):repo(relative);
    const override=options.readAsset?.(relative);
    const text=async()=>override===undefined?fs.readFileSync(filename,'utf8'):override.toString();
    return {ok:override===undefined?fs.existsSync(filename):override!==null,text,json:async()=>JSON.parse(await text())};
  }});
  const code=inputCode||fs.readFileSync(repo('js/word-study/alignment.js'),'utf8');
  // Collect coordinate gates from the actual production catalog without exporting them to the Reader.
  vm.runInContext(code.replace('lookup:createProvider(reviewedCatalog).lookup};',
    'catalog:reviewedCatalog,sourceIdentities:{trSource,webSource,webExpanded,webBerean,webConsensus,webClearHebrew,webClearGreek},lookup:createProvider(reviewedCatalog).lookup};'),realm);
  return realm.WordStudyAlignment;
}

function dictionary(){
  const context=vm.createContext({async fetch(file){
    const filename=repo(file.replace(/^\//,''));
    return {ok:fs.existsSync(filename),json:async()=>JSON.parse(fs.readFileSync(filename,'utf8'))};
  }});
  for(const name of ['provider','local-provider','sense-selector','dictionary-provider']){
    vm.runInContext(fs.readFileSync(repo('js/word-study/'+name+'.js'),'utf8'),context);
  }
  return context.WordStudyProvider;
}
function countEnglish(text,id,summary){
  const excluded=supplied(text,id),words=tokens(text);
  const eligible=words.filter(word=>!excluded.some(([a,b])=>a<word.end&&b>word.start));
  summary.eligibleWords+=eligible.length;
  summary.suppliedWords+=words.length-eligible.length;
  return eligible;
}
function reportEthiopian(){
  const books={}, total=counts();
  for(const {id} of read('data/ethiopian-readings/books.json')){
    const metrics=counts(), sections={};
    for(const section of read('data/ethiopian-readings/'+id+'.json').sections){
      const summary=counts();
      summary.verseSlots=section.lines.length;
      for(const [,text] of section.lines) if(text.trim()){
        summary.verses++;
        countEnglish(text,'ethiopian',summary);
      }
      const label=section.id??Object.keys(sections).length+1;
      if(Object.hasOwn(sections,label)) throw Error('Duplicate Ethiopian section '+id+'/'+label);
      sections[label]=summary;
      merge(metrics,summary);
    }
    books[id]={...metrics,sections};
    merge(total,metrics);
  }
  return {...total,unit:'displayed lines, including prose entries',books};
}

async function run({includeCorpus=true,includeExtensions=true,includeContinuations=true,includeGrowth=true,includeCompletion=true,includeKjvExpansion=true,includeKjvAdvancement=true,includeKjvConvergence=true,includeKjvCorpusCompletion=true,includeKjvAnchored=true,includeKjvMorphology=true,includeKjvPhrases=true,includeKjvResidual=true,includeKjvScopes=true,includeKjvScopeExpansion=true,includeKjvReview=true,definitionBaseline=null,definitionBaselineStage=93,definitionBaselineCatalog,definitionBaselineContext,reviewCatalog,contextCatalog,reviewCode,kjvBooks,inspectKjvVerse,chapterSelection,inspectVerse}={}){
  const engine=runtime(reviewCode,reviewCatalog,contextCatalog), lookup=provider(), definitions=dictionary();
  const baselineDefinitions=definitionBaseline?runtime(definitionBaseline,definitionBaselineCatalog,definitionBaselineContext):null;
  const baselineSources=new Map(baselineDefinitions?Object.entries(engine.sourceIdentities)
    .map(([name,source])=>[source,baselineDefinitions.sourceIdentities[name]]):[]);
  const definitionSnapshot=(records,alignment)=>{
    if(!baselineDefinitions)return null;
    const source=baselineSources.get(alignment?.source);
    return {records,alignment:source?{...alignment,source}:alignment};
  };
  const preservedDefinitions={};
  let preservedGrammar=0;
  const key=({translationId,bookId,chapter,verse})=>[translationId,bookId,chapter,verse].join(':');
  const inline=new Set(engine.catalog.map(key));
  const indexes=Object.fromEntries(['web','kjv-tr','editions'].map(id=>[id,read(base+id+'/index.json')]));
  const scrivener=includeCorpus&&engine.lookupScrivenerWitness&&fs.existsSync(repo(base+'kjv-scrivener/index.json'))?read(base+'kjv-scrivener/index.json'):null;
  const corpus=includeCorpus&&engine.lookupCorpus&&fs.existsSync(repo(base+'corpus/index.json'))?read(base+'corpus/index.json'):null;
  const extensions=includeExtensions&&engine.lookupExtension&&fs.existsSync(repo(base+'extensions/index.json'))?read(base+'extensions/index.json'):null;
  const continuation=includeContinuations&&engine.lookupContinuation&&fs.existsSync(repo(base+'continuations/index.json'))?read(base+'continuations/index.json'):null;
  const growth=includeGrowth&&engine.lookupGrowth&&fs.existsSync(repo(base+'growth/index.json'))?read(base+'growth/index.json'):null;
  const completion=includeCompletion&&engine.lookupCompletion&&fs.existsSync(repo(base+'kjv-completion/index.json'))?read(base+'kjv-completion/index.json'):null;
  const kjvExpansion=includeKjvExpansion&&engine.lookupKjvExpansion&&fs.existsSync(repo(base+'kjv-expansion/index.json'))?read(base+'kjv-expansion/index.json'):null;
  const advancement=includeKjvAdvancement&&engine.lookupKjvAdvancement&&fs.existsSync(repo(base+'kjv-advancement/index.json'))?read(base+'kjv-advancement/index.json'):null;
  const convergence=includeKjvConvergence&&engine.lookupKjvConvergence&&fs.existsSync(repo(base+'kjv-convergence/index.json'))?read(base+'kjv-convergence/index.json'):null;
  const corpusCompletion=includeKjvCorpusCompletion&&engine.lookupKjvCorpusCompletion&&fs.existsSync(repo(base+'kjv-corpus-completion/index.json'))?read(base+'kjv-corpus-completion/index.json'):null;
  const anchored=includeKjvAnchored&&engine.lookupKjvAnchored&&fs.existsSync(repo(base+'kjv-anchored/index.json'))?read(base+'kjv-anchored/index.json'):null;
  const morphological=includeKjvMorphology&&engine.lookupKjvMorphology&&fs.existsSync(repo(base+'kjv-morphology/index.json'))?read(base+'kjv-morphology/index.json'):null;
  const phrases=includeKjvPhrases&&engine.lookupKjvPhrases&&fs.existsSync(repo(base+'kjv-phrases/index.json'))?read(base+'kjv-phrases/index.json'):null;
  const residual=includeKjvResidual&&engine.lookupKjvResidual&&fs.existsSync(repo(base+'kjv-residual/index.json'))?read(base+'kjv-residual/index.json'):null;
  const scopes=includeKjvScopes&&engine.lookupKjvScopes&&fs.existsSync(repo(base+'kjv-scopes/index.json'))?read(base+'kjv-scopes/index.json'):null;
  const scopeExpansion=includeKjvScopeExpansion&&engine.lookupKjvScopeExpansion&&fs.existsSync(repo(base+'kjv-scope-expansion/index.json'))?read(base+'kjv-scope-expansion/index.json'):null;
  const reviewIndex=reviewCatalog?path.join(reviewCatalog,'kjv-reviewed/index.json'):repo(base+'kjv-reviewed/index.json');
  const reviewed=includeKjvReview&&engine.lookupKjvReview&&fs.existsSync(reviewIndex)?JSON.parse(fs.readFileSync(reviewIndex,'utf8')):null;
  const report={version:1,baseline:residual?'0ef2842bf05f22d2f9da90c68d3e183f23c9e3a9':phrases?'9beefb50827f5c66c2125284bf65d5e63f6eae42':morphological?'093b792a78c4e84da8c476a3cb26f28ab8707138':anchored?'83230d405f9600209d065a6a28beb2b6fca98cdd':corpusCompletion?'e250fcebe670abc8a3cfb548ae95785e78bade77':convergence?'b938c105a2f7a8c0225a72a3c4542e019db138df':advancement?'35a45705272025da237bcbb69c4b1694e5202305':kjvExpansion?'5b5e57321e59c41f91f76b74a38dbfa6dbb41863':completion?'574bf8770c413c1516dc2ea27137ede4cb641aa5':growth?'d0092b6fffd737329bf1c95f61ca5fcac367b577':continuation?'170063fcbb98fb7222202194ff986527032adef4':extensions?'748defc3fa1628dd79575ff3ca492a6a0836f8b0':baseline,coverageRule:'Aligned spans cover every eligible Reader word in a fully aligned verse. KJV supplied words counted separately.',
    editions:{},ethiopian:reportEthiopian(),priority:{},cohorts:{
      shell83:read('docs/shell-83-edition-publication.json').initialBreakdown,
      webReview:read('docs/shell-81-crosswalk-report.json').counts,
      kjvNT:read('docs/shell-83-kjv-residual.json').unchangedReasons}};
  if(continuation) report.grammar={verifiedOccurrences:0,proposed:[]};
  if(definitionBaselineStage>=95)report.kjvDefinitionGains={previouslyAligned:0,newlyAligned:0};
  if(residual)report.kjvResidualPublication={byLanguage:{},byMethod:{},runtimeWithheldGroups:0};
  if(scopes){
    report.baseline='adb932eebf867bebf672861b13d72f5fd782c705';
    report.kjvScopesPublication={byLanguage:{},runtimeAppliedGroups:0};
    report.kjvGrammaticalExplanations={};
  }
  if(scopeExpansion){
    report.baseline='560714a3b24eb4857553f2f00a06d125d639f4c9';
    report.kjvScopeExpansionPublication={byLanguage:{},runtimeAppliedGroups:0};
  }
  for(const {id,file,variable} of editionList){
    if(kjvBooks&&id!=='kjv') continue;
    if(chapterSelection&&![...chapterSelection].some(x=>x.startsWith(id+':')))continue;
    const text=loadBibleLibrary(file,variable), result={...counts(),books:{}};
    const wordForms=Object.fromEntries(Object.keys(priority).map(form=>[form,{eligible:0,verified:0,linkedContext:0,definition:null}]));
    const examples=new Map();
    const kjvForms=completion&&id==='kjv'?new Map():null;
    for(const book of canon.order(id)){
      if(kjvBooks&&!kjvBooks.has(book)) continue;
      if(chapterSelection&&![...chapterSelection].some(x=>x.startsWith(id+':'+book+':')))continue;
      const metrics=counts(),chapters={};
      for(const [label,data] of Object.entries(text[book]||{})){
        if(!Array.isArray(data?.verses)) continue;
        const chapter=Number(label),summary=counts();
        if(chapterSelection&&!chapterSelection.has([id,book,chapter].join(':')))continue;
        const primaryFile=base+'kjv/'+book+'/'+chapter+'.json';
        const primary= id==='kjv'&&fs.existsSync(repo(primaryFile))?read(primaryFile):{};
        const residualVerses=residual?.[id]?.[book]?.[chapter];
        const residualChapter=residualVerses?read(base+'kjv-residual/'+book+'/'+chapter+'.json'):null;
        const scopesVerses=scopes?.[id]?.[book]?.[chapter];
        const scopesChapter=scopesVerses?read(base+'kjv-scopes/'+book+'/'+chapter+'.json'):null;
        const scopeExpansionVerses=scopeExpansion?.[id]?.[book]?.[chapter];
        const reviewedVerses=reviewed?.[id]?.[book]?.[chapter];
        const scopeExpansionChapter=scopeExpansionVerses?read(base+'kjv-scope-expansion/'+book+'/'+chapter+'.json'):null;
        summary.verseSlots=data.verses.length;
        for(const [i,verseText] of data.verses.entries()){
          if(!verseText?.trim()) continue;
          const verse=i+1, eligible=countEnglish(verseText,id,summary);
          const context={translationId:id,bookId:book,chapter,verse,verseText};
          summary.verses++;
          for(const word of eligible) if(Object.hasOwn(wordForms,word.term)){
            wordForms[word.term].eligible++;
            if(!examples.has(word.term)) examples.set(word.term,{...context,displayWord:word.displayWord,lookupTerm:word.displayWord});
          }
          if(kjvForms) for(const word of eligible){
            const row=kjvForms.get(word.term)||{eligible:0,verified:0,linkedContext:0};
            row.eligible++;
            kjvForms.set(word.term,row);
          }
          const inspect=(id==='kjv'&&inspectKjvVerse)||inspectVerse;
          if(!inspect&&!inline.has(key(context))&&!primary[verse]&&!(id==='web'&&indexes.web[book]?.includes(chapter))&&
            !(id==='kjv'&&indexes['kjv-tr'][book]?.[chapter]?.includes(verse))&&
            !indexes.editions[id]?.[book]?.[chapter]?.includes(verse)&&!corpus?.[id]?.[book]?.[chapter]?.includes(verse)&&
            !(id==='kjv'&&scrivener?.[book]?.[chapter]?.includes(verse))&&
            !extensions?.[id]?.[book]?.[chapter]?.includes(verse)&&!continuation?.[id]?.[book]?.[chapter]?.includes(verse)&&
            !growth?.[id]?.[book]?.[chapter]?.includes(verse)&&!completion?.[id]?.[book]?.[chapter]?.includes(verse)&&!kjvExpansion?.[id]?.[book]?.[chapter]?.includes(verse)&&!advancement?.[id]?.[book]?.[chapter]?.includes(verse)&&!convergence?.[id]?.[book]?.[chapter]?.includes(verse)&&!corpusCompletion?.[id]?.[book]?.[chapter]?.includes(verse)&&!anchored?.[id]?.[book]?.[chapter]?.includes(verse)&&!morphological?.[id]?.[book]?.[chapter]?.includes(verse)&&!phrases?.[id]?.[book]?.[chapter]?.includes(verse)&&!residualVerses?.includes(verse)&&!scopesVerses?.includes(verse)&&!scopeExpansionVerses?.includes(verse)&&!reviewedVerses?.includes(verse)) continue;
          let {records}=await lookup.lookupVerse(context);
          const primaryRecords=records;
          let resolved;
          if(engine.resolveBase){
            const base=await engine.resolveBase({...context,alignmentTextVerified:true},{records},{includeCorpus});
            records=base.records;resolved=base.alignment;
          }else{
          resolved=engine.lookup(context,records);
          if(resolved?.status!=='available'&&id==='kjv'&&indexes['kjv-tr'][book]?.[chapter]?.includes(verse)){
            const alternate=await engine.lookupKjvWitness(context);
            if(alternate?.records){records=alternate.records;resolved=alternate.alignment;}
          }
          if(resolved?.status!=='available'&&(primary[verse]||id==='web'&&indexes.web[book]?.includes(chapter)))
            resolved=await engine.lookupChapter(context,records);
          if(resolved?.status!=='available'&&indexes.editions[id]?.[book]?.[chapter]?.includes(verse))
            resolved=await engine.lookupEdition(context,records);
          if(resolved?.status!=='available'&&corpus?.[id]?.[book]?.[chapter]?.includes(verse))
            resolved=await engine.lookupCorpus(context,records);
          if(resolved?.status!=='available'&&id==='kjv'&&scrivener?.[book]?.[chapter]?.includes(verse)){
            const alternate=await engine.lookupScrivenerWitness(context);
            if(alternate?.records){records=alternate.records;resolved=alternate.alignment;}
          }
          }
          if(extensions?.[id]?.[book]?.[chapter]?.includes(verse)){
            const supplement=await engine.lookupExtension(context,records,resolved);
            if(!supplement) throw Error('Published extension unavailable for '+key(context));
            records=supplement.records;
            resolved=supplement.alignment;
          }
          if(continuation?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupContinuation(context,records,resolved);
            if(!extra) throw Error('Published continuation unavailable for '+key(context));
            records=extra.records;
            resolved=extra.alignment;
          }
          if(growth?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupGrowth(context,records,resolved);
            if(!extra) throw Error('Published growth record unavailable for '+key(context));
            records=extra.records;
            resolved=extra.alignment;
          }
          if(completion?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupCompletion(context,records,resolved);
            if(!extra) throw Error('Published KJV completion record unavailable for '+key(context));
            records=extra.records;
            resolved=extra.alignment;
          }
          if(kjvExpansion?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupKjvExpansion(context,records,resolved);
            if(!extra) throw Error('Published KJV expansion record unavailable for '+key(context));
            if(resolved?.status==='available'&&(extra.records!==records||
              !resolved.groups.every((group,i)=>group===extra.alignment.groups[i]))) {
              throw Error('Accepted KJV witness or group changed at '+key(context));
            }
            records=extra.records;
            resolved=extra.alignment;
          }
          if(advancement?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupKjvAdvancement(context,records,resolved);
            if(!extra) throw Error('Published KJV advancement unavailable for '+key(context));
            if(resolved?.status==='available'&&(!records.every((record,i)=>extra.records[i]===record)||!resolved.groups.every((group,i)=>extra.alignment.groups[i]===group))) throw Error('Accepted KJV witness or alignment changed at '+key(context));
            records=extra.records;resolved=extra.alignment;
          }
          if(convergence?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupKjvConvergence(context,records,resolved);
            if(!extra) throw Error('Published KJV convergence unavailable for '+key(context));
            if(resolved?.status==='available'&&(!records.every((record,i)=>extra.records[i]===record)||!resolved.groups.every((group,i)=>extra.alignment.groups[i]===group))) throw Error('Accepted KJV witness or alignment changed at '+key(context));
            records=extra.records;resolved=extra.alignment;
          }
          if(corpusCompletion?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupKjvCorpusCompletion(context,records,resolved);
            if(!extra) throw Error('Published KJV corpusCompletion unavailable for '+key(context));
            if(resolved?.status==='available'&&(!records.every((record,i)=>extra.records[i]===record)||!resolved.groups.filter(group=>!extra.removed?.includes(group)).every((group,i)=>extra.alignment.groups[i]===group))) throw Error('Accepted KJV witness or alignment changed at '+key(context));
            records=extra.records;resolved=extra.alignment;
          }
          if(anchored?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupKjvAnchored(context,records,resolved);
            if(!extra) throw Error('Published KJV anchored unavailable for '+key(context));
            if(resolved?.status==='available'&&(!records.every((record,i)=>extra.records[i]===record)||!resolved.groups.filter(group=>!extra.removed?.includes(group)).every((group,i)=>extra.alignment.groups[i]===group))) throw Error('Accepted KJV witness or alignment changed at '+key(context));
            records=extra.records;resolved=extra.alignment;
          }
          let beforeDefinitions=definitionBaselineStage===93?definitionSnapshot(records,resolved):null;
          if(morphological?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupKjvMorphology(context,records,resolved);
            if(!extra) throw Error('Published KJV morphological unavailable for '+key(context));
            if(resolved?.status==='available'&&(!records.every((record,i)=>extra.records[i]===record)||!resolved.groups.filter(group=>!extra.removed?.includes(group)).every((group,i)=>extra.alignment.groups[i]===group))) throw Error('Accepted KJV witness or alignment changed at '+key(context));
            if(extra.removed?.length){
              const allowed=require('./word-study-kjv-morphology-evidence.json').syntax[[book,chapter,verse].join(':')]?.remove;
              const actual=extra.removed.map(group=>[group.english.map(({start,end})=>[start,end]),group.original]);
              if(JSON.stringify(actual)!==JSON.stringify(allowed)) throw Error('Unreviewed ownership correction at '+key(context));
              const covers=(group,word)=>group.english.some(span=>span.start<=word.start&&span.end>=word.end);
              if(eligible.some(word=>extra.removed.some(group=>covers(group,word))&&!extra.alignment.groups.some(group=>covers(group,word))))
                throw Error('Previously verified English word lost at '+key(context));
            }
            records=extra.records;resolved=extra.alignment;
          }
          if(definitionBaselineStage===94)beforeDefinitions=definitionSnapshot(records,resolved);
          if(phrases?.[id]?.[book]?.[chapter]?.includes(verse)){
            const extra=await engine.lookupKjvPhrases(context,records,resolved);
            if(!extra) throw Error('Published KJV phrase unavailable for '+key(context));
            if(!records.every((record,i)=>extra.records[i]===record)||
              resolved?.status==='available'&&!resolved.groups.every((group,i)=>extra.alignment.groups[i]===group)){
              throw Error('Accepted Shell 94 witness or alignment changed at '+key(context));
            }
            records=extra.records;resolved=extra.alignment;
          }
          if(definitionBaselineStage===95)beforeDefinitions=definitionSnapshot(records,resolved);
          if(residualVerses?.includes(verse)){
            const extra=await engine.lookupKjvResidual(context,records,resolved);
            if(!extra)throw Error('Published KJV residual scope unavailable for '+key(context));
            const unchanged=resolved?.status==='available'?resolved.groups.filter(group=>!extra.removed?.includes(group)):[];
            if(!records.every((record,i)=>extra.records[i]===record)||!unchanged.every((group,i)=>extra.alignment.groups[i]===group))
              throw Error('Accepted Shell 95 witness or alignment changed at '+key(context));
            if(extra.removed?.length){
              const allowed=require('./word-study-kjv-residual-evidence.json').syntax[[book,chapter,verse].join(':')]?.remove;
              const removed=extra.removed.map(group=>[group.english.map(({start,end})=>[start,end]),group.original]);
              if(JSON.stringify(allowed)!==JSON.stringify(removed))throw Error('Unreviewed Shell 96 correction at '+key(context));
              const covers=(group,word)=>group.english.some(span=>span.start<=word.start&&word.end<=span.end);
              if(eligible.some(word=>extra.removed.some(group=>covers(group,word))&&!extra.alignment.groups.some(group=>covers(group,word))))
                throw Error('Previously verified English word lost at '+key(context));
            }
            const originalGroups=resolved?.status==='available'?resolved.groups:[];
            const published=residualChapter;
            const ordinary=published.editions.kjv?.[verse];
            const added=extra.alignment.groups.filter(group=>!originalGroups.includes(group));
            const expected=(ordinary?.[2]?.length||0)+(published.crossVerse?.[verse]?.groups.length||0)+
              (published.sameVerse?.[verse]?.groups.length||0);
            report.kjvResidualPublication.runtimeWithheldGroups+=expected-added.length;
            const isCovered=(word,group)=>group.english.some(span=>span.start<=word.start&&span.end>=word.end);
            for(const word of eligible){
              if(originalGroups.some(group=>isCovered(word,group)))continue;
              const owner=added.find(group=>isCovered(word,group));
              if(!owner)continue;
              const language=extra.records[owner.original[0]].language;
              const methods=owner.source.title;
              const summary=report.kjvResidualPublication;
              summary.byLanguage[language]=(summary.byLanguage[language]||0)+1;
              summary.byMethod[methods]=(summary.byMethod[methods]||0)+1;
            }
            records=extra.records;resolved=extra.alignment;
          }
          if(definitionBaselineStage===96)beforeDefinitions=definitionSnapshot(records,resolved);
          if(scopesVerses?.includes(verse)){
            const extra=await engine.lookupKjvScopes(context,records,resolved);
            const originalGroups=resolved?.status==='available'?resolved.groups:[];
            if(!extra||!records.every((record,i)=>extra.records[i]===record)||
              !originalGroups.every((group,i)=>extra.alignment.groups[i]===group)||extra.removed)
              throw Error('Published Shell 97 row unavailable or an accepted group changed at '+key(context));
            const added=extra.alignment.groups.slice(originalGroups.length);
            const expected=(scopesChapter.editions.kjv?.[verse]?.[2]?.length||0)+
              (scopesChapter.crossVerse?.[verse]?.groups.length||0)+(scopesChapter.sameVerse?.[verse]?.groups.length||0);
            if(added.length!==expected)throw Error('Reader withheld a published Shell 97 group at '+key(context));
            const counts=report.kjvScopesPublication;
            counts.runtimeAppliedGroups+=added.length;
            for(const word of eligible){
              const owner=added.find(group=>group.english.some(span=>span.start<=word.start&&span.end>=word.end));
              if(!owner)continue;
              const language=extra.records[owner.original[0]].language;
              counts.byLanguage[language]=(counts.byLanguage[language]||0)+1;
            }
            records=extra.records;resolved=extra.alignment;
          }
          if(definitionBaselineStage===97)beforeDefinitions=definitionSnapshot(records,resolved);
          if(scopeExpansionVerses?.includes(verse)){
            const extra=await engine.lookupKjvScopeExpansion(context,records,resolved);
            const originalGroups=resolved?.status==='available'?resolved.groups:[];
            if(!extra||!records.every((record,i)=>extra.records[i]===record)||
              !originalGroups.every((group,i)=>extra.alignment.groups[i]===group)||extra.removed)
              throw Error('Published Shell 98 row unavailable or an accepted group changed at '+key(context));
            const added=extra.alignment.groups.slice(originalGroups.length);
            const expected=(scopeExpansionChapter.editions.kjv?.[verse]?.[2]?.length||0)+
              (scopeExpansionChapter.crossVerse?.[verse]?.groups.length||0)+(scopeExpansionChapter.sameVerse?.[verse]?.groups.length||0);
            if(added.length!==expected)throw Error('Reader withheld a published Shell 98 group at '+key(context));
            const counts=report.kjvScopeExpansionPublication;
            counts.runtimeAppliedGroups+=added.length;
            for(const word of eligible){
              const owner=added.find(group=>group.english.some(span=>span.start<=word.start&&span.end>=word.end));
              if(!owner)continue;
              const language=extra.records[owner.original[0]].language;
              counts.byLanguage[language]=(counts.byLanguage[language]||0)+1;
            }
            records=extra.records;resolved=extra.alignment;
          }
          if(definitionBaselineStage===98)beforeDefinitions=definitionSnapshot(records,resolved);
          if(definitionBaselineStage>=99){
            beforeDefinitions=definitionSnapshot(records,resolved);
            if(beforeDefinitions){
              beforeDefinitions.alignment=baselineDefinitions.refineKjv?.(context,records,beforeDefinitions.alignment)||
                beforeDefinitions.alignment;
              if(definitionBaselineCatalog&&reviewedVerses?.includes(verse)){
                const precedent=await baselineDefinitions.lookupKjvReview(context,records,beforeDefinitions.alignment);
                if(precedent){
                  beforeDefinitions.records=precedent.records;
                  beforeDefinitions.alignment=precedent.alignment;
                }
              }
            }
          }
          resolved=engine.refineKjv?.(context,records,resolved)||resolved;
          if(reviewedVerses?.includes(verse)){
            const reviewed=await engine.lookupKjvReview(context,records,resolved);
            let previousPosition=-1;
            const lostGroup=reviewed&&resolved?.groups?.some(group=>{
              if(reviewed.replacedGroups.includes(group)) return false;
              previousPosition=reviewed.alignment.groups.indexOf(group,previousPosition+1);
              return previousPosition<0;
            });
            if(!reviewed||lostGroup||records.some((record,i)=>reviewed.records[i]!==record)) throw Error('KJV review failed exact publication at '+key(context));
            resolved=reviewed.alignment;
            records=reviewed.records;
          }
          if(id==='web'&&engine.lookupWebReview){const reviewed=await engine.lookupWebReview({...context,alignmentTextVerified:true},records);if(reviewed){records=reviewed.records;resolved=reviewed.alignment;}}
          if(inspect) await inspect(context,records,resolved,eligible,beforeDefinitions,{records:primaryRecords});
          if(resolved?.status!=='available') continue;
          let matched=0;
          for(const word of eligible){
            if(continuation&&id==='kjv'&&(['philemon','titus','matthew'].includes(book)||
              completion&&resolved.groups.some(group=>group.grammatical))){
              const classification=studyClass(context,word,resolved);
              if(classification.category==='verified-grammatical') report.grammar.verifiedOccurrences++;
              if(classification.proposed) report.grammar.proposed.push({book,chapter,verse,word:word.displayWord,...classification});
            }
            if(!resolved.groups.some(group=>group.english.some(span=>span.start<=word.start&&span.end>=word.end))) continue;
            matched++;
            const study={...context,displayWord:word.displayWord,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true};
            let linked=engine.contextualDefinition(study,records,resolved);
            const grammar=!linked&&id==='kjv'&&report.kjvGrammaticalExplanations?
              engine.contextualGrammar(study,records,resolved):null;
            if(contextCatalog&&!linked&&!grammar&&id==='kjv'){
              linked=await engine.lookupKjvContext?.({...study,alignmentTextVerified:true},records,resolved);
            }
            if(beforeDefinitions?.alignment?.status==='available'){
              let earlier=baselineDefinitions.contextualDefinition(study,beforeDefinitions.records,beforeDefinitions.alignment);
              const priorGrammar=id==='kjv'&&!earlier&&definitionBaselineStage>=97?
                baselineDefinitions.contextualGrammar(study,beforeDefinitions.records,beforeDefinitions.alignment):null;
              if(id==='kjv'&&definitionBaselineContext&&!earlier&&!priorGrammar)
                earlier=await baselineDefinitions.lookupKjvContext({...study,alignmentTextVerified:true},beforeDefinitions.records,beforeDefinitions.alignment);
              if(earlier){
                if(JSON.stringify(earlier)!==JSON.stringify(linked))throw Error('Accepted definition changed at '+key(context)+' '+word.displayWord);
                preservedDefinitions[id]=(preservedDefinitions[id]||0)+1;
              }else if(id==='kjv'&&linked&&report.kjvDefinitionGains){
                const previous=beforeDefinitions.alignment.groups.some(group=>
                  group.english.some(span=>span.start<=word.start&&span.end>=word.end));
                report.kjvDefinitionGains[previous?'previouslyAligned':'newlyAligned']++;
              }
              if(priorGrammar){
                if(JSON.stringify(priorGrammar)!==JSON.stringify(grammar))
                  throw Error('Accepted grammar explanation changed at '+key(context)+' '+word.displayWord);
                preservedGrammar++;
              }
            }else if(id==='kjv'&&linked&&report.kjvDefinitionGains)report.kjvDefinitionGains.newlyAligned++;
            if(linked) summary.linkedContextDefinitions++;
            if(grammar)report.kjvGrammaticalExplanations[grammar.partOfSpeech]=(report.kjvGrammaticalExplanations[grammar.partOfSpeech]||0)+1;
            if(kjvForms){
              const form=kjvForms.get(word.term);
              form.verified++;
              if(linked) form.linkedContext++;
            }
            if(Object.hasOwn(wordForms,word.term)){
              wordForms[word.term].verified++;
              if(linked) wordForms[word.term].linkedContext++;
            }
          }
          if(!matched) continue;
          summary.anyAlignedVerses++;
          if(eligible.length===matched) summary.fullyAlignedVerses++;
          summary.verifiedWords+=matched;
          const origin=resolved.source.title;
          summary.sources[origin]=(summary.sources[origin]||0)+1;
        }
        chapters[chapter]=summary;
        merge(metrics,summary);
      }
      result.books[book]={...metrics,chapters};
      merge(result,metrics);
    }
    for(const [form,example] of examples){
      const hit=await definitions.lookup(example);
      wordForms[form].definition=hit.status==='available'?hit.source:null;
    }
    report.editions[id]=result;
    report.priority[id]=wordForms;
    if(kjvForms) report.kjvTop500=Object.fromEntries([...kjvForms]
      .sort(([a,x],[b,y])=>y.eligible-x.eligible||(a<b?-1:a>b?1:0)).slice(0,500));
  }
  if(baselineDefinitions)report.definitionPreservation=preservedDefinitions;
  if(baselineDefinitions&&definitionBaselineStage>=97)report.kjvGrammarPreservation=preservedGrammar;
  return report;
}

if(require.main===module){
  const [output,baselineCommit,stage]=process.argv.slice(2);
  if(!output) throw Error('Expected a coverage report filename and an optional baseline commit and stage');
  const options={};
  if(baselineCommit||stage){
    if(!/^[a-f0-9]{40}$/.test(baselineCommit)||!/^9[3-8]$/.test(stage))
      throw Error('Expected a full baseline commit SHA and a definition baseline stage from 93 through 98');
    options.definitionBaseline=require('node:child_process').execFileSync('git',
      ['show',baselineCommit+':js/word-study/alignment.js'],{encoding:'utf8',cwd:root});
    options.definitionBaselineStage=Number(stage);
  }
  run(options).then(report=>fs.writeFileSync(output,JSON.stringify(report)+'\n')).catch(error=>{
    console.error(error);process.exitCode=1;
  });
}

module.exports={run,runtime,tokens,supplied};
