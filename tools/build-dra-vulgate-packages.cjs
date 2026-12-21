'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {hash}=require('./build-word-study-chapter-packages.cjs');
const {runtime}=require('./audit-word-study-corpus');
const pins=require('./dra-vulgate-batch-pins.json');
const base='data/word-study/chapter-packages/catholic';
function build(root,{publish=false}={}){
 const work=path.resolve(root),scratch=path.resolve('.shell-111');
 assert.ok(work.startsWith(scratch+path.sep));
 const accepted=JSON.parse(fs.readFileSync(path.join(work,'stage-compilation.json')));
 assert.equal(accepted.edition,'dra');assert.equal(accepted.sourceSha256,pins.sourceSha256);
 const index={schema:'god4.catholic-index',version:1,edition:'dra',witness:pins.sourceSha256,
  notice:'/'+base+'/NOTICE.md',build:hash(accepted.books),chapters:{}};
 const engine=runtime(),files=new Map(),summary={chapters:0,verses:0,eligible:0,literal:0,implicit:0,interpretive:0,books:[],published:publish};
 for(const [bookId,entry] of Object.entries(accepted.books)){
  assert.match(bookId,/^[a-z0-9-]+$/);
  const body=fs.readFileSync(path.join(work,bookId+'-latin-stage.json'));
  assert.equal(hash(body),entry.sha256);
  const stage=JSON.parse(body);
  assert.equal(stage.bookId,bookId);assert.equal(stage.witness,pins.witness);
  if(accepted.completedScratchBooks.includes(bookId))summary.books.push(bookId);
  for(const [n,rows] of Object.entries(stage.chapters)){
   const chapter=Number(n);
   assert.equal(String(chapter),n);assert.ok(chapter>0);
   const data={schema:'god4.catholic-chapter',version:1,edition:'dra',witness:pins.sourceSha256,bookId,chapter,verses:{}};
   for(const [v,staged] of Object.entries(rows)){
    const verse=Number(v),expected=pins.books[bookId]?.[n+':'+v];
    assert.equal(String(verse),v);assert.ok(verse>0);
    assert.equal(hash(staged.text),expected.english);assert.equal(hash(staged.latinText),expected.latin);
    assert.deepEqual(staged.witnessParts,expected.witnessParts);
    const row=data.verses[verse]={text:staged.text,latin:staged.latinText,reference:staged.sourceRef,
     words:staged.tokens.map(token=>[token.start,token.end]),
     decisions:staged.annotations.map(a=>[a.english,a.positions,a.disposition,a.definition]),
     ...(staged.witnessParts?{witnessParts:staged.witnessParts}:{})};
    const promoted=engine.extendCatholicVerse(data,{translationId:'dra',bookId,chapter,verse,verseText:row.text},{records:[],alignment:null});
    assert.ok(promoted,bookId+':'+n+':'+v);
    for(const [spans,positions,kind,definition] of row.decisions)for(const span of spans){
     const result=promoted.catholicExplanations[span.join(':')];
     assert.equal(result.classification,kind);assert.equal(result.definition.definition,definition);
     assert.equal(hash(result.original),hash(positions));
     summary[kind]++;summary.eligible++;
    }
    summary.verses++;
   }
   const json=JSON.stringify(data)+'\n',sha256=hash(json);
   const file=base+'/'+bookId+'/'+chapter+'-'+sha256.slice(0,16)+'.json';
   index.chapters[bookId+':'+chapter]={path:'/'+file,sha256,bytes:Buffer.byteLength(json)};
   files.set(file,json);summary.chapters++;
  }
 }
 assert.ok(files.size);
 const target=publish?'.':work, indexFile=path.join(target,base,'index.json'),prior=fs.existsSync(indexFile)?JSON.parse(fs.readFileSync(indexFile)):null;
 for(const [file,body] of files){const destination=path.join(target,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,body);}
 fs.writeFileSync(indexFile,JSON.stringify(index)+'\n');
 for(const entry of Object.values(prior?.chapters??{})){
  assert.match(entry.path,/^\/data\/word-study\/chapter-packages\/catholic\/[a-z0-9-]+\/[1-9]\d*-[a-f0-9]{16}\.json$/);
  const old=entry.path.slice(1);
  if(!files.has(old))fs.unlinkSync(path.join(target,old));
 }
 fs.writeFileSync(path.join(work,'runtime-catholic-compilation.json'),JSON.stringify(summary,null,2)+'\n');
 console.log(summary);
}
if(require.main===module)build(process.argv[2],{publish:process.argv.includes('--publish')});
module.exports={build};
