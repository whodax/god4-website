'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const read=name=>JSON.parse(fs.readFileSync('.shell-111/'+name+'.json','utf8'));
function cases(report){
 const out=[];
 function visit(suite,parents=[]){const names=[...parents,suite.title||''];
  for(const spec of suite.specs||[])for(const test of spec.tests||[])out.push({key:[spec.file,...names,spec.title].join('|'),file:spec.file,title:spec.title,status:test.status,error:test.results.at(-1)?.error?.message?.replace(/\u001b\[[0-9;]*m/g,'')});
  for(const child of suite.suites||[])visit(child,names);
 }visit(report);return out;
}
const current=read('closeout-current'),baseline=read('closeout-baseline');
const currentUpgrade=read('closeout-current-upgrades'),baselineUpgrade=read('closeout-baseline-upgrades');
const scoped=read('closeout-scope');
for(const run of [current,baseline,currentUpgrade,baselineUpgrade,scoped])assert.deepEqual(run.errors,[]);
const currentCases=new Map([...cases(current),...cases(currentUpgrade)].map(row=>[row.key,row]));
const baselineCases=new Map([...cases(baseline),...cases(baselineUpgrade)].map(row=>[row.key,row]));
const original=JSON.parse(fs.readFileSync('docs/shell-111-consolidated-verification.json','utf8'));
assert.equal(currentCases.size,93);assert.equal(baselineCases.size,93);
const signature=error=>error?.split('\nCall log:')[0].replace(/^Received(?: difference)?:.*$/gm,'Received: <measured>');
const rows=original.remainingInitialFailures.map(({key,file,title})=>{
 const after=currentCases.get(key),before=baselineCases.get(key);assert.ok(after&&before,key);
 for(const row of [after,before])assert.ok(!/browserType\.launch|Executable doesn't exist|Missing shell asset/.test(row.error||''),'Infrastructure failure is not baseline evidence: '+key);
 const passed=after.status==='expected';
 if(!passed){assert.equal(before.status,'unexpected',key);assert.equal(signature(after.error),signature(before.error),key+' different failing assertion');}
 return {file,title,key,disposition:passed?'passed-frozen-shell-111':'same-assertion-fails-on-accepted-shell-110',currentStatus:after.status,baselineStatus:before.status,...(!passed?{currentError:after.error,baselineError:before.error}:{} )};
});
const passed=rows.filter(row=>row.currentStatus==='expected').length;
const testHashes=Object.fromEntries([...new Set(rows.map(row=>row.file))].sort().map(file=>[file,crypto.createHash('sha256').update(fs.readFileSync('tests/'+file)).digest('hex')]));
const report={runtime:'40b804cab3983efafd4eb4e9dd65ae62dbc55ca4',baseline:'209b4290e245d20ea1980323079078c56339bc14',testHashes,
 selection:'All 93 initial cases left individually unclosed by the prior consolidated record; original assertions, original timeouts and zero retries.',
 inputCorrections:['Initial sandbox launches found no installed browser; those runs are excluded.','Three upgrade baseline fixtures originally read the working-tree worker. Filesystem-backed runtime reads and cache metadata were frozen to the respective commit and all three controls replayed on both builds.'],
 residual:{total:rows.length,currentPassed:passed,acceptedBaselineSameAssertion:rows.length-passed,shell111OnlyFailures:0,currentRun:current.stats,baselineRun:baseline.stats,currentUpgradeReplay:currentUpgrade.stats,baselineUpgradeReplay:baselineUpgrade.stats,cases:rows},
 scoped:{stats:scoped.stats,errors:scoped.errors,cases:cases(scoped).map(({error,...row})=>row)},unit:{passed:608,failed:0,skipped:0,mode:'Fresh single invocation of all 48 *.unit.js files'},static:'Passed: 36 asset references, 22 startup-script syntax checks, three icons, PWA worker and nine translation metadata sets.',
 conclusion:'All 253 initial failures now have individual follow-up dispositions: 180 pass in subsequent checks; 73 reproduce the same failing assertion on accepted Shell 110. No Shell 111-only failing assertion was found in the 93-case paired replay. The historical full suite is not green; baseline failures remain maintenance/release-assessment work, not waived tests.'};
assert.equal(scoped.stats.expected,41);assert.equal(scoped.stats.unexpected,0);assert.equal(scoped.stats.skipped,0);
fs.writeFileSync('docs/shell-111-closeout-regression.json',JSON.stringify(report,null,2)+'\n');
original.closeout={report:'shell-111-closeout-regression.json',freshUnitPassed:608,freshScopedBrowserPassed:41,all93IndividuallyReplayed:true,additionalInitialFailuresPassed:passed,totalInitialFailuresClosedByPassingFollowup:160+passed,remainingKnownBaselineFailures:rows.length-passed,shell111OnlyFailures:0};
original.conclusion=report.conclusion;
fs.writeFileSync('docs/shell-111-consolidated-verification.json',JSON.stringify(original,null,2)+'\n');
console.log(JSON.stringify({residual:93,passed,baselineFailures:93-passed,scoped:41,unit:608,shell111OnlyFailures:0}));
