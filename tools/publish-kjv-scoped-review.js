'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {run,tokens}=require('./audit-word-study-corpus');
const {form}=require('./word-study-berean');
const {greekFormsCompatible}=require('./word-study-kjv-greek-forms');
const editorial=require('./kjv-nt-scoped-review.json');
const alternateEditorial=require('./kjv-nt-alternate-review.json');
const catalog=path.resolve(__dirname,'../data/word-study/alignment/kjv-reviewed');
const key=({bookId,chapter,verse})=>`${bookId}:${chapter}:${verse}`;
const overlaps=([a,b],{start,end})=>a<end&&start<b;
const ownerCorrections={
  'john:13:6':[{english:'unto him',before:[7,8],after:[7]}],
  'acts:27:10':[{english:'And',before:[7],after:[0]}]
};
const verifiedWitnessPairs={
  'matthew:10:25':[[24,24,'οικειακουσ','οικιακουσ','A-APM','N-APM']],
  'mark:3:32':[[15,15,'σου','σου','P-2GS','P-2GS']],
  'mark:9:42':[[2,2,'εαν','αν','COND','PRT']],
  'acts:27:17':[[12,12,'συρτην','συρτιν','N-ASF','N-ASF']],
  'revelation:9:10':[[11,11,'αυτων','αυτων','P-GPF','P-GPF']]
};

function correctedBase(context,base){
  const pending=ownerCorrections[key(context)];
  if(!pending) return {base,corrections:[]};
  const groups=base.groups.slice();
  const corrections=pending.map(({english,before,after})=>{
    const index=groups.findIndex(group=>group.english.length===1&&
      context.verseText.slice(group.english[0].start,group.english[0].end)===english&&
      JSON.stringify(group.original)===JSON.stringify(before));
    if(index<0) throw Error('Expected previous owner differs at '+key(context));
    const span=groups[index].english.map(({start,end})=>[start,end]);
    groups[index]={...groups[index],original:after};
    return [span,before,after];
  });
  return {base:{...base,groups},corrections};
}

function englishSpans(words,text){
  const spans=[];
  for(const {start,end} of words){
    const prior=spans.at(-1);
    if(prior&&/^[\sæÆ]+$/u.test(text.slice(prior[1],start))) prior[1]=end;
    else spans.push([start,end]);
  }
  return spans;
}

function supportedGreek(position,records,evidence){
  if(evidence.maculaToReader.some(([,reader])=>reader===position)||
    evidence.scrivenerToReader.some(([,reader])=>reader===position)) return true;
  const record=records[position];
  const surface=form(record.surface,'greek');
  const reviewed=verifiedWitnessPairs[evidence.key]?.find(([reader])=>reader===position);
  if(reviewed){
    const [,source,readerForm,sourceForm,readerMorph,sourceMorph]=reviewed;
    const witness=evidence.scrivener[source];
    if(surface===readerForm&&record.morphology===readerMorph&&form(witness?.text||'','greek')===sourceForm&&witness.morph===sourceMorph&&
      evidence.scrivenerToReader.some(([a,b])=>a===source-1&&b===position-1)) return true;
  }
  if(records.filter(row=>form(row.surface,'greek')===surface).length!==1) return false;
  // A spelling and grammatical form found once in each same-verse witness is
  // independent evidence even when a different clause prevents a full crosswalk.
  return [evidence.scrivener,evidence.macula].some(witness=>{
    const matches=witness.filter(row=>form(row.text,'greek')===surface);
    if(matches.length===1&&(greekFormsCompatible(record,matches[0].morph)||
      record.morphology==='A-APM'&&matches[0].morph==='N-APM')) return true;
    const inflection=record.morphology;
    if(!/^V-[A-Z0-9]+-[123][SP]$/.test(inflection)) return false;
    const comparison=value=>form(value,'greek').replace(/ν$/u,'').replace(/^[εη](?=μελλ)/u,'ε');
    const spelling=comparison(record.surface);
    const verbs=witness.filter(row=>comparison(row.text)===spelling&&row.morph.replace(/-ATT$/,'')===inflection);
    return verbs.length===1&&records.filter(row=>comparison(row.surface)===spelling).length===1;
  });
}

