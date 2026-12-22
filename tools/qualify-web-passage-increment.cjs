'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {tokens} = require('./audit-word-study-corpus');
const {provider} = require('./import-web-alignment');
const {hash} = require('./build-word-study-chapter-packages.cjs');
const {safeOutput} = require('./generate-web-candidates.cjs');
const {shell127Revision,shell128Revision} = require('./accepted-web-snapshot.cjs');
const {nativeIdentity} = require('./build-passage-knowledge.cjs');
const {quality} = require('./web-candidate-qualification.cjs');
const {functionWords} = require('./web-source-grammar.cjs');
const {qualifyGrammar,attachedFeatures,corroborated} = require('./web-passage-grammar.cjs');
const {loadEvidence,matchEnglish,mostSpecific,contextualWording} = require('./word-study-kjv-ubs-senses');
const {readSource:readOet} = require('./word-study-kjv-ot-oet');
const {chooseOetSense} = require('./word-study-kjv-oet-senses');
const {safeInflection} = require('./word-study-kjv-ot-clauses');
const stepEvidence = require('./web-step-corroboration.cjs');
const {contextualPattern} = require('./web-context-senses.cjs');

const sourceIds = new Set(['accepted-kjv','ult-v92','clear-bsb','berean-publisher','openbible-asv','openbible-asv-greek','oet-literal','step-tahot','step-tagnt','positioned-ubs']);
const exactCase = /^(?:god|lord|spirit|son|word)$/i;
const riskySense = /\b(?:Generic term for a supernatural being|thirteenth month)\b/i;
const normalize = s=>s.toLowerCase().replaceAll('’',"'");

function allowedDefinition(definition,positions,row) {
  return Boolean(definition?.partOfSpeech && !/proper|name/i.test(definition.partOfSpeech) &&
    !quality(definition,positions,row.native) && !riskySense.test(definition.definition) &&
    !positions.some(p=>/Np(?:$|\/)/.test(row.native[p][2])) &&
    ['Sarah','Paul','Jesus'].every(named=>!new RegExp('\\b'+named+'\\b').test(definition.definition)||
      new RegExp('\\b'+named+'\\b','i').test(row.text)));
}

function answer(definition, position, evidence) {
  return {kind:'literal',native:[position],definition,evidence};
}

