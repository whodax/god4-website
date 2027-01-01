'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {hash}=require('./build-word-study-chapter-packages.cjs'),{qualify}=require('./web-candidate-qualification.cjs');
const [current,prior]=process.argv.slice(2),s=JSON.parse(fs.readFileSync(path.join(current,'summary.json'))),old=JSON.parse(fs.readFileSync(path.join(prior,'summary.json')));
const report={milestone:'Shell 127',target:50000,newlyQualified:s.accepted,targetMet:s.accepted>=50000,priorWithheld:{total:0,alreadyResolvedInShell126:0,newlyQualified:0,stillWithheld:0,reasons:{}},qualifiedByRule:{},newProposalOccurrencesWithheld:s.withheld,qualifiedHumanApprovals:0};
const rows=new Map();
for(const b of Object.keys(s.books))for(const line of fs.readFileSync(path.join(current,b+'.jsonl'),'utf8').trim().split('\n')) {const r=JSON.parse(line);rows.set([b,r.chapter,r.verse].join(':'),r);for(const a of r.qualified)report.qualifiedByRule[a.evidence.rule]=(report.qualifiedByRule[a.evidence.rule]||0)+1;}
for(const b of Object.keys(old.books))for(const line of fs.readFileSync(path.join(prior,b+'.jsonl'),'utf8').trim().split('\n')) {
 const r=JSON.parse(line),n=rows.get([b,r.chapter,r.verse].join(':'));assert.ok(n);assert.equal(r.text,n.text);assert.equal(r.inputFingerprint,n.inputFingerprint);
 for(const e of qualify(r).exceptions) {
  report.priorWithheld.total++;
  if(n.existing.includes(e.wordOrdinal))report.priorWithheld.alreadyResolvedInShell126++;
  else if(n.qualified.some(a=>a.wordOrdinal===e.wordOrdinal))report.priorWithheld.newlyQualified++;
  else {report.priorWithheld.stillWithheld++;const reason=n.withheld.find(w=>w.wordOrdinal===e.wordOrdinal)?.reason||'no-corroborated-current-candidate';report.priorWithheld.reasons[reason]=(report.priorWithheld.reasons[reason]||0)+1;}
 }
}
assert.equal(report.priorWithheld.total,61869);assert.equal(report.priorWithheld.total,report.priorWithheld.alreadyResolvedInShell126+report.priorWithheld.newlyQualified+report.priorWithheld.stillWithheld);
report.qualification='All prior exceptions receive a reproducible disposition. Withheld is not the same as a unique linguistic ambiguity count. New resolutions are measured by a separate complete-corpus before/after audit. Target and whole-book completion are subject to reliable evidence; uncertain cases are retained.';
report.qualifiedManifestSha256=hash(fs.readFileSync(path.join(current,'summary.json')));fs.writeFileSync('docs/shell-127-exception-disposition.json',JSON.stringify(report,null,2)+'\n');console.log(report);
