'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {gzipSync}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32e6}).trim();
const baseline='0d69bbbc8bfb2592c5a1a41b4fcd0a076100a982';
const files=git('ls-tree','-r','--name-only',baseline).split('\n');
const runtime=files.filter(file=>/^(?:auth|css|data|downloads|guides|images|js)\//.test(file)||/^(?:index\.html|offline\.html|books-of-enoch\.html|manifest\.webmanifest|sw\.js|_headers|_routes\.json)$/.test(file));
const groups={};
for(const file of files){const key=file.split('/')[0];(groups[key]??=[]).push(file);}
const catalogs={};
for(const file of runtime.filter(file=>file.startsWith('data/word-study/')&&file.endsWith('.json'))){
  const parts=file.split('/'),key=parts[2]==='alignment'?'alignment/'+parts[3]:parts[2].endsWith('.json')?'dictionary-shards':parts[2];
  const row=catalogs[key]??={files:0,bytes:0,chapters:0,maxChapterBytes:0,books:{}};
  const bytes=fs.readFileSync(path.join(root,file));row.files++;row.bytes+=bytes.length;
  if(/\/\d+\.json$/.test(file)){
    row.chapters++;row.maxChapterBytes=Math.max(row.maxChapterBytes,bytes.length);
    const book=parts.at(-2);(row.books[book]??=[]).push({file,bytes:bytes.length});
  }
}
for(const row of Object.values(catalogs)){
  const packs=Object.values(row.books).map(chapters=>Buffer.from('{'+chapters.map(({file})=>JSON.stringify(path.basename(file,'.json'))+':'+fs.readFileSync(path.join(root,file),'utf8').trim()).join(',')+'}'));
  row.bookPackages=packs.length;row.maxBookBytes=Math.max(0,...packs.map(x=>x.length));row.bookPackageGzipBytes=packs.reduce((n,x)=>n+gzipSync(x).length,0);
  delete row.books;
}
async function probe(origin){
  const paths=['/tools/build-kjv-catalog-route.js','/tests/word-study-alignment.unit.js','/docs/shell-110-word-study.md','/workers/tts-rate-limit/worker.js','/workers/tts-rate-limit/wrangler.toml','/functions/api/tts.js','/package.json','/robots.txt','/sitemap.xml','/api/tts'];
  return Promise.all(paths.map(async url=>{
    try{
      const response=await fetch(origin+url,{signal:AbortSignal.timeout(20000)}),body=Buffer.from(await response.arrayBuffer());
      let exactRepositoryBody=false;
      try{exactRepositoryBody=body.toString().replace(/\r\n/g,'\n')===fs.readFileSync(path.join(root,url.slice(1)),'utf8').replace(/\r\n/g,'\n');}catch{}
      return {path:url,status:response.status,type:response.headers.get('content-type'),bytes:body.length,exactRepositoryBody,htmlFallback:/<!doctype html|<html/i.test(body.toString().slice(0,1000)),sha256:require('node:crypto').createHash('sha256').update(body).digest('hex')};
    }catch(error){return {path:url,error:error.message};}
  }));
}
async function main(){
  const [previous,production]=await Promise.all([probe('https://1a409434.god4-us.pages.dev'),probe('https://god4.us')]);
  const report={baseline,tracked:files.length,byRoot:Object.fromEntries(Object.entries(groups).map(([key,list])=>[key,list.length])),runtimeCandidates:runtime.length,developmentAndConfiguration:files.length-runtime.length,catalogs,previousPreview:previous,production};
  fs.writeFileSync(path.join(root,'docs/shell-111-capacity-exposure.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({tracked:report.tracked,runtimeCandidates:runtime.length,developmentAndConfiguration:report.developmentAndConfiguration,previousPreview:previous,production}));
}
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
