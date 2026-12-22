'use strict';

const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {tokens}=require('./audit-word-study-corpus');
const {loadBibleLibrary}=require('./audit-word-study-coverage');
const {provider}=require('./import-web-alignment');
const {hash,explain}=require('./build-word-study-chapter-packages.cjs');
const {load,shell128Revision}=require('./accepted-web-snapshot.cjs');
const {nativeIdentity}=require('./build-passage-knowledge.cjs');
const {allowedDefinition}=require('./qualify-web-passage-increment.cjs');
const {corroborated}=require('./web-passage-grammar.cjs');
const {normalize}=require('./web-candidate-engine.cjs');
const {safeInflection}=require('./word-study-kjv-ot-clauses');

const repeat='bracketed-optimal-repeated-positions';
const determiner='greek-adjacent-article-with-agreeing-noun-scope';
const families=['repeated-position','greek-determiner','asv-greek-corroboration'];
const bump=(bag,key)=>{bag[key]=(bag[key]||0)+1;};

function evidenceFamilies(evidence) {
  const set=new Set();
  for (const proof of evidence||[]) {
    if (proof.rule===repeat||proof.anchorRule===repeat) set.add(families[0]);
    if (proof.rule===determiner||proof.anchorRule===determiner) set.add(families[1]);
    if (proof.sources?.includes('openbible-asv-greek')) set.add(families[2]);
  }
  return set;
}

function verifiedRows(directory,pins,book) {
  const file=book+'.jsonl', bytes=fs.readFileSync(path.join(directory,file));
  assert.equal(hash(bytes),pins[file],file);
  return bytes.toString().trim().split('\n').map(JSON.parse);
}

function classifySense(sense, record, position, row, words, used, existing, positioned) {
  if (!allowedDefinition(sense.definition,[position],row)) return 'sense-failed-WEB-context-guard';
  const strictCase=/^(?:god|lord|spirit|son|word)$/i.test(sense.sourceRendering);
  const matches=words.flatMap((w,i)=>{
    const term=normalize(sense.sourceRendering);
    const compatible=strictCase?w.displayWord===sense.sourceRendering:
      term===w.term||safeInflection(term,w.term,record);
    return compatible?[i]:[];
  });
  if (!matches.length) return 'no-compatible-WEB-rendering';
  if (used.has(sense.evidenceId)) return 'reused-in-accepted-increment';
  if (matches.every(i=>existing.has(i))) return 'all-compatible-spans-already-resolved';
  if (!matches.some(i=>positioned.get(i)?.has(position))) return 'no-independent-WEB-position-proof';
  return 'positioned-rendering-with-other-sense-or-qualification';
}

