'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {tokens} = require('./audit-word-study-corpus');
const {loadBibleLibrary} = require('./audit-word-study-coverage');
const {provider} = require('./import-web-alignment');
const {explain, hash} = require('./build-word-study-chapter-packages.cjs');
const {safeOutput} = require('./generate-web-candidates.cjs');
const {load,shell127Revision} = require('./accepted-web-snapshot.cjs');
const {quality} = require('./web-candidate-qualification.cjs');
const {functionWords} = require('./web-source-grammar.cjs');
const canon = require('../js/bible/canon');

function nativeIdentity(r) {
  return [r.language,r.surface,r.lemma??null,r.strongsNumber??null,r.morphology,r.source];
}

function primary(record,position) {
  return record?.status === 'authoritative' && record.tokenIndex === position &&
    (record.panelTokenIndex??position) === position &&
    !record.sameVerseAlternate && !record.adjacentReference && !record.hebrewAlternate;
}

async function extract(engine, native, context, input) {
  const result = await engine.resolveVerse(context,input,{legacy:true});
  const words = tokens(context.verseText);
  const supplied = [...context.verseText.matchAll(/\[[^\]]*\]/g)].map(m => [m.index,m.index+m[0].length]);
  const witness = result.records;
  const meanings = new Map();
  for (const word of words) {
    if (functionWords.has(word.term) || supplied.some(([a,b]) => a < word.end && b > word.start)) continue;
    const owners = [...new Set(engine.matchingGroups(result.alignment,word).flatMap(g => g.original))];
    if (owners.length !== 1 || !primary(witness[owners[0]],owners[0])) continue;
    const position = owners[0], record = witness[position];
    if (!record.strongsNumber || /^H(?:[^/]+\/)*Np(?:$|\/)/.test(record.morphology)) continue;
    const selected = await explain(engine,context,result,{...word,eligible:true});
    const definition = selected.definition;
    if (!definition || selected.channel === 'contextualGrammar' || selected.implicitType ||
        /proper|name/i.test(definition.partOfSpeech) ||
        quality(definition,[0],[[record.surface,record.strongsNumber,record.morphology,record.language]])) continue;
    const row = {sourceRendering:word.displayWord,definition,channel:selected.channel,
      evidenceId:hash({context,word,position,record,definition})};
    const items = meanings.get(position)||[];
    if (!items.some(x=>x.sourceRendering===row.sourceRendering && hash(x.definition)===hash(row.definition))) items.push(row);
    meanings.set(position,items);
  }
  return {witnessSha256:hash(witness),inputSha256:hash(input.records),positions:[...meanings].map(([position,senses])=>({
    position,identity:nativeIdentity(witness[position]),senses
  }))};
}

async function build(output,{books=canon.order('kjv')}={}) {
  const started=Date.now(),dest=safeOutput(output);
  fs.mkdirSync(dest,{recursive:true});
  const accessed=new Set(), onRead=f=>{if(fs.existsSync(f)&&!f.startsWith('data/word-study/alignment/web-reviewed/'))accessed.add(f);};
  const snapshot=load(shell127Revision,{onRead});
  const native=provider(onRead),kjv=loadBibleLibrary('kjv.js','kjvLibrary');
  const summary={schema:1,baseline:shell127Revision,books:{},files:{},verses:0,senses:0};
  for(const bookId of books) {
    const lines=[], book=kjv[bookId];
    let senses=0;
    assert.ok(book,bookId);
    for(let chapter=1;chapter<=book.chapters;chapter++)for(const [offset,verseText] of book[chapter].verses.entries()) {
      if (!verseText?.trim()) continue;
      const verse=offset+1,context={translationId:'kjv',bookId,chapter,verse,verseText,alignmentTextVerified:true};
      const row=await extract(snapshot.engine,native,context,await native.lookupVerse(context));
      lines.push(JSON.stringify({bookId,chapter,verse,...row}));
      senses += row.positions.reduce((n,p)=>n+p.senses.length,0);
    }
    const name=bookId+'.jsonl',body=lines.join('\n')+'\n';
    fs.writeFileSync(path.join(dest,name+'.tmp'),body);
    fs.renameSync(path.join(dest,name+'.tmp'),path.join(dest,name));
    summary.files[name]=hash(body);
    summary.books[bookId]={verses:lines.length,senses};
    summary.verses+=lines.length;summary.senses+=senses;
    console.log({bookId,verses:lines.length,senses});
  }
  accessed.add('js/bible/kjv.js');
  accessed.add('js/word-study/alignment.js');
  accessed.add('tools/build-passage-knowledge.cjs');
  summary.inputs=Object.fromEntries([...accessed].sort().map(f=>[f,hash(fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'))]));
  summary.durationMs=Date.now()-started;
  fs.writeFileSync(path.join(dest,'summary.json'),JSON.stringify(summary,null,2)+'\n');
  console.log({verses:summary.verses,senses:summary.senses,ms:summary.durationMs});
  return summary;
}

if(require.main===module)build(process.argv[2],process.argv[3]?{books:process.argv[3].split(',')}:{})
  .catch(e=>{console.error(e);process.exitCode=1;});
module.exports={build,extract,nativeIdentity,primary};