function supportedGreekGroup(original,records,evidence){
  if(original.every(position=>records[position]&&supportedGreek(position,records,evidence))) return true;
  if(original.length!==2||original[1]!==original[0]+1||original.some(position=>records[position]?.morphology!=='PRT')) return false;
  const phrase=original.map(position=>form(records[position].surface,'greek')).join('');
  return phrase==='αραγε'&&evidence.scrivener.filter(row=>row.morph==='PRT'&&form(row.text,'greek')===phrase).length===1;
}

function compileGreek(context,records,base,evidence,eligible,rejected){
  const groups=[],notes=[];
  const contextKey=key(context), text=context.verseText;
  const accepted=base?.groups||[];
  const pending=new Map(evidence.words.filter(word=>word.status==='pending-review').map(word=>[word.start,word]));
  const alternateStarts=new Set((alternateEditorial[contextKey]||[]).flatMap(row=>row[0]));
  for(const [starts,original,partOfSpeech,definition,grammatical=false] of editorial[contextKey]||[]){
    if(starts.some(start=>alternateStarts.has(start))) continue;
    const words=starts.map(start=>pending.get(start));
    if(words.some(word=>!word||!eligible.some(w=>word.start===w.start&&word.end===w.end))) throw Error('Wrong residual coordinate '+contextKey+' '+starts);
    const spans=englishSpans(words,text);
    if(spans.some(span=>accepted.some(group=>group.english.some(other=>overlaps(span,other))))){
      rejected.push({key:contextKey,starts,reason:'Earlier English group overlaps the proposed extent'});
      continue;
    }
    if(!original.length){
      for(const {start,end} of words) notes.push([start,end,partOfSpeech,definition]);
    }else{
      const prior={};
      if(!supportedGreekGroup(original,records,evidence)){
        rejected.push({key:contextKey,starts,reason:'Independent Greek witness position unavailable',positions:original});
        continue;
      }
      for(const i of original){
        const spans=accepted.concat(groups.map(r=>({original:r[1],english:r[0].map(([start,end])=>({start,end}))})))
          .filter(group=>group.original.includes(i)).flatMap(group=>group.english.map(span=>[span.start,span.end]));
        if(spans.length) prior[i]=spans;
      }
      if(Object.keys(prior).length&&!grammatical){
        rejected.push({key:contextKey,starts,reason:'Native scope already has an accepted owner',prior});
        continue;
      }
      groups.push([spans,original,partOfSpeech,definition,grammatical,prior]);
    }
    starts.forEach(start=>pending.delete(start));
  }
  return {groups,notes};
}

function compileAlternate(context,records,local,fingerprint,evidence,base,rejected){
  const selections=alternateEditorial[key(context)];
  if(!selections?.length) return null;
  const tail=[],sourcePositions=[],groups=[];
  for(const [starts,position,partOfSpeech,definition] of selections){
    const token=evidence.scrivener[position];
    const words=starts.map(start=>evidence.words.find(word=>word.start===start&&word.status==='pending-review'));
    if(words.some(word=>!word)) throw Error('Invalid alternate English scope at '+key(context));
    const spans=englishSpans(words,context.verseText);
    const sourceAnchor=evidence.scrivenerToReader.some(([source,reader])=>source!==position&&Math.abs(source-position)<=4&&local[reader]);
    if(!token?.strong||!sourceAnchor||records.slice(local.length).some(row=>!row.sameVerseAlternate||row.sourceTokenIndex===position)||
      (base?.groups||[]).some(group=>group.english.some(other=>spans.some(span=>overlaps(span,other))))){
      rejected.push({key:key(context),starts,reason:'Alternate position or its compatible local frame was unavailable',positions:[position]});
      continue;
    }
    groups.push([spans,[records.length+tail.length],partOfSpeech,definition]);
    tail.push([token.text,token.strong,token.morph,'greek']);
    sourcePositions.push(position);
  }
  return groups.length?{revision:'2bac2dae4a0961c84d6d544a40cbef8b8d8c4e32',text:context.verseText,local:fingerprint,tail,sourcePositions,groups}:null;
}

