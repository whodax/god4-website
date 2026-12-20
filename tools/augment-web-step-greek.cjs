'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {provider}=require('./import-web-alignment');
const {loadBibleLibrary}=require('./audit-word-study-coverage');
const {hash}=require('./build-word-study-chapter-packages.cjs');
const {safeOutput}=require('./generate-web-candidates.cjs');
const {load,shell127Revision,shell128Revision}=require('./accepted-web-snapshot.cjs');
const {create,glossWindows}=require('./web-step-corroboration.cjs');
const {sharedGreekFrame}=require('./verified-donor-frame.cjs');
const {graph,safeDonorGroups,mergeProposals}=require('./web-candidate-engine.cjs');

async function run(input,output) {
  const start=Date.now(),dest=safeOutput(output);fs.mkdirSync(dest,{recursive:true});
  const candidates=JSON.parse(fs.readFileSync(path.join(input,'summary.json')));
  assert.ok([shell127Revision,shell128Revision].includes(candidates.acceptedRuntime));
  assert.equal(candidates.options.onlyNewTestament,true);
  const baseline=load(candidates.acceptedRuntime),native=provider(),kjv=loadBibleLibrary('kjv.js','kjvLibrary');
  const step=create('..',{greek:true,hebrew:false,includeEntities:false});
  const stats={sharedPassages:0,rawProposals:0,byBook:{}};
  for(const bookId of Object.keys(candidates.books)) {
    const file=bookId+'.jsonl',inputBytes=fs.readFileSync(path.join(input,file));
    assert.equal(hash(inputBytes),candidates.candidateFiles[file]);
    const result=[];let supplied=0;
    for(const line of inputBytes.toString().trim().split('\n')) {
      const row=JSON.parse(line),{chapter,verse,text}=row,context={bookId,chapter,verse,verseText:text,translationId:'web',alignmentTextVerified:true};
      const target=await native.lookupVerse(context);
      assert.equal(hash(target.records),row.inputFingerprint);
      const gloss=step.forVerse(context,target.records);
      const verseText=kjv[bookId]?.[chapter]?.verses[verse-1];
      if(gloss&&verseText) {
        const k={...context,translationId:'kjv',verseText};
        const original=await baseline.engine.resolveVerse(k,await native.lookupVerse(k),{legacy:true});
        const donors=safeDonorGroups(verseText,original.alignment?.groups||[]);
        const shared=sharedGreekFrame(original.records,target.records,donors.groups);
        if(shared) {
          stats.sharedPassages++;
          const extra=glossWindows(text,target.records,graph(verseText,shared.groups),gloss,'step-tagnt');
          supplied+=extra.length;
          if(extra.length) {
            row.proposals=mergeProposals(row.proposals,extra);
            row.nativeFrames={...row.nativeFrames,'accepted-kjv':shared.frame};
          }
        }
      }
      result.push(JSON.stringify(row));
    }
    const body=result.join('\n')+'\n';
    fs.writeFileSync(path.join(dest,file),body);
    candidates.candidateFiles[file]=hash(body);
    stats.byBook[bookId]=supplied;stats.rawProposals+=supplied;
    console.log({bookId,proposals:supplied});
  }
  candidates.sourcePins={...candidates.sourcePins,stepGreek:step.pins};
  candidates.inputs={...candidates.inputs};
  for(const file of ['tools/augment-web-step-greek.cjs','tools/web-step-corroboration.cjs','tools/word-study-step.js','tools/word-study-kjv-greek-forms.js']) {
    candidates.inputs[file]=hash(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'));
  }
  candidates.augmentation={...stats,durationMs:Date.now()-start};
  fs.writeFileSync(path.join(dest,'summary.json'),JSON.stringify(candidates,null,2)+'\n');
  console.log(candidates.augmentation);
}
if(require.main===module)run(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={run};
