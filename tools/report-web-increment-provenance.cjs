'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {hash}=require('./build-word-study-chapter-packages.cjs');
const initial=JSON.parse(fs.readFileSync('.shell-111/shell127/candidates-final/summary.json')),replay=JSON.parse(fs.readFileSync('.shell-111/shell127/replay/summary.json')),qualified=JSON.parse(fs.readFileSync('.shell-111/shell127/qualified-replay/summary.json')),accepted=require('./accepted-web-snapshot.cjs').load();
assert.deepEqual(initial.candidateFiles,replay.candidateFiles);
assert.deepEqual(JSON.parse(fs.readFileSync('.shell-111/shell127/qualified-final/summary.json')).candidateFiles,qualified.candidateFiles);
// Preserve the initial read trace for accepted KJV research as well as the
// replay's immutable WEB snapshot and final authoring modules.
const inputs={...initial.inputs,...replay.inputs},code=cp.execFileSync('git',['show',accepted.revision+':js/word-study/alignment.js'],{encoding:'utf8',maxBuffer:8e6});
inputs['tools/accepted-web-snapshot.cjs']=hash(fs.readFileSync('tools/accepted-web-snapshot.cjs','utf8').replace(/\r\n/g,'\n'));
for(const[file,digest]of Object.entries(inputs)) {
 const body=file==='js/word-study/alignment.js'?code:accepted.bodies.get(file)?.toString()??fs.readFileSync(file,'utf8');
 assert.equal(hash(body.replace(/\r\n/g,'\n')),digest,'Changed authoring input '+file);
}
for(const[file,digest]of Object.entries(qualified.authoringFiles))assert.equal(hash(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')),digest,file);
const report={milestone:'Shell 127',baselineRevision:accepted.revision,sourcePins:replay.sourcePins,semanticPins:'shell-104-kjv-ubs-sources.json',syntaxPins:'shell-103-kjv-syntax-sources.json',oetPins:'shell-105-kjv-oet-sources.json',inputs,qualifiedAuthoringFiles:qualified.authoringFiles,sourceContractSha256:qualified.sourceCandidateSummarySha256,candidateFiles:replay.candidateFiles,qualifiedFiles:qualified.candidateFiles,candidateFileDifferences:[],qualifiedFileDifferences:[],verifiedInputFiles:Object.keys(inputs).length,independentHumanApprovals:0,qualification:'WEB baseline JSON and resolver code are read from the immutable accepted Git revision. The initial accepted-KJV read trace is retained and its content hashes rechecked. New published WEB data cannot consume itself. Elapsed times are excluded from stable source contracts.'};
fs.writeFileSync('docs/shell-127-authoring-provenance.json',JSON.stringify(report,null,2)+'\n');console.log({verifiedInputs:report.verifiedInputFiles,candidateFiles:Object.keys(replay.candidateFiles).length,qualifiedFiles:Object.keys(qualified.candidateFiles).length,exactReplay:true});
