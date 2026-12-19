'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tokens}=require('./audit-word-study-corpus'),{provider}=require('./import-web-alignment');
const {hash,explain}=require('./build-word-study-chapter-packages.cjs');
async function run(input,output='.shell-111/shell127/evaluation') {
 const native=provider(),source=JSON.parse(fs.readFileSync(path.join(input,'summary.json')));
 const baseline=require('./accepted-web-snapshot.cjs').load(source.baselineRevision);
 const controls={proposals:0,exact:0,subset:0,incompatible:0,unlinkedAcceptedControl:0,details:[],qualified:{proposals:0,exact:0,subset:0,incompatible:0,unlinkedAcceptedControl:0,details:[]}},review=[],rows=new Map();
 const frozen=JSON.parse(fs.readFileSync('docs/shell-126-frozen-evaluation.json'));
 const totals={accepted:0,withheld:0,reasons:{},rules:{},books:{}};
 for(const bookId of Object.keys(source.books)) {
  const bytes=fs.readFileSync(path.join(input,bookId+'.jsonl'));assert.equal(hash(bytes),source.candidateFiles[bookId+'.jsonl']);
  for(const line of bytes.toString().trim().split('\n')) {
   const row=JSON.parse(line),words=tokens(row.text),key=[bookId,row.chapter,row.verse].join(':');rows.set(key,row);
   const withheld=[...new Map(row.withheld.map(w=>[w.wordOrdinal,w])).values()];
   totals.accepted+=row.qualified.length;totals.withheld+=withheld.length;
   for(const a of row.qualified){const rule=a.evidence.rule;totals.rules[rule]=(totals.rules[rule]||0)+1;totals.books[bookId]=(totals.books[bookId]||0)+1;}
   for(const w of withheld)totals.reasons[w.reason]=(totals.reasons[w.reason]||0)+1;
   if(!['ruth','philemon','obadiah','2-john'].includes(bookId))continue;
   const c={translationId:'web',bookId,chapter:row.chapter,verse:row.verse,verseText:row.text,alignmentTextVerified:true},n=await native.lookupVerse(c),prior=await baseline.engine.resolveVerse(c,n,{legacy:true});
   const seen=new Set();for(const p of row.proposals.filter(p=>!p.conflict))for(const[j,i]of p.english.entries()) {
    const identity=i+':'+p.edges[j].join(',');if(seen.has(identity))continue;seen.add(identity);
    const x=await explain(baseline.engine,c,prior,{...words[i],eligible:true});controls.proposals++;
    if(hash(x.original)===hash(p.edges[j]))controls.exact++;
    else if(p.edges[j].every(p=>x.original.includes(p)))controls.subset++;
    else if(!x.original.length)controls.unlinkedAcceptedControl++;
    else {controls.incompatible++;controls.details.push({key,word:words[i].displayWord,wordOrdinal:i,accepted:x.original,candidate:p.edges[j],evidence:p.evidence});}
   }
   for(const a of row.qualified) {
    const x=await explain(baseline.engine,c,prior,{...words[a.wordOrdinal],eligible:true}),q=controls.qualified;q.proposals++;
    if(hash(x.original)===hash(a.native))q.exact++;
    else if(a.native.every(p=>x.original.includes(p)))q.subset++;
    else {q[x.original.length?'incompatible':'unlinkedAcceptedControl']++;q.details.push({key,word:words[a.wordOrdinal].displayWord,accepted:x.original,candidate:a.native,qualification:a.evidence,definition:a.definition});}
   }
  }
 }
 for(const c of frozen.cases) {
  const row=rows.get([c.bookId,c.chapter,c.verse].join(':')),words=tokens(c.text);
  for(const i of c.wordOrdinals) {const a=row?.qualified.find(x=>x.wordOrdinal===i);review.push({bookId:c.bookId,chapter:c.chapter,verse:c.verse,stratum:c.stratum,wordOrdinal:i,word:words[i].displayWord,text:c.text,status:a?'qualified-engineering-proposal':'no-new-qualified-proposal',native:a?.native.map(p=>({position:p,tuple:row.native[p]})),definition:a?.definition,qualification:a?.evidence,corroboration:a?.sourceEvidence});}
 }
 fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'frozen-results.json'),JSON.stringify(review,null,2)+'\n');fs.writeFileSync(path.join(output,'frozen-review.txt'),review.filter(x=>x.native).map((x,i)=>i+' '+x.bookId+' '+x.chapter+':'+x.verse+' ['+x.wordOrdinal+'] '+x.word+' -> '+x.native.map(n=>n.position+':'+n.tuple.join('/')).join(',')+'\n'+x.text+'\n'+x.definition.definition+'\n').join('\n'));
 const report={...totals,controls,frozenEvaluationSha256:hash(fs.readFileSync('docs/shell-126-frozen-evaluation.json')),frozenCases:frozen.cases.length,frozenOccurrences:review.length,qualifiedFrozenOccurrences:review.filter(x=>x.native).length,independentHumanApprovals:0,linguisticErrorRate:null,qualification:'Accepted engineering controls compare ownership only. Exact/subset agreement is not an independent linguistic accuracy estimate. The unchanged 33-case original holdout remains excluded from candidate generation.'};
 fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(report,null,2)+'\n');console.log({accepted:totals.accepted,withheld:totals.withheld,controls});return report;
}
if(require.main===module)run(process.argv[2],process.argv[3]).catch(e=>{console.error(e);process.exitCode=1});module.exports={run};