async function run(approvalRoot,knowledgeRoot,output) {
  const started=Date.now();
  const qualifiedIndex=JSON.parse(fs.readFileSync(path.join(approvalRoot,'summary.json')));
  const knowledgeIndex=JSON.parse(fs.readFileSync(path.join(knowledgeRoot,'summary.json')));
  const native=provider(), accepted=load(shell128Revision);
  const web=loadBibleLibrary('web.js','webLibrary');
  assert.equal(qualifiedIndex.baselineRevision,shell128Revision);
  const frozenPath='docs/shell-126-frozen-evaluation.json', originalPath='docs/shell-81-web-review-v1.json';
  const frozenBytes=fs.readFileSync(frozenPath), original=fs.readFileSync(originalPath);
  const frozen=new Map(JSON.parse(frozenBytes).cases.map(c=>[[c.bookId,c.chapter,c.verse].join(':'),c]));
  const report={baseline:shell128Revision,knowledgePin:hash(knowledgeIndex.files),
    senseCases:0,senseOutcomes:{},senseOutcomesByLanguage:{},qualified:0,
    qualificationRules:{},exclusiveOrMixed:{},proposalsWithoutNewFamily:0,
    criteria:'Counts are filesystem-verified corpus evidence. Accepted control labels are earlier engineering decisions. Allocation by rule family may overlap.',
    independentQualifiedHumanApprovals:0,independentLinguisticErrorRate:null,
    holdouts:{original:{sha256:hash(original),cases:JSON.parse(original).holdout.length},
      frozen:{sha256:hash(frozenBytes),verses:frozen.size,occurrences:0,qualified:0,byStratum:{},ruleFamilies:{}}},
    families:Object.fromEntries(families.map(name=>[name,{unresolvedCandidates:0,qualified:0,conflicts:0,
      acceptedControls:{exact:0,subset:0,different:0,unlinked:0},byLanguage:{},byBook:{},controlsByBook:{},controlDisagreements:[],examples:[]}]))};
  for (const book of Object.keys(knowledgeIndex.books)) {
    const kbRows=verifiedRows(knowledgeRoot,knowledgeIndex.files,book);
    const rows=verifiedRows(approvalRoot,qualifiedIndex.candidateFiles,book);
    const all=new Map(rows.map(r=>[r.chapter+':'+r.verse,r]));
    for (const row of rows) {
      const words=tokens(row.text), key=[book,row.chapter,row.verse].join(':'), held=frozen.get(key);
      const existing=new Set(row.existing), qualified=new Map(row.qualified.map(q=>[q.wordOrdinal,q]));
      const distinct=new Map();
      let verified, context;
      for (const p of row.proposals) for (const [offset,i] of p.english.entries()) {
        for (const family of evidenceFamilies(p.evidence)) {
          const k=family+':'+i, prior=distinct.get(k);
          distinct.set(k,{family,i,edges:p.edges[offset],conflict:p.conflict||prior?.conflict||
            (prior&&hash(prior.edges)!==hash(p.edges[offset]))});
        }
      }
      for(const q of row.qualified) {
        report.qualified++;bump(report.qualificationRules,q.evidence.rule);
        const names=[...evidenceFamilies(q.sourceEvidence)].sort();
        if(names.length)bump(report.exclusiveOrMixed,names.join(' + '));
        else report.proposalsWithoutNewFamily++;
      }
      if (held) {
        assert.equal(held.text,row.text);
        for (const i of held.wordOrdinals) {
          const state=qualified.has(i)?'qualified':existing.has(i)?'previously-resolved':'unresolved';
          bump(report.holdouts.frozen.byStratum,held.stratum+': '+state);
          report.holdouts.frozen.occurrences++;
          if (state==='qualified') {
            report.holdouts.frozen.qualified++;
            for(const f of evidenceFamilies(qualified.get(i).sourceEvidence)) bump(report.holdouts.frozen.ruleFamilies,f);
          }
        }
      }
      for (const {family,i,edges,conflict} of distinct.values()) {
        const counts=report.families[family], language=row.native[edges[0]]?.[3]||'unavailable';
        if (!existing.has(i)) {
          counts.unresolvedCandidates++;
          bump(counts.byLanguage,language);
          if (conflict) counts.conflicts++;
          const q=qualified.get(i);
          if (q&&evidenceFamilies(q.sourceEvidence).has(family)) {
            counts.qualified++;bump(counts.byBook,book);
            if (counts.examples.length<12&&counts.examples.filter(e=>e.language===language).length<5) {
              counts.examples.push({passage:key,language,english:words[i].displayWord,
                span:[words[i].start,words[i].end],native:q.native,definition:q.definition.definition});
            }
          }
        } else if (!conflict) {
          if (!verified) {
            context={bookId:book,chapter:row.chapter,verse:row.verse,verseText:row.text,
              translationId:'web',alignmentTextVerified:true};
            verified=await accepted.engine.resolveVerse(context,await native.lookupVerse(context),{legacy:true});
          }
          const prior=await explain(accepted.engine,context,verified,{...words[i],eligible:true});
          const verdict=hash(prior.original)===hash(edges)?'exact':!prior.original.length?'unlinked':
            edges.every(p=>prior.original.includes(p))?'subset':'different';
          bump(counts.acceptedControls,verdict);bump(counts.controlsByBook,book+':'+verdict);
          if (verdict==='different'||verdict==='unlinked') counts.controlDisagreements.push({
            passage:key,english:words[i].displayWord,span:[words[i].start,words[i].end],
            expected:prior.original,proposed:edges
          });
        }
      }
    }
    for (const kb of kbRows) {
      const row=all.get(kb.chapter+':'+kb.verse);
      const verseText=web[book]?.[kb.chapter]?.verses[kb.verse-1];
      let records,words,positioned,existing,used;
      if (row&&kb.positions.length) {
        records=(await native.lookupVerse({bookId:book,chapter:kb.chapter,verse:kb.verse,verseText,
          translationId:'web',alignmentTextVerified:true})).records;
        assert.equal(hash(records),row.inputFingerprint);
        words=tokens(row.text);existing=new Set(row.existing);used=new Set(row.qualified.map(q=>q.evidence.evidenceId));
        positioned=new Map();
        for (const p of row.proposals.filter(corroborated)) for (const [j,i] of p.english.entries()) {
          if(p.edges[j].length!==1)continue;
          if(!positioned.has(i))positioned.set(i,new Set());
          positioned.get(i).add(p.edges[j][0]);
        }
      }
      for(const {position,identity,senses} of kb.positions) {
        const record=records?.[position], language=identity[0];
        const same=record?.status==='authoritative'&&record.tokenIndex===position&&
          !record.sameVerseAlternate&&!record.adjacentReference&&!record.hebrewAlternate&&hash(nativeIdentity(record))===hash(identity);
        for(const sense of senses) {
          report.senseCases++;
          const outcome=!verseText?.trim()?'no-installed-WEB-verse':!row?'original-holdout-excluded':
            !same?'different-or-unavailable-installed-native-identity':
              classifySense(sense,record,position,row,words,used,existing,positioned);
          bump(report.senseOutcomes,outcome);
          report.senseOutcomesByLanguage[language]??={};bump(report.senseOutcomesByLanguage[language],outcome);
        }
      }
    }
    console.log({book,senseCases:report.senseCases,qualified:report.qualified});
  }
  assert.equal(report.senseCases,95177);
  assert.equal(report.senseCases,knowledgeIndex.senses);
  assert.equal(report.qualified,qualifiedIndex.accepted);
  report.durationMs=Date.now()-started;
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log({senseCases:report.senseCases,senseOutcomes:report.senseOutcomes,qualified:report.qualified,
    families:Object.fromEntries(families.map(f=>[f,report.families[f].qualified])),durationMs:report.durationMs});
}
if(require.main===module) run(...process.argv.slice(2)).catch(error=>{console.error(error);process.exitCode=1;});
module.exports={run,evidenceFamilies};
