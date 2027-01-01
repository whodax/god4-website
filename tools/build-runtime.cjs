'use strict';
// Positive deployment allowlist. The repository itself is never the upload directory.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'dist');
const roots=['auth/','css/','data/','downloads/','guides/','images/','js/'];
const files=['index.html','offline.html','books-of-enoch.html','manifest.webmanifest','sw.js','_headers','_routes.json','robots.txt','sitemap.xml','404.html'];
function manifest(options={}){
  const tracked=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:8e6}).split('\0').filter(Boolean);
  const selected=new Set(tracked.filter(file=>files.includes(file)||roots.some(prefix=>file.startsWith(prefix))));
  // Retain public evidence reached from shipped notices. Executable development
  // code is linked to the public repository, never copied into the deployment.
  const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
  const queue=[...selected].filter(file=>/\.(?:md|txt)$/.test(file));
  const rewritten=new Map();
  for(let i=0;i<queue.length;i++){
    const file=queue[i],source=fs.readFileSync(path.join(root,file),'utf8');
    const body=source.replace(/(\]\()([^\s)#]+)([^)]*\))/g,(all,before,href,after)=>{
      if(/^(?:[a-z]+:|#|\/\/)/i.test(href))return all;
      const target=path.posix.normalize(path.posix.join(path.posix.dirname(file),href.split('#')[0]));
      if(!tracked.includes(target))return all;
      if(target.startsWith('docs/')||target.startsWith('tools/')){
        return before+'https://github.com/whodax/god4-website/blob/'+revision+'/'+target+after;
      }
      return all;
    });
    if(body!==source)rewritten.set(file,Buffer.from(body.replace(/\r\n/g,'\n')));
  }
  const consolidation=require('./consolidate-runtime-alignment.cjs').plan(selected,{enabled:options.consolidate??process.env.GOD4_ALIGNMENT_CONSOLIDATION!=='off',read:file=>fs.readFileSync(path.join(root,file))});
  for(const[file,bytes]of consolidation.overlays)rewritten.set(file,bytes);
  return {selected:[...consolidation.selected].sort(),rewritten,revision,consolidation:consolidation.report};
}
function build(){
  require('./build-compact-runtime.cjs').build(true);
  if(path.dirname(output)!==root||path.basename(output)!=='dist')throw Error('Unsafe output path');
  fs.rmSync(output,{recursive:true,force:true,maxRetries:8,retryDelay:150});
  fs.mkdirSync(output,{recursive:true});
  const {selected,rewritten,revision,consolidation}=manifest();
  const hashes={};
  for(const file of selected){
    const source=rewritten.get(file)||fs.readFileSync(path.join(root,file));
    const body=/\.(?:js|css|html|json|md|txt|webmanifest|xml)$/.test(file)||/(?:LICENSE|NOTICE)$/.test(file)?Buffer.from(source.toString('utf8').replace(/\r\n/g,'\n')):source;
    const destination=path.join(output,file);
    fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,body);
    hashes[file]=crypto.createHash('sha256').update(body).digest('hex');
    if(body.length>25*1024*1024)throw Error('Pages asset exceeds 25 MiB: '+file);
  }
  if(selected.length>20000)throw Error('Free Pages asset capacity exceeded');
  const controlPaths=['_headers','_routes.json','_redirects'].filter(file=>selected.includes(file));
  const assetCount=selected.filter(file=>!controlPaths.includes(file)).length;
  const report={revision,count:selected.length,assetCount,controlPaths,headroom:20000-assetCount,conservativeHeadroom:20000-selected.length,noticeLinksToRepository:[...rewritten.keys()].filter(f=>/\.(md|txt)$/.test(f)),consolidation,sha256:hashes};
  fs.mkdirSync(path.join(root,'.shell-111'),{recursive:true});
  fs.writeFileSync(path.join(root,'.shell-111/runtime-manifest.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({count:report.count,headroom:report.headroom,noticeLinksToRepository:rewritten.size}));
  return report;
}
if(require.main===module)build();
module.exports={manifest,build};
