'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const source=fs.readFileSync('js/word-study/alignment.js','utf8');
function packageLookup({network=null,cached=null,v1={packageStatus:'unavailable'},previous=false}={}) {
 const c={URLSearchParams,location:{search:'?study-packages=127'+(previous?'&study-recovery=previous':'')},compactRoot:'/data/word-study/chapter-packages/v2/',packageProviderRevision:'pinned',compactIndexRequests:new Map(),compactIndexExpectedBuilds:new Map(),compactCached:async()=>cached?{json:async()=>cached}:null,requestJson:async()=>network,lookupChapterPackage:async()=>v1};
 vm.createContext(c);vm.runInContext(source.slice(source.indexOf('  function compactIndexValid('),source.indexOf('  async function compactCommit('))+source.slice(source.indexOf('  async function lookupCompactPackage('),source.indexOf('  // Shared browser/audit/compiler contract.'))+'\nglobalThis.lookup=lookupCompactPackage;',c);
 return ()=>c.lookup({translationId:'kjv',bookId:'genesis',chapter:1,verse:1,alignmentTextVerified:true},{records:[]});
}
test('absent offline indexes permit independently verified legacy resolution, not fabricated package data',async()=>{
 assert.equal(await packageLookup()(),undefined);
 const restored=await packageLookup({v1:{packageStatus:'verified',alignment:{status:'available'}}})();assert.equal(restored.packageRecovery,'accepted-v1-snapshot');
});
test('invalid edition, contract and provider indexes remain fail-closed',async()=>{
 const valid={schema:'god4.chapter-index',version:2,edition:'kjv',contract:1,providerRevision:'pinned',build:'a'.repeat(64),packages:{}};
 for(const patch of [{edition:'web'},{contract:2},{providerRevision:'other'},{build:'changed'}]) {
  const r=await packageLookup({cached:{...valid,...patch}})();assert.equal(r.packageStatus,'unavailable');assert.equal(r.alignment,null);
 }
 assert.equal(await packageLookup({network:valid})(),undefined,'A verified index can explicitly place the chapter outside the pilot');
});
test('explicit previous recovery never silently substitutes the current legacy generation',async()=>{
 const r=await packageLookup({previous:true})();assert.equal(r.packageStatus,'unavailable');assert.equal(r.alignment,null);
});
const enrichment=fs.readFileSync('tools/enrich-web-candidates.cjs','utf8');
const gate=vm.runInNewContext(enrichment.slice(enrichment.indexOf('function acceptableDefinition('),enrichment.indexOf('\nasync function run('))+'\nacceptableDefinition;',{quality:require('../tools/web-candidate-qualification.cjs').quality});
test('contextual qualification withholds the observed divine-generalization and Aramaic-calendar problems',()=>{
 const god={native:[['אֱלֹהִים','H430','HNcmpa','hebrew']],text:'The LORD your God'};
 assert.equal(gate({definition:'Generic term for a supernatural being, worshiped by individuals or entire nations.'},[0],god),false);
 assert.equal(gate({definition:'A year, adjusted by adding a thirteenth month.'},[0],{native:[['שְׁנַת','H8140','ANcfsc','aramaic']],text:'The first year of Belshazzar'}),false);
 assert.equal(gate({partOfSpeech:'noun',definition:'Clothing worn by the person described in this passage.'},[0],{native:[['בגד','H899','HNcmsa','hebrew']],text:'his clothes'}),true);
});
