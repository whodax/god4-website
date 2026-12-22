'use strict';
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const [input='.shell-111/gitleaks/history-redacted.json',scannedCommits='401',scannedBytes='619318659']=process.argv.slice(2);
const findings=JSON.parse(fs.readFileSync(input,'utf8'));
const reviewed=findings.map(finding=>{
  const text=execFileSync('git',['show',finding.Commit+':'+finding.File],{encoding:'utf8',maxBuffer:8e6});
  const line=text.split('\n')[finding.StartLine-1];
  let classification='unresolved';
  if(finding.File==='docs/shell-105-kjv-cpb-sources.json'&&/^\s*"[^"]+": "[a-f0-9]{64}",?\r?$/.test(line))classification='source-file SHA-256 checksum';
  if(finding.File==='js/auth/config.js'){
    if(/^\s*publishableKey:\s*['"]sb_publishable_[A-Za-z0-9_-]+['"],?\r?$/.test(line))classification='public Supabase publishable client credential';
    const token=/['"](eyJ[A-Za-z0-9_.-]+)['"]/.exec(line)?.[1];
    if(token){
      const payload=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());
      if(payload.role==='anon')classification='public Supabase anon client credential; role checked offline';
    }
  }
  // Never serialize Match, Secret, source lines, token payloads or emails.
  return {rule:finding.RuleID,file:finding.File,line:finding.StartLine,commit:finding.Commit,classification};
});
const report={tool:'Gitleaks 8.30.1, official release checksum verified',scope:'git log --all --full-history (all fetched refs, no shallow clone)',
  reachableCommits:Number(execFileSync('git',['rev-list','--all','--count'],{encoding:'utf8'})),scannerExit:findings.length?1:0,
  scannedDiffCommits:Number(scannedCommits),scannedDiffBytes:Number(scannedBytes),findings:reviewed,unresolved:reviewed.filter(row=>row.classification==='unresolved').length,
  limitations:'Pattern-based scanning cannot prove absence of every secret. Public anon keys are intentionally client-visible; database RLS review is outside this repository audit. No live credential was tested. No history was rewritten.'};
fs.writeFileSync('docs/shell-111-secret-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({findings:reviewed.length,unresolved:report.unresolved,classes:reviewed.reduce((out,row)=>(out[row.classification]=(out[row.classification]||0)+1,out),{})}));
if(report.unresolved)process.exitCode=1;