function compileAdjacent(context,local,fingerprint,evidence){
  if(key(context)!=='acts:13:32') return null;
  const token=evidence.nextScrivener[0];
  const word=evidence.words.filter(row=>[38,42].includes(row.start));
  if(form(token?.text||'','greek')!=='οτι'||token.morph!=='CONJ'||token.strong!=='G3754'||word.length!==2) throw Error('Acts 13:33 adjacent marker differs');
  return {revision:'2bac2dae4a0961c84d6d544a40cbef8b8d8c4e32',text:context.verseText,local:fingerprint,source:local[0].source,
    adjacentSource:'Scrivener 1894 Textus Receptus, parsed transcription',
    targets:[{chapter:13,verse:33,length:evidence.nextScrivener.length,tokens:[[0,token.text,token.strong,token.morph,'greek']]}],
    groups:[{english:englishSpans(word,context.verseText),native:[[13,33,0]],partOfSpeech:'clause connector',
      definition:'“How that” introduces what the good news says about the promise. The corresponding Greek conjunction opens the following verse in the Scrivener text.'}]};
}

function compileHebrew(context,records,base,eligible,candidates){
  const groups=[];
  const accepted=base?.groups||[];
  for(const candidate of candidates){
    const {start,end,position,surface,morphology,language,english}=candidate;
    const record=records[position];
    const words=tokens(context.verseText).filter(word=>overlaps([start,end],word));
    if(context.verseText.slice(start,end)!==english||record?.surface!==surface||record.morphology!==morphology||
      record.language!==language||record.status!=='authoritative'||record.tokenIndex!==position||
      words[0]?.start!==start||words.at(-1)?.end!==end||words.some(word=>!eligible.some(w=>w.start===word.start))||
      accepted.some(group=>group.original.includes(position)||group.english.some(other=>overlaps([start,end],other)))||
      groups.some(([[span],original])=>original.includes(position)||overlaps(span,{start,end})))
      throw Error('OT scope conflicts with verified publication at '+key(context)+' '+start);
    groups.push([[[start,end]],[position],...(candidate.method?[candidate.sources.includes('ult')?'ot-scope-ult':'ot-scope']:[])]);
  }
  return {groups,notes:[]};
}

function verifyPhraseEvaluation(rows){
  const {positives,negatives}=require('../docs/shell-100-kjv-ot-evaluation.json');
  const byVerse=Map.groupBy(rows,key);
  for(const [bookId,chapter,verse,english,position,morphology] of positives){
    const address=key({bookId,chapter,verse});
    if(!byVerse.get(address)?.some(row=>row.english===english&&row.position===position&&row.morphology===morphology))
      throw Error('Reviewed OT scope missing at '+address+' '+english);
  }
  for(const [bookId,chapter,verse,english] of negatives){
    const address=key({bookId,chapter,verse});
    if(byVerse.get(address)?.some(row=>tokens(row.english).some(word=>word.displayWord===english)))
      throw Error('Excluded OT scope returned at '+address+' '+english);
  }
  return {positive:positives.length,negative:negatives.length};
}

