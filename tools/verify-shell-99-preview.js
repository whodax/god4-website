'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const shell99Publication=require('../docs/shell-99-kjv-review-publication.json');

const root=path.resolve(__dirname,'..');
const catalog='data/word-study/alignment/kjv-reviewed/';
const contextCatalog='data/word-study/alignment/kjv-context/';
const deployedFiles=(publication,context)=>[
  'index.html','sw.js','js/word-study/loader.js','js/word-study/controller.js','js/word-study/alignment.js',
  'js/word-study/original-language-provider.js','data/word-study/alignment/kjv-catalog-route/index.json',
  catalog+'NOTICE.md',
  ...Object.keys(publication.checksums).map(file=>catalog+file),
  ...(context?[contextCatalog+'NOTICE.md',...Object.keys(context.checksums).map(file=>contextCatalog+file)]:[])
];
const sha256=bytes=>createHash('sha256').update(bytes).digest('hex');
const gitHash=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');

async function verify(preview,commit,publication=shell99Publication,context=null){
  const files=deployedFiles(publication,context);
  if(!/^https:\/\/[a-f\d]{8}\.god4-us\.pages\.dev$/.test(preview)||!/^[a-f\d]{40}$/.test(commit))
    throw Error('Expected an immutable development preview and full Git commit');
  const tree=execFileSync('git',['ls-tree','-r','-z',commit],{cwd:root,encoding:'utf8',maxBuffer:12*1024*1024});
  const expected=new Map(tree.split('\0').filter(Boolean).flatMap(row=>{
    const [,oid,file]=/^[0-7]+ blob ([a-f\d]{40})\t(.+)$/.exec(row)||[];
    return file?[[file,oid]]:[];
  }));
  for(const file of files)if(!expected.has(file))throw Error('Runtime commit is missing '+file);
  const results=[];
  let next=0;
  async function compare(){
    while(next<files.length){
      const file=files[next++];
      const homepage=file==='index.html';
      const url=preview+'/'+(homepage?'':file);
      let response, failure;
      for(let attempt=0;attempt<3;attempt++){
        try{
          response=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error'});
          if(response.ok||response.status<500)break;
        }catch(error){failure=error;}
      }
      if(!response?.ok)throw Error(file+' returned '+(response?.status||failure?.message));
      const bytes=Buffer.from(await response.arrayBuffer());
      if(gitHash(bytes)!==expected.get(file))throw Error('Hosted bytes differ for '+file);
      const robots=homepage?response.headers.get('x-robots-tag'):null;
      if(homepage&&!/\bnoindex\b/i.test(robots||''))throw Error('Development preview is missing the noindex header');
      results.push({file,status:response.status,sha256:sha256(bytes),...(homepage&&{robots})});
    }
  }
  await Promise.all(Array.from({length:8},compare));
  results.sort((a,b)=>a.file.localeCompare(b.file));
  return {preview,commit,checked:files.length,matched:results.length,files:results};
}

if(require.main===module){
  const [preview,commit,output,publication,context]=process.argv.slice(2);
  if(!output)throw Error('Expected a report filename');
  verify(preview,commit,publication&&JSON.parse(fs.readFileSync(publication,'utf8')),
    context&&JSON.parse(fs.readFileSync(context,'utf8'))).then(report=>{
    fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify({preview,commit,checked:report.checked,matched:report.matched}));
  }).catch(error=>{console.error(error.message);process.exitCode=1;});
}

module.exports={verify};
