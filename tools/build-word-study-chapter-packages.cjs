'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const {runtime,tokens}=require('./audit-word-study-corpus'),{provider}=require('./import-web-alignment'),{loadBibleLibrary}=require('./audit-word-study-coverage'),canon=require('../js/bible/canon');
const root=path.resolve(__dirname,'..'),profile=require('./word-study-chapter-pilot.json'),base='data/word-study/chapter-packages/v1/';
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>x[k]!==undefined).map(k=>[k,canonical(x[k])])):x;
const hash=x=>crypto.createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(canonical(x))).digest('hex');
const read=p=>fs.readFileSync(path.join(root,p)),normalized=p=>read(p).toString('utf8').replace(/\r\n/g,'\n');
async function explain(engine,context,result,word){
 const catholic=word.eligible&&result.catholicExplanations?.[word.start+':'+word.end];
 if(catholic)return {eligible:true,classification:catholic.classification,original:catholic.original,definition:catholic.definition,
   channel:'catholicTranslationWitness',implicitType:catholic.classification==='literal'?null:catholic.definition.partOfSpeech};
 const study={...context,displayWord:word.displayWord,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true};
 const groups=engine.matchingGroups(result.alignment,{start:word.start,end:word.end}),original=[...new Set(groups.flatMap(g=>g.original))].sort((a,b)=>a-b),implicit=engine.contextualImplicit(study,result.records,result.alignment);
 let definition=null,channel=null;
 for(const name of ['contextualDefinition','contextualGrammar','contextualImplicit']){definition=engine[name]?.(study,result.records,result.alignment);if(definition){channel=name;break;}}
 if(!definition){definition=await engine.lookupKjvContext?.(study,result.records,result.alignment);if(definition)channel='lookupKjvContext';}
 let classification=!word.eligible?'supplied':original.length?'literal':implicit?/interpret/i.test(implicit.partOfSpeech||'')?'interpretive':/implicit/i.test(implicit.partOfSpeech||'')?'implicit':'implicit-or-interpretive':'unresolved';
 return {eligible:word.eligible,classification,original,definition:definition||null,channel,implicitType:implicit?.partOfSpeech||null};
}
async function build({check=false,snapshot=false}={}){
 const started=Date.now(),inputs=new Set(),trace=[];
 const onRead=p=>{if(fs.existsSync(path.join(root,p)))inputs.add(p)};
 const engine=runtime(null,null,path.join(root,'data/word-study/alignment/kjv-context'),{onRead}),original=provider(onRead),libraries=new Map(),packages=[];
 const moduleFiles=['js/word-study/alignment.js','js/word-study/original-language-provider.js','js/bible/canon.js','tools/word-study-chapter-pilot.json'];
 moduleFiles.forEach(p=>inputs.add(p));
 const notices=fs.readdirSync(path.join(root,'data/word-study/alignment')).flatMap(d=>{const p='data/word-study/alignment/'+d+'/NOTICE.md';return fs.existsSync(path.join(root,p))?[p]:[]});
 notices.push('data/word-study/SOURCES.md');notices.forEach(p=>inputs.add(p));
 const selection=profile.selection.slice(),approvedPath='data/word-study/alignment/web-reviewed/index.json';
 if(snapshot&&fs.existsSync(path.join(root,approvedPath))){inputs.add(approvedPath);const approved=JSON.parse(read(approvedPath));assert.equal(approved.schema,'god4.web-adjudications-index');assert.equal(approved.version,1);assert.equal(approved.edition,'web');for(const key of Object.keys(approved.chapters)){const[bookId,c]=key.split(':'),chapter=Number(c);assert.ok(canon.order('web').includes(bookId)&&Number.isSafeInteger(chapter)&&chapter>0);if(!selection.some(s=>s.edition==='web'&&s.bookId===bookId&&s.chapter===chapter))selection.push({edition:'web',bookId,chapter,role:'source-backed engineering batch'});}}
 for(const selected of selection){
  const {edition,bookId,chapter}=selected;
  if(!libraries.has(edition)){libraries.set(edition,loadBibleLibrary(edition+'.js',edition+'Library'));inputs.add('js/bible/'+edition+'.js');}
  const verses=libraries.get(edition)[bookId]?.[chapter]?.verses;assert.ok(Array.isArray(verses),JSON.stringify(selected));
  const data={schema:'god4.chapter-package',version:1,contract:engine.resolverContract.version,providerRevision:engine.packageProviderRevision,build:null,edition,bookId,chapter,canon:canon.order(edition),role:selected.role,sourceTable:[],verses:{}};
  for(const [offset,text]of verses.entries()){
   if(!text?.trim())continue;
   const context={translationId:edition,bookId,chapter,verse:offset+1,verseText:text,alignmentTextVerified:true},input=await original.lookupVerse(context),result=await engine.resolveVerse(context,input,{legacy:true});
   assert.ok(result);
   const supplied=edition==='kjv'?[...text.matchAll(/\[[^\]]*\]/g)].map(m=>({start:m.index,end:m.index+m[0].length})):[];
   const words=tokens(text).map(w=>({...w,text:w.displayWord,eligible:!supplied.some(s=>s.start<w.end&&s.end>w.start)}));
   const explanations={};for(const word of words){const x=await explain(engine,context,result,word);if(x.definition||x.implicitType)explanations[word.start+':'+word.end]=x;}
   const sourceIds=new Map(data.sourceTable.map((s,i)=>[hash(s),i]));
   function pack(value,key){if(key==='source'&&value&&(typeof value==='object'||typeof value==='string')&&!Array.isArray(value)){const id=hash(value);if(!sourceIds.has(id)){sourceIds.set(id,data.sourceTable.length);data.sourceTable.push(value);}return {$source:sourceIds.get(id)};}if(Array.isArray(value))return value.map(v=>pack(v));if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,pack(v,k)]));return value;}
   const inputIds=new Map(input.records.map((r,i)=>[hash(r),i])),recordPlan=result.records.map(r=>inputIds.has(hash(r))?inputIds.get(hash(r)):{record:r});
   const row={text,status:result.status,inputFingerprint:hash(input.records),inputWitness:engine.packageWitness(input.records).map(t=>t.map((v,i)=>i===9?pack(v,'source'):v)),recordPlan,alignment:pack(result.alignment),words:words.map(({start,end,eligible})=>[start,end,eligible]),supplied,explanations:pack(explanations)};
   data.verses[offset+1]=row;
  }
  packages.push(data);
 }
 const sourceManifest=Object.fromEntries([...inputs].sort().map(p=>[p,hash(normalized(p))])),buildId=hash({schema:1,contract:engine.resolverContract,profile,sources:sourceManifest});
 const index={schema:'god4.chapter-index',version:1,contract:1,providerRevision:engine.packageProviderRevision,build:buildId,notice:'/'+base+'NOTICE.md',acceptedRuntime:profile.acceptedRuntime,sources:sourceManifest,packages:{}},files={},metrics=[];
 for(const data of packages){
  data.build=buildId;data.sourceManifest=hash(sourceManifest);
  const body=JSON.stringify(data)+'\n',digest=hash(body),file=base+data.edition+'/'+data.bookId+'/'+data.chapter+'-'+digest.slice(0,16)+'.json',key=[data.edition,data.bookId,data.chapter].join(':');
  index.packages[key]={path:'/'+file,sha256:digest,bytes:Buffer.byteLength(body)};
  files[file]=body;
  let eligible=0,literal=0,implicit=0,unresolved=0;for(const [verse,row]of Object.entries(data.verses)){
   const input=row.inputWitness.map(t=>({bookId:t[0],chapter:t[1],verse:t[2],tokenIndex:t[3],surface:t[4],strongsNumber:t[5],morphology:t[6],language:t[7],status:t[8],source:typeof t[9]==='object'?data.sourceTable[t[9].$source]:t[9]}));
   const restored=engine.validateChapterPackage(data,{translationId:data.edition,bookId:data.bookId,chapter:data.chapter,verse:Number(verse),verseText:row.text},input,{build:buildId});if(!restored)fs.writeFileSync(path.join(root,'.shell-111/shell123/invalid-package.json'),JSON.stringify({data,input,verse}));assert.ok(restored,'Invalid compiled package '+key+':'+verse);
   for(const [start,end,isEligible]of row.words)if(isEligible){eligible++;const owners=engine.matchingGroups(restored.alignment,{start,end});if(owners.length)literal++;else if(row.explanations[start+':'+end]?.implicitType)implicit++;else unresolved++;}
  }
  metrics.push({key,verses:Object.keys(data.verses).length,eligible,literal,implicitOrInterpretive:implicit,unresolved,decodedBytes:Buffer.byteLength(body),gzipBytes:zlib.gzipSync(body).length,brotliBytes:zlib.brotliCompressSync(body).length,sha256:digest});
 }
 files[base+'index.json']=JSON.stringify(index)+'\n';
 if(snapshot)return {packages,index,metrics,sourceManifest,buildDurationMs:Date.now()-started};
 if(check){for(const[p,body]of Object.entries(files))assert.equal(read(p).toString('utf8'),body,p+' differs');}
 else{
  const prior=fs.existsSync(path.join(root,base+'index.json'))?JSON.parse(read(base+'index.json')):null;
  for(const[p,body]of Object.entries(files)){fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),body);}
  if(prior?.schema==='god4.chapter-index')for(const row of Object.values(prior.packages||{})){
   const p=row.path?.replace(/^\//,'');if(!p||Object.hasOwn(files,p))continue;
   const absolute=path.resolve(root,p),allowed=path.resolve(root,base)+path.sep;
   assert.ok(absolute.startsWith(allowed)&&/\/[1-9]\d*-[a-f0-9]{16}\.json$/.test(p),'Unsafe obsolete generated package path');fs.unlinkSync(absolute);
  }
 }
 const report={profile:'tools/word-study-chapter-pilot.json',build:buildId,packageCount:packages.length,packageAndIndexFiles:Object.keys(files).length,additionalNoticeFiles:1,sourceFiles:Object.keys(sourceManifest).length,sourceManifestHash:hash(sourceManifest),packages:metrics,totals:metrics.reduce((a,m)=>{for(const k of ['verses','eligible','literal','implicitOrInterpretive','unresolved','decodedBytes','gzipBytes','brotliBytes'])a[k]=(a[k]||0)+m[k];return a},{}),indexDecodedBytes:Buffer.byteLength(files[base+'index.json']),largestPackageBytes:Math.max(...metrics.map(m=>m.decodedBytes)),buildDurationMs:Date.now()-started,deterministicCheck:check,newlyResolvedOccurrences:0,humanApproval:false,coverageExpansion:false};
 if(!check)fs.writeFileSync(path.join(root,'docs/shell-123-package-build.json'),JSON.stringify(report,null,2)+'\n');
 return report;
}
if(require.main===module)build({check:process.argv.includes('--check')}).then(r=>console.log({packages:r.packageCount,files:r.packageAndIndexFiles+1,decoded:r.totals.decodedBytes,largest:r.largestPackageBytes,ms:r.buildDurationMs,check:r.deterministicCheck})).catch(e=>{console.error(e);process.exitCode=1});
module.exports={build,explain,canonical,hash,profile,base};
