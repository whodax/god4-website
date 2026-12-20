'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {run,tokens}=require('./audit-word-study-corpus');
const {load,positionedStep,pin:stepPin}=require('./word-study-step');
const {form,load:loadBerean,morphology:bereanMorphology}=require('./word-study-berean');
const {sourceFiles}=require('./import-word-study-extensions');
const {readTaggedVerse,osisCodes}=require('./import-crosswire-kjv-alignment');
const {projectExactTypography}=require('./audit-kjv-expansion');
const {ignoreTransparentMarkup}=require('./audit-kjv-residual');
const {forcedPositions}=require('./word-study-positional-growth');
const canon=require('../js/bible/canon');

const revision='b6580247af63991b406f02f612f73deca85235ff';
const samples=require('./kjv-asv-source-sha256.json');
const codeToBook=new Map(canon.sourceBooks('kjv').map(([code,book])=>[code,book]));
const bookToOsis=new Map(canon.order('kjv').map((book,i)=>[book,osisCodes[i]]));
const entities={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>'};
const xml=value=>value.replace(/&(amp|quot|apos|lt|gt|#x[\da-f]+|#\d+);/gi,(_,code)=>
  entities[code]??String.fromCodePoint(code.startsWith('#x')?parseInt(code.slice(2),16):Number(code.slice(1))));
const attributes=text=>Object.fromEntries([...text.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([,key,value])=>[key,xml(value)]));

function readSource(file,pins=samples){
  const data=fs.readFileSync(file);
  const source=data.toString('utf8').replace(/<note\b[\s\S]*?<\/note>/g,'');
  const code=attributes(/<book\b([^>]+)>/.exec(source)?.[1]||'').code;
  if(createHash('sha256').update(data).digest('hex')!==pins[code]) throw Error('ASV source digest mismatch for '+file);
  const verses=new Map();
  const targetExtent=new Map();
  for(const match of source.matchAll(/<verse\b([^>]+)\/>([\s\S]*?)(?=<verse\b|<\/usx>)/g)){
    const header=attributes(match[1]);
    const ref=new RegExp('^'+code+'\\.(\\d+)\\.(\\d+)$').exec(header['x-ref']);
    if(!ref||!header.sid||header['x-supplied-from']) continue;
    const key=ref[1]+':'+ref[2];
    if(verses.has(key)) throw Error('Duplicate ASV verse '+header.sid);
    const rows=[...match[2].matchAll(/<char\b([^>]+)>([^<]*)<\/char>/g)].flatMap(([,attrs,surface])=>{
      const token=attributes(attrs);
      return token.style==='w'&&token['x-id']?[{surface:xml(surface),...token}]:[];
    });
    if(!rows.length||rows.some(row=>row['x-source-ref']&&row['x-source-ref']!==header['x-ref'])||
      new Set(rows.map(row=>row['x-id'])).size!==rows.length) continue;
    verses.set(key,rows);
    const ids=[header['x-added-target-ids'],...rows.map(row=>row['x-target-ids'])].filter(Boolean)
      .flatMap(value=>value.split(/\s+/)).filter(id=>/^t0*[1-9]\d*$/.test(id)).map(id=>Number(id.slice(1)));
    const ordered=[...new Set(ids)].sort((a,b)=>a-b);
    if(ordered.length&&ordered.every((number,index)=>number===index+1))targetExtent.set(key,ordered.length);
  }
  return {code,book:codeToBook.get(code),verses,targetExtent};
}

function morphemePositions(rows,records){
  const positions=[];
  let cursor=0;
  for(const [position,record] of records.entries()){
    const language={hebrew:'hbo',aramaic:'arc'}[record.language];
    if(!language||record.status!=='authoritative'||record.tokenIndex!==position||
      (record.panelTokenIndex??position)!==position||record.sameVerseAlternate||record.adjacentReference) return null;
    const forms=record.surface.split('/'),morphs=record.morphology.slice(1).split('/');
    if(forms.length!==morphs.length) return null;
    for(const [index,surface] of forms.entries()){
      const row=rows[cursor],morph=morphs[index];
      if(!row||row['xml:lang']!==language||row['x-morph']?.replace(/^[HA](?=[A-Z])/,'')!==morph||
        form(row.surface,'hebrew')!==form(surface,'hebrew')) return null;
      positions[cursor++]=position;
      // The ASV projection makes the article explicit when it is assimilated into a preposition.
      const article=rows[cursor];
      if(morph==='Rd'&&article?.['xml:lang']===language&&article['x-morph']==='Td'&&/^\[ה\p{Mark}*\]$/u.test(article.surface))
        positions[cursor++]=position;
    }
  }
  return cursor===rows.length?positions:null;
}

function asvTargets(row){
  const ids=(row['x-target-ids']||'').split(' ');
  const terms=tokens(row['x-target']||'').map(word=>word.term);
  if(ids.length!==terms.length||ids.some(id=>!/^t[1-9]\d*$|^t0+[1-9]\d*$/.test(id))) return [];
  return ids.map((id,i)=>[Number(id.slice(1))-1,terms[i]]);
}

function positionedAsvScopes(rows,positions){
  const byUnit=Map.groupBy(rows.map((row,i)=>({row,position:positions[i]})),item=>item.row['x-align']);
  const byHost=new Map();
  for(const [unit,parts] of byUnit){
    if(!unit||parts.some(({row,position})=>row['x-status']||position!==parts[0].position)) continue;
    const head=parts.filter(({row})=>row['x-head']==='true');
    if(head.length!==1) continue;
    const {row,position}=head[0], targets=asvTargets(row);
    if(!targets.length||row['x-target-italic-ids']) continue;
    const list=byHost.get(position)||[];
    list.push(...targets);
    byHost.set(position,list);
  }
  return new Map([...byHost].flatMap(([position,list])=>{
    list.sort((a,b)=>a[0]-b[0]);
    if(list.some(([id],i)=>i&&id!==list[i-1][0]+1)) return [];
    return [[position,list]];
  }));
}

function orderedAsvTargets(rows){
  const ordered=[];
  for(const row of rows){
    if(row['x-head']!=='true') continue;
    for(const [index,term] of asvTargets(row)){
      if(ordered[index]!==undefined||index<0||index>160) return [];
      ordered[index]=term;
    }
  }
  return Array.from(ordered);
}

function exactLocalEnglishFrame(source,words,first,last,start){
  const left=Math.min(2,first,start),right=Math.min(2,source.length-1-last,words.length-start-last+first-1);
  if(left!==2||right!==2) return false;
  const surrounding=source.slice(first-left,last+right+1);
  if(surrounding.some((term,i)=>!term||term!==words[start-left+i]?.term)) return false;
  return source.reduce((n,_,i)=>n+Number(surrounding.every((term,j)=>term===source[i+j])),0)===1&&
    words.reduce((n,_,i)=>n+Number(surrounding.every((term,j)=>term===words[i+j]?.term)),0)===1;
}

function bereanPositions(verse,records){
  if(!verse) return [];
  const rows=verse.rows.filter(row=>row.form).sort((a,b)=>a.order-b.order);
  if(rows.length!==records.length||rows.some((row,i)=>row.order<1||
    (i>0&&row.order<=rows[i-1].order)||records[i].tokenIndex!==i||
    row.language!==records[i].language||form(row.form,row.language)!==form(records[i].surface,row.language))) return [];
  return rows;
}

function sameBereanScope(row,record,terms){
  if(!row||!/^\d+$/.test(row.id)||'H'+Number(row.id)!==record.strongsNumber||
    !row.words||/[\[\]{}<>]/.test(row.words)||!bereanMorphology(row,record,true)) return false;
  const rendered=tokens(row.words).map(word=>word.term);
  return rendered.length===terms.length&&rendered.every((term,i)=>term===terms[i]);
}

const grammarWord=/^(?:a|an|and|as|at|be|but|by|for|from|had|has|have|he|her|him|his|i|in|is|it|me|my|of|on|one|or|our|shall|she|that|the|their|them|there|they|this|thou|thy|to|unto|upon|us|was|we|were|which|who|will|with|ye|you|your)$/;

function bracketedHost(start,end,position,groups,records){
  const identity=records[position].strongsNumber;
  if(!identity||records.filter(record=>record.strongsNumber===identity).length!==1) return false;
  const anchors=groups.filter(group=>group.original.length===1).flatMap(group=>
    group.english.map(span=>({...span,position:group.original[0]})));
  const left=anchors.filter(span=>span.end<=start).sort((a,b)=>b.end-a.end)[0];
  const right=anchors.filter(span=>span.start>=end).sort((a,b)=>a.start-b.start)[0];
  return Boolean(left&&right&&left.position<position&&position<right.position);
}

function exactKjvScopes(raw,text,words){
  const parsed=raw&&readTaggedVerse(ignoreTransparentMarkup(raw));
  if(!parsed||parsed.reason) return [];
  const rows=parsed.tags.filter(tag=>tag.hebrewIds.length===1&&tag.start<tag.end);
  const exact=projectExactTypography(parsed.text,text,rows.map(row=>[[[row.start,row.end]],row.hebrewIds]));
  if(exact) return exact;
  const donor=tokens(parsed.text), projected=forcedPositions(donor,words,(from,to)=>from.term===to.term);
  if(!projected.size) return [];
  return rows.flatMap(row=>{
    const positions=donor.flatMap((word,i)=>row.start<=word.start&&word.end<=row.end?[i]:[]);
    const first=positions[0],last=positions.at(-1);
    const target=positions.map(position=>projected.get(position));
    if(!positions.length||donor[first].start!==row.start||donor[last].end!==row.end||
      target.some((position,i)=>position===undefined||position!==target[0]+i)) return [];
    const a=target[0],b=target.at(-1);
    if(first===0?a!==0:projected.get(first-1)!==a-1) return [];
    if(last===donor.length-1?b!==words.length-1:projected.get(last+1)!==b+1) return [];
    return [[[[words[a].start,words[b].end]],row.hebrewIds]];
  });
}

async function pilot(stepDirectory,files,englishInputs,bereanFile){
  const step=load(stepDirectory), sources=new Map();
  const english=englishInputs?sourceFiles(...englishInputs).rows:null;
  for(const file of files){
    const code=/([A-Z0-9]{3})\.usx$/.exec(path.basename(file))?.[1],book=codeToBook.get(code);
    if(!samples[code]||!book||sources.has(book)) throw Error('Unexpected or duplicate ASV source '+file);
    sources.set(book,{file,code});
  }
  const summary={}, candidates=[], discrepancies=[];
  const berean=bereanFile?loadBerean(bereanFile):null;
  let activeSource;
  for(const [book] of sources) summary[book]={sourceVerses:0,nativeExactVerses:0,phraseMatches:0,acceptedChecks:0,
    conflictingScopes:0,bracketedConflicts:0,bracketedAccepted:0,extraWithExistingOwner:0,
    candidateWords:{hebrew:0,aramaic:0},bracketedCandidateWords:{hebrew:0,aramaic:0},
    exactKjvCandidateWords:{hebrew:0,aramaic:0},orderedCandidateWords:{hebrew:0,aramaic:0},
    bereanCandidateWords:{hebrew:0,aramaic:0},orderedAccepted:0,orderedConflicts:0};
  await run({includeKjvReview:false,kjvBooks:new Set(sources.keys()),inspectKjvVerse(context,records,alignment,eligible){
    const {bookId,chapter,verse,verseText}=context, inventory=summary[bookId], ref=chapter+':'+verse;
    if(activeSource?.book!==bookId){
      activeSource=readSource(sources.get(bookId).file);
      if(activeSource.book!==bookId) throw Error('ASV filename and internal book differ at '+bookId);
      inventory.sourceVerses=activeSource.verses.size;
    }
    const rows=activeSource.verses.get(ref);
    if(!rows) return;
    const positions=morphemePositions(rows,records);
    if(!positions) return;
    inventory.nativeExactVerses++;
    const independent=positionedStep(step.get(activeSource.code)?.get(ref)||[],records,()=>{},true,true);
    if(!independent) return;
    const asv=positionedAsvScopes(rows,positions), groups=alignment?.groups||[], kjv=tokens(verseText);
    const sourceEnglish=orderedAsvTargets(rows);
    const order=forcedPositions(sourceEnglish,kjv,(term,word)=>Boolean(term&&term===word.term));
    let taggedScopes,bereanRows;
    for(const [[span],[position]] of independent.groups){
      const targets=asv.get(position);
      const terms=targets?.map(([,term])=>term);
      if(!terms||terms.every(term=>grammarWord.test(term))||
        tokens(independent.text.slice(...span)).map(word=>word.term).join(' ')!==terms.join(' ')) continue;
      const matches=kjv.flatMap((_,i)=>terms.every((term,j)=>term===kjv[i+j]?.term)?[kjv.slice(i,i+terms.length)]:[]);
      if(matches.length!==1||matches[0].some(word=>!eligible.some(item=>item.start===word.start))) continue;
      const words=matches[0], start=words[0].start,end=words.at(-1).end;
      const owners=words.map(word=>groups.filter(group=>group.english.some(other=>word.start<other.end&&other.start<word.end)));
      const bracketed=bracketedHost(start,end,position,groups,records);
      const first=targets[0][0],last=targets.at(-1)[0],left=order.get(first-1),right=order.get(last+1);
      const ordered=targets.every(([target],i)=>kjv[order.get(target)]===words[i])&&
        (first===0?words[0]===kjv[0]:left!==undefined&&kjv[left+1]===words[0])&&
        (words.at(-1)===kjv.at(-1)||right!==undefined&&kjv[right-1]===words.at(-1));
      const localFrame=bracketed&&!ordered&&exactLocalEnglishFrame(sourceEnglish,kjv,first,last,kjv.indexOf(words[0]));
      inventory.phraseMatches++;
      if(owners.every(hits=>hits.length&&hits.every(group=>group.original.includes(position)))){
        inventory.acceptedChecks++;
        if(bracketed) inventory.bracketedAccepted++;
        if(ordered) inventory.orderedAccepted++;
      }else if(owners.some(hits=>hits.some(group=>!group.original.includes(position)))){
        inventory.conflictingScopes++;
        if(bracketed) inventory.bracketedConflicts++;
        if(ordered) inventory.orderedConflicts++;
        discrepancies.push({bookId,chapter,verse,start,end,position,english:verseText.slice(start,end),bracketed,ordered,owners:owners.flat().map(g=>g.original)});
      }else if(groups.some(group=>group.original.includes(position))){
        inventory.extraWithExistingOwner++;
      }else{
        const {surface,morphology,language}=records[position];
        const exactScope=(bracketed||ordered)&&(taggedScopes??=exactKjvScopes(english?.get([bookToOsis.get(bookId),chapter,verse].join('.')),verseText,kjv))
          .some(([[[a,b]],[identity]])=>a===start&&b===end&&identity===records[position].strongsNumber);
        const bereanScope=Boolean(berean&&ordered&&!exactScope&&!bracketed&&
          sameBereanScope((bereanRows??=bereanPositions(berean.get(bookId)?.get(ref),records))[position],records[position],terms));
        inventory.candidateWords[language]+=words.length;
        if(bracketed) inventory.bracketedCandidateWords[language]+=words.length;
        if(exactScope) inventory.exactKjvCandidateWords[language]+=words.length;
        if(ordered) inventory.orderedCandidateWords[language]+=words.length;
        if(bereanScope) inventory.bereanCandidateWords[language]+=words.length;
        candidates.push({bookId,chapter,verse,start,end,position,surface,morphology,language,english:verseText.slice(start,end),bracketed,exactScope,ordered,localFrame,...(bereanScope&&{bereanScope})});
      }
    }
  }});
  return {asvRevision:revision,stepRevision:stepPin.revision,summary,candidates,discrepancies};
}

if(require.main===module){
  const [step,output,...args]=process.argv.slice(2);
  const bereanAt=args.indexOf('--berean');
  const berean=bereanAt<0?null:args.splice(bereanAt,2)[1];
  const delimiter=args.indexOf('--kjv-source');
  const files=delimiter<0?args:args.slice(0,delimiter);
  const english=delimiter<0?null:args.slice(delimiter+1);
  if(!step||!output||!files.length) throw Error('Expected STEP directory, output filename and pinned ASV USX files');
  if(english&&english.length!==3) throw Error('Expected CrossWire OSIS, Scrivener JSON and source notice');
  if(bereanAt>=0&&!berean) throw Error('Expected a pinned Berean TSV after --berean');
  pilot(step,files,english,berean).then(report=>{
    fs.writeFileSync(output,JSON.stringify(report)+'\n');
    console.log(JSON.stringify({books:Object.keys(report.summary).length,candidateGroups:report.candidates.length,
      exactKjvGroups:report.candidates.filter(row=>row.exactScope).length,bracketedGroups:report.candidates.filter(row=>row.bracketed).length,
      orderedGroups:report.candidates.filter(row=>row.ordered).length,
      bereanGroups:report.candidates.filter(row=>row.bereanScope).length}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports={readSource,morphemePositions,positionedAsvScopes,asvTargets};
