'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const canon=require('../js/bible/canon');
const {verifiedSyntax}=require('./word-study-kjv-ot-syntax');
const {forcedPositions}=require('./word-study-positional-growth');
const {form}=require('./word-study-berean');
const {canonical}=require('./word-study-kjv-morphology');
const {plain,safeInflection}=require('./word-study-kjv-ot-clauses');

const revision='b5ec693622d2a116eb3b0442e37b7e078275e16d';
const greekDigest='7f71504fdee8659bdd9f85342e4103d645864c2851b8205915bb298f0c004cc5';
const dictPaths={hebrew:'dictionaries/hebrew/JSON/UBSHebrewDic-v0.9.4-en.JSON',
  greek:'dictionaries/greek/JSON/UBSGreekNTDic-v1.1-en.JSON'};
const syntaxPins=require('../docs/shell-103-kjv-syntax-sources.json').books;
const codes=new Map(canon.sourceBooks('kjv').map(([code,book])=>[book,code]));
const ordered=canon.order('kjv');
const latin=/^[a-z]/i;
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const collapse=text=>text.normalize('NFKD').replace(/\p{Mark}/gu,'').replace(/[^א-ת]/g,'');
const strong=code=>/^[HGA]0*\d+$/.test(code)?code[0]+Number(code.slice(1)):null;
const recordCode=record=>record.strongsNumber;
const stem=record=>record.morphology.slice(1).split('/');
const glossPlain=text=>text.toLowerCase().replace(/[’‘]/g,"'").replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').trim();
const lexicalWord=/^[a-z][a-z'-]*$/;
const englishFunction=/^(?:a|an|the|and|or|nor|but|for|of|to|unto|in|into|on|upon|out|from|with|by|at|as|up|off|he|she|they|i|we|it|thou|ye|you|me|us|him|her|them|thee|my|thy|thine|his|our|their|your|shall|will|did|do|doth|have|has|hath|had|be|am|is|are|was|were|been|that|who|whom|which|there|then|so|not|let|nothing|again|no|more|all|any|none|each)$/;

function checkedJSON(file,sha){
  const bytes=fs.readFileSync(file);
  if(hash(bytes)!==sha)throw Error('Source checksum mismatch for '+file);
  return JSON.parse(bytes);
}

function plainDefinition(text){
  const value=text?.trim().replace(/^(?:(?:plural )?with (?:plural|singular) meaning: )?=\s*/i,'').replace(/\s+/g,' ');
  if(!value||!latin.test(value)||value.length<12||value.length>320||/[{}<>|↔→]/u.test(value)||/[\p{Script=Hebrew}\p{Script=Greek}]/u.test(value)||
    /\b(?:see above|see below|probably|meaning uncertain|unclear meaning|unknown meaning|textual variant)\b/i.test(value))return null;
  if(/^(?:literally|glossed|more or less fixed)\b/i.test(value)||/\b(?:occurrence|reading|referent) (?:is|may be) uncertain\b/i.test(value))return null;
  const [head,...tail]=value.split(/;\s*/);
  const main=head.replace(/^action by which humans (?!(?:are|or|and)\b)/i,'to ').replace(/^pertaining to being /i,'being ');
  const qualifiers=tail.map(fragment=>{
    const phrase=fragment.replace(/^[◄►]\s*/,'');
    if(/^(?:often |sometimes |typically |usually |commonly |also )?(?:used|seen|found|associated|applied|understood|viewed)\b/.test(phrase))return 'It is '+phrase;
    if(/^(?:either )?by\b/.test(phrase))return 'This can happen '+phrase;
    if(/^(?:for example|in some cases|in other contexts|in this case)\b/.test(phrase)&&phrase.includes(','))return phrase;
    return null;
  });
  if(qualifiers.includes(null)||/[◄►]/u.test(main))return null;
  return [main,...qualifiers].map(item=>item[0].toUpperCase()+item.slice(1).replace(/[.,]$/,'')+'.').join(' ');
}

const partOfSpeech=value=>/^(?:noun-name|proper name|proper noun)/i.test(value)?'proper noun':
  /^noun/i.test(value)?'noun':/^verb/i.test(value)?'verb':/^(?:adj|adjective)/i.test(value)?'adjective':
  /^(?:adv|adverb)/i.test(value)?'adverb':null;

function lexicon(entries,greek,glossOnly){
  const meanings=new Map(), byVerse=new Map();
  for(const entry of entries)for(const base of entry.BaseForms||[])for(const meaning of base.LEXMeanings||[]){
    const part=[...new Set((base.PartsOfSpeech||[]).map(partOfSpeech).filter(Boolean))];
    const senses=(meaning.LEXSenses||[]).filter(row=>row.LanguageCode==='en'&&!row.AIGenerated&&!row.HumanCheckRecommended);
    if(part.length!==1||senses.length!==1)continue;
    const [english]=senses;
    const definition=plainDefinition(english.DefinitionShort);
    const glosses=(english.Glosses||[]).map(glossPlain).filter(Boolean);
    if(!definition&&!glossOnly||!glosses.length||(english.DefinitionShort&&/\b(?:meaning uncertain|textual variant|unknown meaning)\b/i.test(english.DefinitionShort)))continue;
    const code=meaning.LEXID;
    const row={code,lemma:entry.Lemma,strongs:entry.StrongCodes.map(strong).filter(Boolean),part:part[0],
      ln:meaning.LEXEntryCode,glosses,definition,forms:meaning.LEXForms||[],domains:(meaning.LEXDomains||[]).map(domain=>domain.Domain)};
    if(!row.strongs.length)continue;
    assert.ok(!meanings.has(code));
    meanings.set(code,row);
    for(const ref of meaning.LEXReferences||[]){
      const match=/^(\d{3})(\d{3})(\d{3})(\d{5})$/.exec(ref);
      if(!match)continue;
      const [,b,c,v,p]=match, book=ordered[Number(b)-1], position=Number(p);
      if(!book||!Number(c)||!Number(v)||position<2||position%2||(Number(b)>39)!==greek)continue;
      const address=[book,Number(c),Number(v)].join(':');
      const positions=byVerse.get(address)||new Map();
      const owners=positions.get(position/2)||[];
      if(!owners.includes(code))owners.push(code);
      positions.set(position/2,owners);
      byVerse.set(address,positions);
    }
  }
  return {meanings,byVerse};
}

function mostSpecific(values){
  const unique=new Map(values.map(row=>[[row.part,row.definition||row.code].join('|'),row]));
  return unique.size===1?[...unique.values()][0]:null;
}

function greekWords(file,keepEnglish){
  const bytes=fs.readFileSync(file);
  if(hash(bytes)!==greekDigest)throw Error('Unverified MACULA Greek input');
  const lines=bytes.toString('utf8').split(/\r?\n/), names=lines.shift().split('\t');
  const headers=['ref','text','morph','strong','ln',...(keepEnglish?['english','gloss']:[])].map(name=>names.indexOf(name));
  assert.ok(headers.every(index=>index>=0));
  const byCode=new Map([...codes].map(([book,code])=>[code,book]));
  const result=new Map();
  for(const line of lines){
    if(!line)continue;
    const cells=line.split('\t');
    const [ref,surface,morph,number,ln,english,gloss]=headers.map(index=>cells[index]);
    const match=/^(\w{3}) (\d+):(\d+)!(\d+)$/.exec(ref);
    if(!match||!byCode.has(match[1]))continue;
    const key=[byCode.get(match[1]),match[2],match[3]].join(':');
    const words=result.get(key)||[];
    assert.equal(words.length+1,Number(match[4]),key);
    words.push({surface:form(surface,'greek'),morph,strong:strong('G'+number),ln:ln.split(/[ ,;|]+/).filter(Boolean),
      ...(keepEnglish&&{english,gloss})});
    result.set(key,words);
  }
  return result;
}

function matchPart(record,sense){
  if(record.language==='greek')return ({noun:/^N-/, 'proper noun':/^N-/,verb:/^V-/,adjective:/^A-/,adverb:/^ADV/}[sense.part]).test(record.morphology);
  const patterns={noun:/^Nc/, 'proper noun':/^Np/,verb:/^V/,adjective:/^A/,adverb:/^D/};
  const part=stem(record).find(code=>patterns[sense.part].test(code));
  if(!part)return false;
  if(sense.part!=='verb'||!sense.forms.some(value=>/^verb\s/i.test(value)))return true;
  const forms=record.language==='aramaic'?{p:/peal/,h:/haphel/,a:/aphel/,t:/hithpeel/,s:/shaphel/}:
    {q:/qal/,N:/niphal|nif/,p:/piel|p[ií]$|\bpi\b/,P:/pual/,h:/hiphil|hif/,H:/hophal|hof/,t:/hithpael|hitp/};
  const expected=forms[part[1]];
  return Boolean(expected&&sense.forms.some(value=>expected.test(value.toLowerCase())));
}

function matchEnglish(term,sense,record){
  const selected=plain(term);
  if(!lexicalWord.test(selected)||englishFunction.test(term))return false;
  return sense.glosses.some(gloss=>{
    const head=plain(gloss.replace(/^(?:to |an? |the )/,''));
    if(!lexicalWord.test(head))return false;
    return selected===head||canonical(selected,record)===canonical(head,record)||safeInflection(head,selected,record);
  });
}

function positionedWording(sense,term,before,after,context){
  const code=sense.code.replace(/^oet-ubs-/,'');
  if(term==='young'&&code==='004855001002000'){
    if(/\bold and\s+$/i.test(before)&&context.bookId==='genesis'&&context.chapter===19&&context.verse===4)
      return 'The younger men of the city, mentioned together with the older men.';
    if(!/^\s+(?:ones? of (?:the sheep|the herd|the flock)|(?:calves|lambs|kids|birds|bullocks|pigeons|lions))\b/i.test(after))return null;
  }
  if(term==='walk'&&code==='001824001001000')return /\bthe redeemed shall\s+$/i.test(before)?
    'To travel on foot. Here it is the people who have been redeemed who travel that way.':null;
  if(term==='stand'&&code==='005491001001000')return /^\s+that handleth the bow\b/i.test(after)?
    'To hold one’s ground in battle. Here it describes the archer.':'To take or keep an upright position.';
  if(term==='multitude'&&code==='006660001001000')return /^\s+of his children\b/i.test(after)?
    'The large number of children he had.':'A large number of the people or things mentioned.';
  if(term==='high'&&code==='005465001001000'&&context.verseText.includes('most High'))
    return 'Highest in rank. Here “most High” is a title for God.';
  if(term==='earth'&&code==='000710001001000'){
    if(/\brule over all the\s+$/i.test(before))return 'The whole world over which the kingdom rules.';
    if(/\bheaven and in\s+$/i.test(before))return 'The earth, mentioned alongside heaven as a place where God acts.';
  }
  if(term==='god'&&code==='000391001001000'&&/\bhouse of the great\s+$/i.test(before))
    return 'The God worshiped in the house at Jerusalem that the speakers are describing.';
  if(term==='slain'&&code==='002303001001000')return 'Killed or mortally wounded.';
  if(term==='fornication'&&code==='004105001001000')return /\bborn of\s+$/i.test(before)?
    'Illicit sexual relations. Here the speakers deny that they were born from such a union.':'Illicit sexual relations.';
  if(term==='conceive'&&code==='002609001002000'&&/^\s+seed\b/i.test(after))return 'To become pregnant. Here it is said of Sarah.';
  if(term==='give'&&/^\s+you occasion to\b/i.test(after))return 'To provide you with an opportunity to do what follows.';
  if(term==='drink'&&/^\s+water\b/i.test(after))return 'To take water as a drink.';
  if(term==='fasting'&&code==='002681001001000')return 'Going without food during the period described.';
  if(term==='pray'&&/^\s+for the life of the king\b/i.test(after))return 'To ask God to preserve the king’s life.';
  if(term==='thus'&&/\bsaid\s+$/i.test(before))return 'In these words. It introduces what was said.';
  return undefined;
}

function contextualWording(sense,word,context){
  const {term,start,end}=word;
  const before=context.verseText.slice(Math.max(0,start-42),start),after=context.verseText.slice(end,end+42);
  if(/^wom[ae]n of marri?ag[ea]ble age/i.test(sense.definition)&&['wife','wives'].includes(term))return 'A woman identified in this passage as a spouse.';
  if(/^being different from other objects/i.test(sense.definition)&&term==='another')return /^\s+wall\b/.test(after)?
    'An additional wall, distinct from the one already mentioned.':'A different one within the group being described.';
  if(term==='fight'&&/^action by which humans or deities engage in a confrontation/i.test(sense.definition))return 'To engage in a confrontation.';
  if(term==='strength'&&/^\s+of the ox\b/i.test(after)&&/^state in which humans, animals/i.test(sense.definition))return 'The physical power the ox supplies for work.';
  if(term==='tongue'&&/^\s+of the stammerers\b/i.test(after)&&/^the fleshy organ/i.test(sense.definition))return 'The organ of speech. Here it refers to how clearly people speak.';
  if(term==='perish'&&/\b(?:hope|expectation)(?: (?:of|shall|will|did|the|his|their|her|[a-z']+)){0,3} $/i.test(before)&&
    /^process by which an event comes to an end/i.test(sense.definition))return 'To come to an end. Here it is a hope or expectation that fails.';
  if(term==='pure'&&/ritually clean/i.test(sense.definition)&&/^\s+(?:conscience|religion)\b/i.test(after))return null;
  if(term==='reap'&&/^to cut ripe grain/i.test(sense.definition)&&/^\s+(?:corruption|life everlasting)\b/i.test(after))return 'To receive the result of what was sown. Paul uses harvesting as an image for the outcome of a person’s way of living.';
  if(term==='alone'&&/^the only item of a class in a place/i.test(sense.definition))return 'By oneself or by itself, apart from others.';
  if(term==='praise'&&sense.part==='noun'&&/^to speak of the excellence/i.test(sense.definition))return 'Words that express approval or honor.';
  if(term==='make'&&/^causative action by which/i.test(sense.definition)&&/^\s+this valley full of ditches\b/i.test(after))return 'To cause the valley to be filled with ditches.';
  if(term==='many'&&/^state in which objects or events are numerous/i.test(sense.definition))return 'A large number of the people or things in view.';
  if(term==='first'&&/\bat\s+the\s+$/i.test(before)&&/^state in which a countable entity/i.test(sense.definition))return 'Formerly, at an earlier time.';
  if(term==='work'&&/^state in which humans.*perform their duties/i.test(sense.definition)&&/^\s+of (?:this|the) house of God\b/i.test(after))return 'The work of building the house of God.';
  if(term==='ancient'&&/^\s+of days\b/i.test(after))return 'Long in years. Here it is part of the title “Ancient of days.”';
  if(term==='just'&&context.bookId==='romans'&&context.chapter===3&&context.verse===26)return 'Acting with justice and doing what is right.';
  if(term==='day'&&/\bthe Lord[’']s\s+$/i.test(before))return 'A day associated with the Lord. The word itself does not identify which day is meant.';
  if(sense.part==='adverb'&&term==='yet'&&/^extension of time/i.test(sense.definition))return 'Still, continuing to or through the time in view.';
  if(sense.part==='adverb'&&term==='now'&&/^a point of time simultaneous/i.test(sense.definition))return 'At the present time in the passage.';
  if(sense.part==='verb'&&term==='speak'&&/^to speak or talk, with the possible implication/i.test(sense.definition))return 'To speak or talk.';
  if(sense.part==='verb'&&term==='die'&&/^the process of dying/i.test(sense.definition))return 'To cease living.';
  if(sense.positionEvidence){
    const precise=positionedWording(sense,term,before,after,context);
    if(precise!==undefined)return precise;
    if(term==='great'&&/^\s+feast\b/i.test(after)&&/strength or intensity/i.test(sense.definition))return 'Large in scale. Here it describes the feast.';
    if(term==='put'&&/^\s+the same earnest care\b/i.test(after))return 'To cause someone to have the same sincere concern.';
    if(term==='give'&&/torment and sorrow\s+$/i.test(before))return 'To inflict the suffering or sorrow described here.';
    if(term==='sin'&&sense.part==='noun'&&/^To act contrary/i.test(sense.definition))return 'Conduct contrary to God’s will.';
    if(term==='well'&&/\bspeak\s+$/i.test(before)&&/^pertaining to events/i.test(sense.definition))return 'Favorably or with approval, when speaking about someone.';
    if(term==='achaia')return 'A Roman province in southern Greece.';
    if(term==='many'&&/^a relatively large quantity/i.test(sense.definition))return 'A large number of people or things in the passage.';
    if(term==='deceit'&&sense.part==='noun'&&/^To say or do/i.test(sense.definition))return 'Words or actions used to mislead someone.';
    if(term==='suddenly')return 'Quickly and unexpectedly.';
    if(term==='far'&&/\bfrom\s+$/i.test(before))return 'From a distant place.';
    if(term==='done'&&/^action by which humans or deities/i.test(sense.definition))return null;
  }
  if(sense.part==='adverb'&&/^(?:a marker|a degree which|an emphatic|a negative reference)\b/i.test(sense.definition))return null;
  return sense.definition;
}

function loadEvidence(ubsDirectory,syntaxDirectory,greekFile,{glossOnly=false,positionedDomains=false}={}){
  const manifest=JSON.parse(fs.readFileSync(path.join(ubsDirectory,'manifest.json'),'utf8'));
  assert.equal(manifest.revision,revision);
  const pinnedPath=path.resolve(__dirname,'../docs/shell-104-kjv-ubs-sources.json');
  if(fs.existsSync(pinnedPath))assert.deepEqual(manifest,JSON.parse(fs.readFileSync(pinnedPath,'utf8')));
  const ubs=relative=>checkedJSON(path.join(ubsDirectory,relative),manifest.files[relative]);
  const hebrew=lexicon(ubs(dictPaths.hebrew),false,glossOnly), greek=greekFile?lexicon(ubs(dictPaths.greek),true,glossOnly):null;
  function byIdentity(lexicon){
    const index=new Map();
    for(const sense of lexicon?.meanings.values()||[])for(const identity of sense.strongs){
      const previous=index.get(identity)||[];
      previous.push(sense);
      index.set(identity,previous);
    }
    return index;
  }
  const hebrewMeanings=positionedDomains?byIdentity(hebrew):null;
  const greekMeanings=positionedDomains?byIdentity(greek):null;
  const greekByVerse=greekFile?greekWords(greekFile,positionedDomains):null;
  let book, source, links;
  const stats={hebrewWitnessVerses:0,greekWitnessVerses:0,hebrewRefs:0,greekRefs:0,
    ...(positionedDomains&&{hebrewDomainPositions:0,greekDomainPositions:0,greekGlossPositions:0})};
  function hebrewAt(context,records){
    const {bookId,chapter,verse}=context, code=codes.get(bookId);
    if(book!==bookId){
      book=bookId;
      source=checkedJSON(path.join(syntaxDirectory,code+'.json'),syntaxPins[code]?.sha256);
      links=new Map(ubs('index/WLC/JSON/MARBLELinks-'+code+'.json').map(row=>[row.ID,row.LexicalLinks]));
    }
    const input=source[chapter+':'+verse], syntax=verifiedSyntax(input,records,'scoped');
    const coordinate=[bookId,chapter,verse].join(':'), lookup=hebrew.byVerse.get(coordinate);
    if(!syntax||(!lookup&&!positionedDomains))return new Map();
    stats.hebrewWitnessVerses++;
    const prefix='o'+String(ordered.indexOf(book)+1).padStart(2,'0')+String(chapter).padStart(3,'0')+String(verse).padStart(3,'0');
    const owners=new Map(), ordinals=[];
    let wordParts=0;
    for(const [,parts] of input[0]){ordinals.push(wordParts);wordParts+=parts.length;}
    for(const [index,record] of records.entries())for(const [j,part] of (input[0][syntax.toSource[index]]?.[1]||[]).entries()){
      const sourceIndex=syntax.toSource[index], flat=ordinals[sourceIndex]+j+1;
      const marbles=links.get(prefix+String(sourceIndex+1).padStart(3,'0')+(j+1));
      const references=lookup?.get(flat);
      if((!references?.length&&!positionedDomains)||!syntax.trusted[index]?.exact||!marbles?.length)continue;
      if(!syntax.completeWitness&&!syntax.byPosition[index].some(node=>node.positions.length>=3&&
        node.positions.every((p,k)=>!k||p===node.positions[k-1]+1)))continue;
      const code=recordCode(record), morphologyId=/^0*(\d+)[a-z]*$/i.exec(part[4]);
      if(!morphologyId||'H'+Number(morphologyId[1])!==code)continue;
      const choices=(references||[]).map(key=>hebrew.meanings.get(key)).filter(sense=>sense&&matchPart(record,sense)&&
        (sense.strongs.includes(code)||record.language==='aramaic'&&sense.strongs.includes('A'+code.slice(1)))&&
        marbles.some(link=>{
          const [kind,lemma]=link.split(':');
          return kind==='SDBH'&&collapse(lemma||'')&&collapse(lemma)===collapse(sense.lemma);
        }));
      let senses=choices.length<=1?choices:choices.filter(sense=>marbles.some(link=>{
        const [, , ,domain]=link.split(':');
        return domain?.split('|').some(value=>sense.domains.includes(value));
      }));
      let positionEvidence;
      if(positionedDomains&&!references?.length&&syntax.completeWitness){
        const compatible=marbles.filter(link=>link.startsWith('SDBH:'));
        if(compatible.length===1){
          const [annotation]=compatible;
          const [,lemma,,domain]=annotation.split(':');
          const tags=(domain||'').split('|').filter(Boolean);
          const alternatives=[...(hebrewMeanings.get(code)||[]),...(record.language==='aramaic'?hebrewMeanings.get('A'+code.slice(1))||[]:[])];
          const found=mostSpecific(alternatives.filter(sense=>collapse(lemma||'')&&collapse(lemma)===collapse(sense.lemma)&&
            tags.length&&tags.every(tag=>sense.domains.includes(tag))&&matchPart(record,sense)));
          if(found){
            senses=[found];
            positionEvidence={kind:'marble-domain',annotation};
            stats.hebrewDomainPositions++;
          }
        }
      }
      if(senses.length){
        stats.hebrewRefs++;
        owners.set(index,[...(owners.get(index)||[]),...senses.map(sense=>({...sense,ordinal:flat,morpheme:j+1,
          ...(positionEvidence&&{positionEvidence})}))]);
      }
    }
    return owners;
  }
  function greekAt(context,records){
    const key=[context.bookId,context.chapter,context.verse].join(':'), source=greekByVerse?.get(key), lookup=greek?.byVerse.get(key);
    if(!source||(!lookup&&!positionedDomains))return new Map();
    const local=records.filter(row=>!row.sameVerseAlternate&&!row.adjacentReference&&row.status==='authoritative');
    const positions=forcedPositions(source,local,(source,record)=>source.surface===form(record.surface,'greek')&&
      source.morph===record.morphology&&source.strong===recordCode(record));
    const owners=new Map();
    if(positions.size)stats.greekWitnessVerses++;
    for(const [from,to] of positions){
      const record=local[to], annotation=source[from];
      const references=lookup?.get(from+1)||[];
      let matches=references.map(code=>greek.meanings.get(code)).filter(sense=>sense&&
        annotation.ln.includes(sense.ln)&&sense.strongs.includes(recordCode(record))&&matchPart(record,sense));
      let positionEvidence;
      if(positionedDomains&&!references.length&&annotation.ln.length===1){
        const [domain]=annotation.ln;
        const found=mostSpecific((greekMeanings.get(recordCode(record))||[]).filter(sense=>sense.ln===domain&&matchPart(record,sense)));
        if(found){
          matches=[found];
          positionEvidence={kind:'macula-louw-nida',annotation:domain};
          stats.greekDomainPositions++;
        }
      }
      if(positionedDomains&&!references.length&&!matches.length&&annotation.english&&annotation.gloss){
        const english=glossPlain(annotation.english), gloss=glossPlain(annotation.gloss.replace(/\[[^\]]*]/g,'')).replace(/^(?:an? |the |to |of )/,'');
        if(lexicalWord.test(english)&&lexicalWord.test(gloss)){
          const found=mostSpecific((greekMeanings.get(recordCode(record))||[]).filter(sense=>
            (!annotation.ln.length||annotation.ln.includes(sense.ln))&&matchPart(record,sense)&&
            matchEnglish(english,sense,record)&&matchEnglish(gloss,sense,record)));
          if(found){
            matches=[found];
            positionEvidence={kind:'macula-positioned-berean-gloss',annotation:annotation.gloss};
            stats.greekGlossPositions++;
          }
        }
      }
      if(matches.length){
        stats.greekRefs++;
        owners.set(record.panelTokenIndex??record.tokenIndex,matches.map(sense=>({...sense,ordinal:from+1,morpheme:1,
          ...(positionEvidence&&{positionEvidence})})));
      }
    }
    return owners;
  }
  return {manifest,stats,forVerse(context,records){
    if(!records.length)return new Map();
    return records[0].language==='greek'?greekAt(context,records):hebrewAt(context,records);
  },lexicalSenses(record){
    const found=record.language==='greek'?(greekMeanings?.get(record.strongsNumber)||[]):
      [...(hebrewMeanings?.get(record.strongsNumber)||[]),...(record.language==='aramaic'?hebrewMeanings?.get('A'+record.strongsNumber.slice(1))||[]:[])];
    return found.filter(sense=>matchPart(record,sense));
  }};
}

module.exports={loadEvidence,matchEnglish,mostSpecific,plainDefinition,contextualWording};
