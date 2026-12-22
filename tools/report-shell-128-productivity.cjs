'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {hash}=require('./build-word-study-chapter-packages.cjs');
const root='.shell-111/shell128';
const read=f=>JSON.parse(fs.readFileSync(f));
const readRun=folder=>read(path.join(root,folder,'summary.json'));
const ot=readRun('candidates-ot'),nt=readRun('candidates-nt'),greek=readRun('candidates-nt-step');
const knowledge=readRun('knowledge'),qot=readRun('approved-ot'),qnt=readRun('approved-nt'),approved=readRun('approved');
const compilation=read('docs/shell-128-compilation.json'),population=read('docs/shell-128-unresolved-population.json');
assert.equal(approved.accepted,compilation.newlyResolved);
assert.equal(ot.eligible+nt.eligible,population.corpus.eligible);
assert.equal(knowledge.verses,31102);
const measuredMs={knowledge:knowledge.durationMs,populationAudit:population.durationMs,
  candidateOldTestament:ot.durationMs,candidateNewTestament:nt.durationMs,
  greekAugmentation:greek.augmentation.durationMs,qualificationOldTestament:qot.durationMs,
  qualificationNewTestament:qnt.durationMs,compilation:compilation.durationMs};
const minutes=Object.values(measuredMs).reduce((sum,ms)=>sum+ms,0)/60000;
const report={milestone:'Shell 128',baseline:approved.baselineRevision,target:[50000,100000],
  newlyResolved:approved.accepted,targetMet:approved.accepted>=50000,
  chaptersWithNewCoverage:compilation.changedChapterFiles,
  versesWithNewCoverage:Object.values(compilation.books).reduce((sum,v)=>sum+v.verses,0),
  booksWithNewCoverage:Object.values(compilation.books).filter(v=>v.newlyResolved>0).length,
  byTestament:{old:qot.accepted,new:qnt.accepted},remainingUnresolved:population.corpus.unresolved-approved.accepted,
  qualifiedCountsByRule:approved.channels,attachedGrammar:approved.qualifiedFromAttachedGrammar,
  uniqueRemainingProposalExceptions:approved.withheld,exceptionReasons:approved.reasons,
  positionalSourceVerseCounts:ot.positionalSources,tagntAugmentation:greek.augmentation,
  eligible:population.corpus.eligible,sourceTermsBeforeQualification:ot.newSupportedOccurrences+nt.newSupportedOccurrences,
  knowledge:{verses:knowledge.verses,candidateSenses:knowledge.senses,bookFiles:knowledge.files,
    inputManifestSha256:hash(knowledge.inputs)},
  measuredMs,qualifiedPerAggregateProcessMinute:Math.round(approved.accepted/minutes),
  throughputQualification:'Denominator is the sum of measured selected pipeline command durations, some overlapping. It excludes earlier pilot research, waiting, independent reviewer effort, engineering verification and deployment. It is a reproducible pipeline rate rather than a measure of human annotation or total milestone speed.',
  independentHumanApprovals:0};
fs.writeFileSync('docs/shell-128-productivity.json',JSON.stringify(report,null,2)+'\n');
const sources={baseline:approved.baselineRevision,approvedManifestSha256:hash(approved),
  mergedSourceContractSha256:approved.sourceCandidateSummarySha256,
  sourcePins:approved.sourcePins,qualifiedChapterResearchShards:approved.candidateFiles,
  knowledgeInputSha256:hash(knowledge.inputs),knowledgeFilesSha256:hash(knowledge.files),
  sourceInputManifestSha256:{ot:hash(ot.inputs),nt:hash(nt.inputs),ntStep:hash(greek.inputs)},
  sourceCandidateFiles:{ot:ot.candidateFiles,nt:nt.candidateFiles,ntStep:greek.candidateFiles}};
fs.writeFileSync('docs/shell-128-authoring-provenance.json',JSON.stringify(sources,null,2)+'\n');
console.log({newlyResolved:report.newlyResolved,books:report.booksWithNewCoverage,chapters:report.chaptersWithNewCoverage,
  verses:report.versesWithNewCoverage,byTestament:report.byTestament,processRate:report.qualifiedPerAggregateProcessMinute});
