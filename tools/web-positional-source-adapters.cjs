'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {tokens} = require('./audit-word-study-corpus');
const {loadBibleLibrary} = require('./audit-word-study-coverage');
const {graph, normalize} = require('./web-candidate-engine.cjs');
const {readSource, morphemePositions, positionedAsvScopes, asvTargets} = require('./audit-kjv-asv-ot-pilot');
const {readSource: readOet} = require('./word-study-kjv-ot-oet');
const {hash} = require('./build-word-study-chapter-packages.cjs');
const {forcedPositions,anchoredGroups} = require('./word-study-positional-growth');
const {form} = require('./word-study-berean');
const greekPins = require('./web-asv-greek-sha256.json');
const {pin:stepPin, load:loadStep, positionedStep} = require('./word-study-step');

const asvRevision = 'b6580247af63991b406f02f612f73deca85235ff';
const asvPins = require('./kjv-asv-source-sha256.json');
const oetPins = require('../docs/shell-105-kjv-oet-sources.json');

function asvGraph(source, reference, text, records, greek=false) {
  const rows = source.verses.get(reference);
  if (!rows || typeof text !== 'string') return null;
  const words = tokens(text);
  if (source.targetExtent.get(reference) !== words.length) return null;
  const examined = new Set();
  for (const row of rows) {
    if (row['x-head'] !== 'true' || !row['x-target-ids']) continue;
    const tagged = asvTargets(row);
    if (!tagged.length) return null;
    for (const [ordinal, term] of tagged) {
      if (!words[ordinal] || words[ordinal].term !== term || examined.has(ordinal)) return null;
      examined.add(ordinal);
    }
  }
  if (!examined.size) return null;
  const positions = greek ? rows.map((_,i)=>i) : morphemePositions(rows, records);
  if (!positions) return null;
  // An ASV supplied/italic span is never evidence even if other copies omit
  // the markup. positionedAsvScopes also rejects flagged or split ownership.
  const supplied = [...text.matchAll(/\[[^\]]*\]/g)].map(m => [m.index, m.index + m[0].length]);
  const groups = [];
  for (const [position, scope] of positionedAsvScopes(rows, positions)) {
    if (greek && (scope.length!==1 || rows[position]['x-target-head']!==
        rows[position]['x-target-ids'] || !/^SBLGNT\./.test(rows[position]['x-id']))) continue;
    const spans = scope.map(([i]) => [words[i].start, words[i].end]);
    if (!spans.some(([a,b]) => supplied.some(([l,r]) => l < b && r > a))) groups.push([spans,[position]]);
  }
  if (greek) {
    if (rows.some(r=>r['xml:lang']!=='grc'||!r['x-id'].startsWith('SBLGNT.'+source.code+'.'+reference.replace(':','.')+'.')) ||
        records.some((r,i)=>r.language!=='greek'||r.status!=='authoritative'||r.tokenIndex!==i||
          r.sameVerseAlternate||r.adjacentReference||r.hebrewAlternate)) return null;
    const shared=forcedPositions(rows,records,(a,b)=>a.strong===b.strongsNumber&&a['x-morph']===b.morphology&&
      a.lemma&&b.lemma&&form(a.lemma,'greek')===form(b.lemma,'greek')&&form(a.surface,'greek')===form(b.surface,'greek'));
    const mapped=anchoredGroups(groups,shared,rows.length,records.length);
    return mapped.length ? {id:'openbible-asv-greek',graph:graph(text,mapped),
      witnessMode:'ASV-ordinals-and-forced-SBL-RP-shared-token-neighborhood',
      sourceReference:source.code+'.'+reference} : null;
  }
  return groups.length ? {id:'openbible-asv', graph:graph(text,groups), witnessMode:'full-ordered-native-morphemes-and-validated-ASV-target-ordinals'} : null;
}