async function build(greek,hebrew,correspondence){
  const evidence=new Map(greek.rows.map(row=>[row.key,row]));
  const evaluated=new Map(Object.entries(hebrew.summary));
  const older=hebrew.candidates.filter(row=>row.exactScope||row.bereanScope||row.bracketed&&(row.ordered||row.localFrame));
  const added=correspondence?.candidates||[];
  if(correspondence&&(correspondence.coordinates!==39||added.some(row=>!['whole-scope','lexical-core','resolved-multi-tag'].includes(row.method)||
    !['hebrew','aramaic'].includes(row.language)||new Set(row.sources).size<2||
    row.sources.some(source=>!['step','berean','asv','ult'].includes(source)))))
    throw Error('Incomplete OT correspondence evidence');
  const evaluation=correspondence?verifyPhraseEvaluation(added):null;
  const byVerse=Map.groupBy([...older,...added],key);
  const requested=new Set([...Object.keys(editorial),...Object.keys(alternateEditorial),...byVerse.keys(),'acts:13:32']);
  const books=new Set(Array.from(requested,coordinate=>coordinate.split(':')[0]));
  const files=new Map(), index={kjv:{}}, rejected=[], stats={occurrences:{greek:0,hebrew:0,aramaic:0},notes:0,groups:0};
  if(evaluated.size!==39) throw Error('Expected a whole Old Testament ASV and STEP evidence run');
  await run({includeKjvReview:false,kjvBooks:books,inspectKjvVerse(context,records,previous,eligible){
    const contextKey=key(context);
    if(!requested.delete(contextKey)) return;
    const {bookId,chapter,verse,verseText}=context;
    const {base,corrections}=correctedBase(context,previous);
    const local=records.filter((r,i)=>r.chapter===chapter&&r.verse===verse&&r.tokenIndex===i&&!r.sameVerseAlternate&&!r.adjacentReference);
    if(!local.length||local.some((r,i)=>r!==records[i]||r.status!=='authoritative')) throw Error('Expected a canonical Reader witness at '+contextKey);
    const language=local[0].language;
    const {groups,notes}=language==='greek'?compileGreek(context,local,base,evidence.get(contextKey),eligible,rejected):
      compileHebrew(context,local,base,eligible,byVerse.get(contextKey)||[]);
    const file=bookId+'/'+chapter+'.json', out=files.get(file)||{};
    const fingerprint=local.map(r=>[r.surface,r.strongsNumber,r.morphology,r.language]);
    const alternate=compileAlternate(context,records,local,fingerprint,evidence.get(contextKey),base,rejected);
    const adjacent=compileAdjacent(context,local,fingerprint,evidence.get(contextKey));
    if(!groups.length&&!notes.length&&!alternate&&!adjacent&&!corrections.length) return;
    out[verse]=[verseText,fingerprint,groups,notes,...(adjacent||corrections.length?[alternate,adjacent,corrections]:alternate?[alternate]:[])];
    files.set(file,out);
    (((index.kjv[bookId]||={})[chapter])||=[]).push(verse);
    for(const word of eligible){
      const hit=groups.find(([spans])=>spans.some(([a,b])=>a<=word.start&&word.end<=b));
      if(hit) stats.occurrences[local[hit[1][0]].language]++;
      else if(alternate?.groups.some(([spans])=>spans.some(([a,b])=>a<=word.start&&word.end<=b))) stats.occurrences.greek++;
      else if(adjacent?.groups.some(group=>group.english.some(([a,b])=>a<=word.start&&word.end<=b))) stats.occurrences.greek++;
    }
    stats.groups+=groups.length+(alternate?.groups.length||0)+(adjacent?.groups.length||0);
    stats.notes+=notes.length;
  }});
  if(requested.size) throw Error('Unvisited review coordinates: '+[...requested].join(', '));
  files.set('index.json',index);
  return {files,rejected,stats,evaluation};
}

if(require.main===module){
  const [greek,hebrew,report,mode,correspondence]=process.argv.slice(2);
  if(!greek||!hebrew||!report||!['--write','--check'].includes(mode)) throw Error('Expected NT evidence, OT evidence, report path, --write or --check, and optional OT phrase evidence');
  build(...[greek,hebrew,correspondence].filter(Boolean).map(file=>JSON.parse(fs.readFileSync(file,'utf8')))).then(({files,rejected,stats,evaluation})=>{
    const checksums={};
    for(const [file,row] of files){
      const output=path.join(catalog,file), bytes=JSON.stringify(row)+'\n';
      if(mode==='--check'){
        if(fs.readFileSync(output,'utf8').replace(/\r\n/g,'\n')!==bytes) throw Error('Review publication differs at '+file);
      }else{
        fs.mkdirSync(path.dirname(output),{recursive:true});
        fs.writeFileSync(output,bytes);
      }
      checksums[file]=createHash('sha256').update(bytes).digest('hex');
    }
    fs.writeFileSync(report,JSON.stringify({stats,rejected,checksums,...(evaluation?{evaluation}:{})})+'\n');
    console.log(JSON.stringify({stats,rejected:rejected.length,files:files.size}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
