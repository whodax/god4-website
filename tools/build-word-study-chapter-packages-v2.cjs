'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),assert=require('assert/strict'),{build,hash}=require('./build-word-study-chapter-packages.cjs');
const {promisify}=require('node:util');
const brotli=promisify(zlib.brotliCompress);
const base='data/word-study/chapter-packages/v2/';
function compact(data){
 const payload=structuredClone(data);for(const r of Object.values(payload.verses))delete r.inputWitness;
 const counts=new Map(),table=[],ids=new Map();
 function count(v){if(typeof v==='string'&&v.length>32)counts.set(v,(counts.get(v)||0)+1);else if(v&&typeof v==='object')Object.values(v).forEach(count);}count(payload);
 function pack(v){if(typeof v==='string'&&(counts.get(v)||0)>1){if(!ids.has(v)){ids.set(v,table.length);table.push(v);}return {$text:ids.get(v)};}if(Array.isArray(v))return v.map(pack);if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,pack(x)]));return v;}
 return {schema:'god4.chapter-package-compact',version:2,textTable:table,payload:pack(payload)};
}
async function run(check=false,reportFile='docs/shell-124-package-build.json'){
 const start=Date.now(),snapshot=await build({snapshot:true}),files={},indexes={},metrics=[],metricInputs=[];
 snapshot.sourceManifest['tools/build-word-study-chapter-packages-v2.cjs']=hash(fs.readFileSync(__filename,'utf8').replace(/\r\n/g,'\n'));
 const sourceHash=hash(snapshot.sourceManifest),buildId=hash({format:2,sources:snapshot.sourceManifest,parent:snapshot.index.build});
 for(const original of snapshot.packages){
  original.build=buildId;original.sourceManifest=sourceHash;
  const edition=original.edition,index=indexes[edition]??={schema:'god4.chapter-index',version:2,edition,contract:1,providerRevision:snapshot.index.providerRevision,build:buildId,notice:'/'+base+'NOTICE.md',provenance:'/'+base+'provenance.json',sourceManifestHash:sourceHash,packages:{}};
  const body=JSON.stringify(compact(original))+'\n',digest=hash(body),key=[edition,original.bookId,original.chapter].join(':'),file=base+edition+'/'+original.bookId+'/'+original.chapter+'-'+digest.slice(0,16)+'.json';
  files[file]=body;index.packages[key]={path:'/'+file,sha256:digest,bytes:Buffer.byteLength(body)};
  metricInputs.push({key,file,decodedBytes:Buffer.byteLength(body),
    baselineMaterializationBytes:snapshot.metrics.find(m=>m.key===key).decodedBytes,sha256:digest});
 }
 // Compression metrics do not affect package content or order. Bound work to
 // four concurrent compressors and retain the original deterministic row order.
 let nextMetric=0;
 const compressionStarted=Date.now();
 await Promise.all(Array.from({length:4},async()=>{
  while(nextMetric<metricInputs.length) {
   const i=nextMetric++,{file,...metric}=metricInputs[i],body=files[file];
   const compressed=await brotli(body);
   metrics[i]={...metric,gzipBytes:zlib.gzipSync(body).length,brotliBytes:compressed.length};
  }
 }));
 const compressionDurationMs=Date.now()-compressionStarted;
 for(const[e,index]of Object.entries(indexes))files[base+e+'/index.json']=JSON.stringify(index)+'\n';
 files[base+'provenance.json']=JSON.stringify({schema:'god4.chapter-provenance',version:2,build:buildId,sources:snapshot.sourceManifest,sourceManifestHash:sourceHash})+'\n';
 if(check){for(const[file,body]of Object.entries(files))assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),body,file);}
 else{
  const old=[];for(const e of Object.keys(indexes)){const p=base+e+'/index.json';if(fs.existsSync(p))for(const row of Object.values(JSON.parse(fs.readFileSync(p)).packages))old.push(row.path.slice(1));}
  for(const[file,body]of Object.entries(files)){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body);}
  for(const file of old)if(!Object.hasOwn(files,file)){const resolved=path.resolve(file);assert.ok(resolved.startsWith(path.resolve(base)+path.sep)&&/\/[1-9]\d*-[a-f0-9]{16}\.json$/.test(file));fs.unlinkSync(resolved);}
 }
 const report={schema:2,build:buildId,packages:metrics,packageCount:metrics.length,outputFiles:Object.keys(files).length+1,noticeFiles:1,editionIndexes:Object.keys(indexes).length,provenanceFiles:1,totals:metrics.reduce((a,m)=>{for(const k of ['decodedBytes','gzipBytes','brotliBytes','baselineMaterializationBytes'])a[k]=(a[k]||0)+m[k];return a;},{}),indexDecodedBytes:Object.entries(files).filter(([f])=>f.endsWith('/index.json')).reduce((n,[,b])=>n+Buffer.byteLength(b),0),largestPackageBytes:Math.max(...metrics.map(m=>m.decodedBytes)),durationMs:Date.now()-start,legacyV1FilesChanged:false,deterministicCheck:check,compressionDurationMs};
 if(!check)fs.writeFileSync(reportFile,JSON.stringify(report,null,2)+'\n');console.log({check,packages:metrics.length,decoded:report.totals.decodedBytes,uncompacted:report.totals.baselineMaterializationBytes,index:report.indexDecodedBytes,ms:report.durationMs});return report;
}
if(require.main===module)run(process.argv.includes('--check'),process.argv.find(a=>a.startsWith('--report='))?.slice(9)).catch(e=>{console.error(e);process.exitCode=1});
module.exports={run,compact,base};
