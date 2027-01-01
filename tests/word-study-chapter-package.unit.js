'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),{runtime}=require('../tools/audit-word-study-corpus'),{provider}=require('../tools/import-web-alignment'),{hash,profile}=require('../tools/build-word-study-chapter-packages.cjs');
const index=JSON.parse(fs.readFileSync('data/word-study/chapter-packages/v1/index.json')),api=runtime(),native=provider();
test('all generated package paths share the service-worker routing contract; foreign schemas do not',()=>{
 const vm=require('vm'),s=fs.readFileSync(require('path').join(__dirname,'../sw.js'),'utf8'),literal=s.match(/const CHAPTER_PACKAGE_RESOURCE = (.+);/)[1],route=vm.runInNewContext(literal);
 assert.ok(route.test('/data/word-study/chapter-packages/v1/index.json'));
 for(const e of Object.values(index.packages))assert.ok(route.test(e.path),e.path);
 for(const p of ['/data/word-study/chapter-packages/v2/index.json','/data/word-study/chapter-packages/v1/asv/john/1-0123456789abcdef.json','/data/word-study/chapter-packages/v1/web/../1.json'])assert.equal(route.test(p),false);
 assert.ok(s.includes('[KJV_CATALOG_ROUTE,KJV_REVIEW_INDEX,CHAPTER_PACKAGE_INDEX]'));
});
async function fixture(id='kjv',book='jeremiah',chapter=10,verse=11){
 const entry=index.packages[[id,book,chapter].join(':')],body=fs.readFileSync(entry.path.slice(1));assert.equal(hash(body),entry.sha256);
 const data=JSON.parse(body),context={translationId:id,bookId:book,chapter,verse,verseText:data.verses[verse].text,alignmentTextVerified:true},input=await native.lookupVerse(context);
 return {data,context,records:JSON.parse(JSON.stringify(input.records)),index:structuredClone(index)};
}
for(const s of profile.selection)test('valid package identity '+[s.edition,s.bookId,s.chapter].join(':'),async()=>{const f=await fixture(s.edition,s.bookId,s.chapter,1);assert.ok(await api.verifyChapterPackage(f.data,f.context,f.records,f.index));});
const negatives=[
 ['edition mismatch',f=>{f.context.translationId='asv';}],
 ['changed English punctuation',f=>{f.context.verseText+='!';}],
 ['changed English word',f=>{f.context.verseText=f.context.verseText.replace(/[A-Za-z]/,'X');}],
 ['different source surface',f=>{f.records[0].surface+='x';}],
 ['different lemma with unchanged surface',f=>{f.records[0].lemma='mismatched lemma';}],
 ['different lexical definition',f=>{f.records[0].definition='mismatched lexical sense';}],
 ['different Strong identity',f=>{f.records[0].strongsNumber='H1';}],
 ['different morphology',f=>{f.records[0].morphology='mismatch';}],
 ['different source language',f=>{f.records[0].language='greek';}],
 ['changed source boundary',f=>{f.records[0].verse++;}],
 ['repeated native order changed',f=>{[f.records[0],f.records[1]]=[f.records[1],f.records[0]];}],
 ['unavailable witness',f=>{f.records=[];}],
 ['non-authoritative witness',f=>{f.records[0].status='demo';}],
 ['changed canon order',f=>{f.data.canon.reverse();}],
 ['foreign package schema',f=>{f.data.schema='foreign';}],
 ['stale package schema version',f=>{f.data.version=2;}],
 ['stale resolver contract',f=>{f.data.contract=2;}],
 ['stale index/package build pair',f=>{f.index.build='other';}],
 ['changed original-language provider',f=>{f.data.providerRevision='0'.repeat(64);}],
 ['missing provenance table',f=>{delete f.data.sourceTable;}],
 ['invalid original position',f=>{f.data.verses[11].alignment.groups[0].original=[99999];}],
 ['supplied-word eligibility changed',f=>{const row=f.data.verses[11],w=row.words.find(w=>!w[2]);assert.ok(w);w[2]=true;}],
 ['English ownership splits a Reader token',f=>{const g=f.data.verses[11].alignment.groups.find(g=>g.english.some(s=>s.end-s.start>2));g.english[0].start++;}]
];
for(const[name,mutate]of negatives)test('reject '+name,async()=>{const f=await fixture();mutate(f);assert.equal(await api.verifyChapterPackage(f.data,f.context,f.records,f.index),null);});
test('preserves both Aramaic heavens occurrences and reverse ownership separately',async()=>{const f=await fixture(),r=await api.verifyChapterPackage(f.data,f.context,f.records,f.index),words=f.data.verses[11].words.filter(w=>f.context.verseText.slice(w[0],w[1]).toLowerCase()==='heavens');assert.equal(words.length,2);const positions=words.map(w=>api.matchingGroups(r.alignment,{start:w[0],end:w[1]}).flatMap(g=>g.original));assert.deepEqual(JSON.parse(JSON.stringify(positions)),[[5],[13]]);for(let i=0;i<2;i++)assert.ok(api.matchingGroups(r.alignment,{tokenIndex:positions[i][0]}).some(g=>g.english.some(s=>s.start<=words[i][0]&&s.end>=words[i][1])));});
test('preserves an accepted whole phrase including trailing possessive punctuation',async()=>{const f=await fixture('kjv','acts',8,18),r=await api.verifyChapterPackage(f.data,f.context,f.records,f.index);assert.ok(r);assert.ok(r.alignment.groups.some(g=>g.english.some(s=>s.start===42&&s.end===58)));});
test('DRA boundary remains source Numbers 12:16 rather than borrowed KJV English coordinates',async()=>{const f=await fixture('dra','numbers',13,1),r=await api.verifyChapterPackage(f.data,f.context,f.records,f.index);assert.ok(r);assert.equal(r.records[0].chapter,12);assert.equal(r.records[0].verse,16);});
test('DRA additional canon keeps unavailable witnesses and no gold',async()=>{const f=await fixture('dra','tobit',1,1),r=await api.verifyChapterPackage(f.data,f.context,f.records,f.index);assert.ok(r);assert.equal(r.records.length,0);assert.notEqual(r.alignment?.status,'available');});