function definitionFor({word, context, row, position, record, knowledge, positioned, oet, semantic, proof,entities,records,
  donorDefinition, allWords, ordinal}) {
  const local=row.text.slice(allWords[Math.max(0,ordinal-4)].start,allWords[Math.min(allWords.length-1,ordinal+4)].end);
  if(['H3068','H3069'].includes(record.strongsNumber) && /^(?:Yahweh|LORD|GOD)$/.test(word.displayWord) &&
    /Np(?:$|\/)/.test(record.morphology)) {
    return answer({partOfSpeech:'proper noun',
      definition:'The personal name of the God of Israel. This passage uses “'+word.displayWord+'” in “'+local+'”.',
      source:'Scripture context · installed divine name',donorChannel:'positionedSemanticSense'},
    position,{rule:'positioned-tetragrammaton',position,nativeTuple:row.native[position]});
  }
  const contextual=contextualPattern(word,context,record);
  if(contextual) {
    return answer({partOfSpeech:contextual.part,definition:contextual.definition+' In this passage: “'+local+'”.',
      source:'Scripture context · verified passage pattern',donorChannel:'positionedSemanticSense'},
      position,{rule:contextual.rule,position,nativeTuple:row.native[position]});
  }
  if(functionWords.has(word.term))return null;
  // STEP's genealogical role for Jesus names Joseph as a parent without
  // distinguishing the relationship described in the Gospel narrative.
  if(/^[A-Z][A-Za-z'-]+$/.test(word.displayWord)&&word.displayWord!=='Jesus'&&!exactCase.test(word.displayWord)) {
    const entity=entities?.match(context,records,position,word.displayWord);
    // The entity catalogue sometimes groups a region and a city under one
    // identity, for example Shinar under Babylon. Its biography or geography
    // can be reused only for that exact referent. Jacob outside Genesis also
    // needs explicit review for national metonymy.
    if(entity?.definition &&
      (entity.kind!=='PLACE'||normalize(entity.entity.split('@')[0])===normalize(word.displayWord)) &&
      (normalize(word.displayWord)!=='jacob'||context.bookId==='genesis')) {
      return answer({partOfSpeech:'proper noun',definition:entity.definition,source:'Scripture context · STEP TIPNR passage reference',
        donorChannel:'positionedEntity'},position,{rule:'positioned-step-entity',position,entity:entity.entity,nativeTuple:row.native[position]});
    }
  }
  const nativeMatch=knowledge?.positions.find(p=>p.position===position&&hash(p.identity)===hash(nativeIdentity(record)));
  const safeRendering=s=>exactCase.test(word.displayWord)?s.sourceRendering===word.displayWord:
    normalize(s.sourceRendering)===normalize(word.displayWord)||safeInflection(normalize(s.sourceRendering),normalize(word.displayWord),record);
  // A shared position supplies sense evidence only. The target span has already
  // been located by corroborating source graphs and never inherits KJV offsets.
  const reused=new Map((nativeMatch?.senses||[]).filter(s=>safeRendering(s)&&allowedDefinition(s.definition,[position],row))
    .map(s=>[s.definition.definition,s]));
  const anchored=proof.some(e=>e.rule&&/window|frame|anchors|bracketed-optimal-repeated-positions/.test(e.rule));
  if(anchored&&reused.size===1) {
    const sense=[...reused.values()][0];
    return answer({...sense.definition,source:'Scripture context · corroborated same-passage sense',donorChannel:'passageKnowledge'},
      position,{rule:'same-passage-knowledge',position,evidenceId:sense.evidenceId,nativeTuple:row.native[position]});
  }
  const supported=mostSpecific((positioned.get(position)||[]).filter(s=>matchEnglish(word.term,s,record)));
  const wording=supported?.definition&&contextualWording(supported,word,context);
  const positionedDefinition=wording&&{partOfSpeech:supported.part,definition:wording,source:'Scripture context · positioned UBS/MACULA sense',
    donorChannel:'positionedSemanticSense',senseId:supported.code};
  if(allowedDefinition(positionedDefinition,[position],row)){
    return answer({...positionedDefinition,definition:positionedDefinition.definition+' In this passage: “'+local+'”.'},position,
      {rule:'positioned-ubs-semantic-sense',position,senseId:supported.code,positionEvidence:supported.positionEvidence,
        ordinal:supported.ordinal,morpheme:supported.morpheme,nativeTuple:row.native[position]});
  }
  const chosen=oet&&chooseOetSense(word,record,context,position,oet,semantic);
  const oetDefinition=chosen&&{partOfSpeech:chosen.part,definition:chosen.definition,source:'Scripture context · positioned OET/UBS sense',
    donorChannel:'positionedOetSense',senseId:chosen.code};
  if(allowedDefinition(oetDefinition,[position],row))return answer(oetDefinition,position,
    {rule:'positioned-oet-contextual-sense',position,senseId:chosen.code,positionEvidence:chosen.positionEvidence,nativeTuple:row.native[position]});
  if (reused.size===1 && donorDefinition && allowedDefinition(donorDefinition,[position],row) && [...reused.values()][0].definition.definition===donorDefinition.definition) {
    const sense=[...reused.values()][0];
    return answer({...sense.definition,source:'Scripture context · positioned same-passage lexical sense',donorChannel:'passageKnowledge'},
      position,{rule:'same-passage-knowledge-with-exact-rendering',position,evidenceId:sense.evidenceId,nativeTuple:row.native[position]});
  }
  return null;
}

async function run(input,knowledgeRoot,output,{controls=false,onlyBooks=null}={}) {
  const start=Date.now(), destination=safeOutput(output);
  fs.mkdirSync(destination,{recursive:true});
  const source=JSON.parse(fs.readFileSync(path.join(input,'summary.json')));
  const knowledgeIndex=JSON.parse(fs.readFileSync(path.join(knowledgeRoot,'summary.json')));
  const baselineRevision=source.acceptedRuntime;
  assert.ok([shell127Revision,shell128Revision].includes(baselineRevision));
  assert.equal(knowledgeIndex.baseline,shell127Revision);
  const semantic=loadEvidence('../shell104-ubs','../shell103-macula-syntax','../shell80-macula-greek-SBLGNT.tsv',{positionedDomains:true});
  const oetSource=readOet('../shell105-oet'), native=provider(),step=stepEvidence.create('..');
  const summary={baselineRevision,sourceCandidateSummarySha256:hash({acceptedRuntime:source.acceptedRuntime,
    options:source.options,sourcePins:source.sourcePins,inputs:source.inputs,candidateFiles:source.candidateFiles}),
    sourcePins:{...source.sourcePins,stepSemantic:step.pins},program:baselineRevision===shell128Revision?'Shell 129 positional qualification':'Shell 128 passage qualification',knowledgeSha256:hash(knowledgeIndex.files),controlsOnly:controls,
    books:{},accepted:0,withheld:0,implicit:0,channels:{},reasons:{},candidateFiles:{},independentHumanApprovals:0};
  for(const bookId of Object.keys(source.books)) {
    if(onlyBooks&&!onlyBooks.includes(bookId))continue;
    if(controls&&!['ruth','obadiah','philemon','2-john'].includes(bookId))continue;
    const file=bookId+'.jsonl',body=fs.readFileSync(path.join(input,file)), kb=fs.readFileSync(path.join(knowledgeRoot,file));
    assert.equal(hash(body),source.candidateFiles[file]);assert.equal(hash(kb),knowledgeIndex.files[file]);
    const knowledge=new Map(kb.toString().trim().split('\n').map(line=>{const row=JSON.parse(line);return [row.chapter+':'+row.verse,row];}));
    const lines=[],counts={accepted:0,withheld:0,chapters:0,verses:0};const chapters=new Set();
    for(const line of body.toString().trim().split('\n')) {
      const row=JSON.parse(line), {chapter,verse,text}=row, allWords=tokens(text);
      const existing=new Set(controls?[]:row.existing), qualified=new Map(), withheld=new Map();
      const context={bookId,chapter,verse,verseText:text,translationId:'web',alignmentTextVerified:true};
      const current=await native.lookupVerse(context);
      assert.equal(hash(current.records),row.inputFingerprint);
      const target=knowledge.get(chapter+':'+verse);
      let positioned,oet,stepGloss;
      const features=attachedFeatures(row);
      for(const proposal of row.proposals.concat(features))for(const [j,i] of proposal.english.entries()) {
        if(existing.has(i)||qualified.has(i))continue;
        let proof=proposal.evidence?.filter(e=>e.sources?.every(s=>sourceIds.has(s)))||[];
        if(!proposal.conflict&&proposal.edges[j].length===1&&!corroborated({...proposal,evidence:proof})&&
          proof.some(e=>e.sources.includes('openbible-asv')&&e.sources.includes('accepted-kjv'))) {
          if(stepGloss===undefined)stepGloss=step.forVerse(context,current.records);
          const position=proposal.edges[j][0],word=allWords[i],record=current.records[position];
          proof=proof.concat(stepEvidence.corroborate(stepGloss,word,record,position,proof));
          if(!corroborated({...proposal,evidence:proof})&&record?.strongsNumber&&!functionWords.has(word.term)&&
            !exactCase.test(word.displayWord)&&allWords.filter(w=>w.term===word.term).length===1&&
            current.records.filter(r=>r.strongsNumber===record.strongsNumber).length===1) {
            positioned??=semantic.forVerse(context,current.records);
            const sense=mostSpecific((positioned.get(position)||[]).filter(s=>s.positionEvidence&&matchEnglish(word.term,s,record)));
            if(sense&&allowedDefinition({partOfSpeech:sense.part,definition:contextualWording(sense,word,context)},[position],row)) {
              const asv=proof.find(e=>e.sources.includes('openbible-asv')&&e.sources.includes('accepted-kjv'));
              proof.push({rule:'same-lexeme-position-and-contextual-sense',sources:['openbible-asv','positioned-ubs'],
                witnessModes:['verified-ASV-English-target','unique-installed-position-with-contextual-annotation'],
                sourceOrdinals:[asv.sourceOrdinals[asv.sources.indexOf('openbible-asv')],[sense.ordinal]],
                senseId:sense.code,sourcePositionEvidence:sense.positionEvidence,native:[position]});
            }
          }
        }
        const supported=corroborated({...proposal,evidence:proof});
        let found,reason;
        if(!supported)reason=proposal.conflict?'source-correspondence-conflict':'no-eligible-source-pair';
        else if(proposal.edges[j].length===1) {
          const position=proposal.edges[j][0],word=allWords[i],record=current.records[position];
          if (!record || record.status!=='authoritative' || record.sameVerseAlternate || record.adjacentReference) {
            reason='unavailable-or-alternate-witness';
          } else {
            const holdsCase = !exactCase.test(word.displayWord) || proposal.definitions?.[j] ||
              target?.positions.some(p=>p.position===position&&p.senses.some(s=>s.sourceRendering===word.displayWord));
            if(holdsCase||['H3068','H3069'].includes(record.strongsNumber)||contextualPattern(word,context,record)) {
              found=qualifyGrammar(row,proposal,j);
              if(!found) {
                positioned??=semantic.forVerse(context,current.records);
                if(oet===undefined)oet=record.language==='greek'?null:oetSource.forVerse(context,current.records);
                found=definitionFor({word,context,row,position,record,knowledge:target,positioned,oet,semantic,proof,entities:step.entities,records:current.records,
                  donorDefinition:proposal.definitions?.[j],allWords,ordinal:i});
              }
            } else reason='case-sensitive-context-review';
          }
        } else reason='multi-owner-phrase-review';
        if(!found){withheld.set(i,{wordOrdinal:i,reason:reason||'no-verified-contextual-definition-or-grammar'});continue;}
        const id=hash({baselineRevision,bookId,chapter,verse,text,inputFingerprint:row.inputFingerprint,
          wordOrdinal:i,native:found.native,kind:found.kind,definition:found.definition,evidence:found.evidence,sourceEvidence:proof});
        qualified.set(i,{...found,wordOrdinal:i,id,sourceEvidence:proof});withheld.delete(i);
        summary.channels[found.evidence.rule]=(summary.channels[found.evidence.rule]||0)+1;
        if(features.includes(proposal))summary.qualifiedFromAttachedGrammar=(summary.qualifiedFromAttachedGrammar||0)+1;
      }
      for(const {reason} of withheld.values())summary.reasons[reason]=(summary.reasons[reason]||0)+1;
      if(qualified.size){counts.verses++;chapters.add(chapter);}
      counts.accepted+=qualified.size;counts.withheld+=withheld.size;
      lines.push(JSON.stringify({...row,proposals:row.proposals.concat(features),qualified:[...qualified.values()],withheld:[...withheld.values()]}));
    }
    counts.chapters=chapters.size;
    const result=lines.join('\n')+'\n';
    fs.writeFileSync(path.join(destination,file),result);
    summary.candidateFiles[file]=hash(result);summary.books[bookId]=counts;summary.accepted+=counts.accepted;summary.withheld+=counts.withheld;
    console.log({bookId,...counts});
  }
  summary.durationMs=Date.now()-start;
  fs.writeFileSync(path.join(destination,'summary.json'),JSON.stringify(summary,null,2)+'\n');
  console.log({accepted:summary.accepted,withheld:summary.withheld,ms:summary.durationMs});
  return summary;
}

if(require.main===module)run(...process.argv.slice(2,5),{controls:process.argv.includes('--controls'),
  onlyBooks:process.argv.find(a=>a.startsWith('--books='))?.slice(8).split(',')})
  .catch(e=>{console.error(e);process.exitCode=1;});
module.exports={run,allowedDefinition,definitionFor};
