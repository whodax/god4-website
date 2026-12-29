'use strict';
const {test}=require('node:test'),assert=require('assert/strict'),fs=require('fs'),{runtime,tokens}=require('../tools/audit-word-study-corpus'),{provider}=require('../tools/import-web-alignment'),{loadBibleLibrary}=require('../tools/audit-word-study-coverage'),{hash,explain,profile}=require('../tools/build-word-study-chapter-packages.cjs');
const native=provider(),engine=runtime(),web=loadBibleLibrary('web.js','webLibrary');
async function philemon(verse){const c={translationId:'web',bookId:'philemon',chapter:1,verse,verseText:web.philemon[1].verses[verse-1],alignmentTextVerified:true},input=await native.lookupVerse(c);return {c,input,result:await engine.resolveVerse(c,input,{legacy:true})};}
for(let verse=1;verse<=25;verse++)test('WEB Philemon '+verse+' exact ownership, explanations and complete disposition',async()=>{
 const {c,input,result}=await philemon(verse);assert.equal(result.alignment.webReviewed,true);
 for(const word of tokens(c.verseText)){const x=await explain(engine,c,result,{...word,eligible:true});assert.notEqual(x.classification,'unresolved',word.displayWord);assert.ok(x.definition?.definition?.length>30);if(x.implicitType)assert.equal(x.original.length,0);else assert.ok(x.original.length);}
 assert.deepEqual(input.records,result.records.slice(0,input.records.length));
});
test('Philemon us, two slaves and two Lords retain exact independent positions',async()=>{
 const a=await philemon(6),us=tokens(a.c.verseText).find(w=>w.displayWord==='us');assert.deepEqual([...engine.matchingGroups(a.result.alignment,us)[0].original],[14]);
 for(const [verse,term,expected]of [[16,'slave',[2,5]],[20,'Lord',[6,12]]]){const f=await philemon(verse),words=tokens(f.c.verseText).filter(w=>w.displayWord===term);assert.deepEqual(words.map(w=>engine.matchingGroups(f.result.alignment,w)[0].original[0]),expected);}
});
test('Philemon joy is interpretive and never assigned an invented G5479',async()=>{const f=await philemon(7),w=tokens(f.c.verseText).find(w=>w.displayWord==='joy'),x=await explain(engine,f.c,f.result,{...w,eligible:true});assert.equal(x.classification,'interpretive');assert.equal(x.original.length,0);assert.ok(f.result.records.some(r=>r.strongsNumber==='G5485'));assert.ok(!f.result.records.some(r=>r.strongsNumber==='G5479'));});
test('Philemon sending clause preserves actual adjacent verse positions',async()=>{const f=await philemon(12),extra=f.result.records.slice(f.input.records.length);assert.deepEqual(extra.map(r=>[r.verse,r.sourceTokenIndex,r.adjacentReference]),[[11,10,'Philemon 1:11'],[11,11,'Philemon 1:11']]);assert.deepEqual([...engine.matchingGroups(f.result.alignment,tokens(f.c.verseText)[3])[0].original],[9]);assert.deepEqual([...engine.matchingGroups(f.result.alignment,tokens(f.c.verseText)[7])[0].original],[2]);});
for(const kind of ['edition','text','surface','lemma','morphology','source','missing'])test('WEB authoring rejects '+kind+' mismatch',async()=>{const f=await philemon(10),c={...f.c},r=structuredClone(f.input.records);if(kind==='edition')c.translationId='kjv';else if(kind==='text')c.verseText+='!';else if(kind==='missing')r.pop();else r[0][kind]+=' altered';assert.equal(await engine.lookupWebReview(c,r),null);});
// The v2 comparison predates Catholic packages. Exercise the overlay independently below.
for(const s of profile.selection)test('compact package restores exact legacy graph and meanings '+[s.edition,s.bookId,s.chapter].join(':'),async()=>{
 const index=JSON.parse(fs.readFileSync('data/word-study/chapter-packages/v2/'+s.edition+'/index.json')),key=[s.edition,s.bookId,s.chapter].join(':'),entry=index.packages[key],body=fs.readFileSync(entry.path.slice(1));assert.equal(hash(body),entry.sha256);const data=JSON.parse(body);
 const library=loadBibleLibrary(s.edition+'.js',s.edition+'Library');
 for(const [offset,text]of library[s.bookId][s.chapter].verses.entries()){if(!text?.trim())continue;const c={translationId:s.edition,bookId:s.bookId,chapter:s.chapter,verse:offset+1,verseText:text,alignmentTextVerified:true},input=await native.lookupVerse(c),legacy=await engine.resolveVerse(c,input,{legacy:true,catholic:false}),expanded=engine.decodeCompactPackage(data,input.records,c.verse),compact=await engine.verifyChapterPackage(expanded,c,input.records,index);assert.ok(compact,key+':'+c.verse);assert.equal(hash({records:legacy.records,alignment:legacy.alignment}),hash({records:compact.records,alignment:compact.alignment}));for(const w of tokens(text)){const x=await explain(engine,c,legacy,{...w,eligible:!expanded.verses[c.verse].supplied.some(z=>z.start<w.end&&z.end>w.start)});const actual=compact.packageExplanations[w.start+':'+w.end];if(x.definition||x.implicitType)assert.equal(hash(actual),hash(x));else assert.equal(actual,undefined);}}
});
for(const kind of ['edition','text','lemma','witness','build','text-reference'])test('compact package rejects '+kind+' mismatch',async()=>{const f=await philemon(10),index=JSON.parse(fs.readFileSync('data/word-study/chapter-packages/v2/web/index.json')),d=JSON.parse(fs.readFileSync(index.packages['web:philemon:1'].path.slice(1))),c={...f.c},records=structuredClone(f.input.records);if(kind==='text-reference'){d.payload={$text:999999};assert.equal(engine.decodeCompactPackage(d,records,10),null);return;}if(kind==='edition')c.translationId='kjv';if(kind==='text')c.verseText+='!';if(kind==='lemma')records[0].lemma+='X';if(kind==='witness')records.reverse();if(kind==='build')index.build='0'.repeat(64);const expanded=engine.decodeCompactPackage(d,records,10);assert.equal(await engine.verifyChapterPackage(expanded,c,records,index),null);});
const {verifyInputs}=require('../tools/build-web-philemon-reviewed.cjs'),pinnedGreek=JSON.parse(fs.readFileSync('data/word-study/original-language/philemon/1.json')),pinnedEnglish=fs.readFileSync('js/bible/web.js','utf8');
test('authoring accepts pinned inputs and rejects a changed English word of the same length',()=>{assert.doesNotThrow(()=>verifyInputs(pinnedEnglish,pinnedGreek));assert.throws(()=>verifyInputs(pinnedEnglish.replace('Paul, a prisoner','Saul, a prisoner'),pinnedGreek));});
test('authoring rejects a changed adjacent Greek word without changing its token count',()=>{const changed=structuredClone(pinnedGreek);changed.verses[10][10][0]+='x';assert.throws(()=>verifyInputs(pinnedEnglish,changed));});

test('Tobit 1 keeps the accepted Catholic overlay separate from v2 package parity',async()=>{
 const verses=loadBibleLibrary('dra.js','draLibrary').tobit[1].verses;
 for(const [offset,verseText] of verses.entries()){
  const c={translationId:'dra',bookId:'tobit',chapter:1,verse:offset+1,verseText,alignmentTextVerified:true};
  const input=await native.lookupVerse(c);
  const active=await engine.resolveVerse(c,input);
  const withOverlay=await engine.resolveVerse(c,input,{legacy:true});
  const graph=({records,alignment})=>hash({records,alignment});
  assert.equal(graph(active),graph(withOverlay));
  assert.ok(active.records.some(record=>record.source?.startsWith('Clementine Vulgate')));
  assert.ok(active.alignment.groups.length);
 }
});