function oetGraph(verse) {
  if (!verse) return null;
  let text = '';
  const spans = [];
  for (const [i, item] of verse.printed.entries()) {
    if (i) text += ' ';
    const start = text.length;
    // Preserve word slots for ordering while excluding added and untagged words.
    text += /^[\p{L}]+(?:['’\-][\p{L}]+)*$/u.test(item.text) ? item.text : '[unavailable]';
    spans.push([start,text.length]);
    if (item.boundary) text += ';';
  }
  const groups = verse.groups.flatMap(group => {
    const linked = group.indices.filter(i => verse.terms[i] && normalize(text.slice(...spans[i])) === normalize(verse.terms[i]));
    return linked.length && linked.length === group.indices.length ? [[linked.map(i => spans[i]),group.positions]] : [];
  });
  return groups.length ? {id:'oet-literal', graph:graph(text,groups), witnessMode:'full-ordered-ESFM-positional-native-witness', sourceReference:verse.ref} : null;
}

function load(root, {asv=true, oet=true, step=true, asvGreekRoot=null} = {}) {
  const base = path.join(root,'shell99-asv-b6580247');
  const filenames = asv ? fs.readdirSync(base).filter(name => /^\d\d-[A-Z0-9]{3}\.usx$/.test(name)) : [];
  const files = new Map(filenames.map(name => [name.slice(3,6),name]));
  if (asv) assert.equal(files.size,39);
  const greekFiles = new Map(Object.keys(greekPins).map((code,i)=>[code,String(40+i)+'-'+code+'.usx']));
  const asvBible = asv || asvGreekRoot ? loadBibleLibrary('asv.js','asvLibrary') : null;
  const oetBible = oet ? readOet(path.join(root,'shell105-oet')) : null;
  const stepBible = step ? loadStep(path.join(root,'shell96-step','Translators Amalgamated OT+NT')) : null;
  let active,activeGreek;
  const counts = {asv:0,oet:0,step:0,...(asvGreekRoot&&{asvGreek:0})};
  function get(context, code, records) {
    if (!records.length) return [];
    const ref = context.chapter + ':' + context.verse;
    if (records[0].language==='greek') {
      if (!asvGreekRoot||!greekFiles.has(code)) return [];
      if (activeGreek?.code!==code) activeGreek=readSource(path.join(asvGreekRoot,greekFiles.get(code)),greekPins);
      const item=asvGraph(activeGreek,ref,asvBible[context.bookId]?.[context.chapter]?.verses[context.verse-1],records,true);
      if (item) counts.asvGreek++;
      return item?[item]:[];
    }
    if (records.some(r => !['hebrew','aramaic'].includes(r.language))) return [];
    const out = [];
    if (asvBible && files.has(code)) {
      if (active?.code !== code) active = readSource(path.join(base,files.get(code)));
      const item = asvGraph(active, ref, asvBible[context.bookId]?.[context.chapter]?.verses[context.verse-1], records);
      if (item) {out.push(item);counts.asv++;}
    }
    const item = oetGraph(oetBible?.forVerse(context,records));
    if (item) {out.push(item);counts.oet++;}
    const gloss = stepBible && positionedStep(stepBible.get(code)?.get(ref),records,()=>{},true,false);
    if (gloss?.groups.length) {
      // Native-order STEP gloss phrases can corroborate a lexical attachment,
      // but their synthetic order is never used to infer clause boundaries.
      out.push({id:'step-tahot',graph:graph(gloss.text,gloss.groups),glossOnly:true,witnessMode:'forced-native-positions-with-STEP-grammar-check'});
      counts.step++;
    }
    return out;
  }
  return {get,counts,pins:{
    ...(asv && {asv:{revision:asvRevision,files:asvPins,installedEnglishSha256:hash(fs.readFileSync('js/bible/asv.js','utf8').replace(/\r\n/g,'\n')),license:'CC BY 4.0 annotations and public-domain English'}}),
    ...(asvGreekRoot && {asvGreek:{revision:asvRevision,files:greekPins,license:'CC BY 4.0 annotations and public-domain English'}}),
    ...(oet && {oet:{revision:oetPins.revision,files:oetPins.files,license:oetPins.license}}),
    ...(step && {step:stepPin})
  }};
}

module.exports = {load,asvGraph,oetGraph};
