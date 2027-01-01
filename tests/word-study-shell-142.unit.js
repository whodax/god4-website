'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {chapters} = require('../data/word-study/chapter-packages/catholic/index.json');
const {loadBibleLibrary} = require('../tools/audit-word-study-coverage');
const {tokens} = require('../tools/audit-word-study-corpus');
const dra = loadBibleLibrary('dra.js', 'draLibrary');

for (const [id, count, expected] of [
  ['luke', 24, 25530],
  ['1-samuel', 31, 25385],
  ['2-chronicles', 36, 25912],
  ['deuteronomy', 34, 26985]
]) test('Shell 142 exact Reader spans and exclusive Clementine ownership in ' + id, () => {
  const seen = new Set();
  let positions = 0;
  for (let chapter = 1; chapter <= count; chapter++) {
    const entry = chapters[id + ':' + chapter];
    const bytes = readFileSync('.' + entry.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256);
    const {verses} = JSON.parse(bytes);
    const reader = dra[id][chapter].verses;
    assert.equal(Object.keys(verses).length, reader.length);
    for (const [offset, text] of reader.entries()) {
      const row = verses[offset + 1];
      assert.equal(row.text, text);
      const english = [], latin = new Set();
      for (const [spans, indices, kind, explanation] of row.decisions) {
        assert.ok(explanation.trim());
        assert.equal(kind === 'literal', indices.length > 0);
        english.push(...spans);
        for (const i of indices) {
          assert.ok(row.words[i] && !latin.has(i));
          latin.add(i);
        }
      }
      assert.deepEqual(english.sort((a,b) => a[0]-b[0]), tokens(text).map(t => [t.start,t.end]));
      positions += english.length;
      let length = 0;
      for (const [ref, first, size] of row.witnessParts || [[row.reference,0,row.words.length]]) {
        for (let i = 0; i < size; i++) {
          const key = ref.join(':') + ':' + (first + i);
          assert.ok(!seen.has(key), key);
          seen.add(key);
        }
        length += size;
      }
      assert.equal(length, row.words.length);
    }
  }
  assert.equal(positions, expected);
});

test('Shell 142 Luke preserves verse boundaries, grammatical number and absent evidence', () => {
  function verse(c,v) {
    return JSON.parse(readFileSync('.'+chapters['luke:'+c].path)).verses[v];
  }
  function match(c,v,word) {
    const row=verse(c,v);
    const groups=row.decisions.filter(([spans])=>spans.some(span=>row.text.slice(...span)===word));
    assert.equal(groups.length,1);
    return groups[0][1].map(i=>row.latin.slice(...row.words[i]));
  }
  assert.deepEqual(verse(16,27).witnessParts.at(-1),[['LUK','16','28'],0,4]);
  assert.equal(verse(16,28).witnessParts[0][1],4);
  assert.deepEqual(match(16,27,'five'),['habeo','enim','quinque','fratres']);
  assert.deepEqual(match(17,36,'Where'),['Ubi']);
  assert.deepEqual(match(17,35,'keft'),[]);
  assert.deepEqual(match(22,32,'thee'),['pro','te']);
  assert.deepEqual(match(6,16,'brother'),[]);
});

test('Shell 142 1 Samuel separates the repeated pursuit question and excludes unsupported readings', () => {
  function verse(c,v) {
    return JSON.parse(readFileSync('.'+chapters['1-samuel:'+c].path)).verses[v];
  }
  function match(c,v,word) {
    const row=verse(c,v);
    const groups=row.decisions.filter(([spans])=>spans.some(span=>row.text.slice(...span)===word));
    assert.equal(groups.length,1);
    return groups[0][1].map(i=>row.latin.slice(...row.words[i]));
  }
  assert.deepEqual(verse(24,14).witnessParts.at(-1),[['1SA','24','15'],0,4]);
  assert.equal(verse(24,15).witnessParts[0][1],4);
  assert.deepEqual(match(24,14,'whom'),['Quem','persequeris']);
  assert.deepEqual(match(24,14,'king'),['rex','Israël']);
  assert.deepEqual(match(24,15,'whom'),['quem','persequeris']);
  assert.deepEqual(match(3,14,'Hell'),[]);
  assert.deepEqual(match(15,29,'riot'),[]);
  assert.deepEqual(match(17,35,'throat'),[]);
  assert.deepEqual(match(22,8,'soil'),[]);
});

test('Shell 142 Chronicles respects the cast oxen boundary and unsupported readings', () => {
  function verse(c,v) {
    return JSON.parse(readFileSync('.'+chapters['2-chronicles:'+c].path)).verses[v];
  }
  function match(c,v,word) {
    const row=verse(c,v);
    const groups=row.decisions.filter(([spans])=>spans.some(span=>row.text.slice(...span)===word));
    assert.equal(groups.length,1);
    return groups[0][1].map(i=>row.latin.slice(...row.words[i]));
  }
  assert.deepEqual(verse(4,4).witnessParts[0],[['2CH','4','3'],18,4]);
  assert.equal(verse(4,3).witnessParts[0][2],18);
  assert.deepEqual(match(4,4,'cast'),['Boves','autem','erant','fusiles']);
  for (const [c,v,term] of [[3,17,'Boot'],[4,6,'mere'],[7,1,'tilled'],[15,14,'comets'],[32,22,'treasures']]) {
    assert.deepEqual(match(c,v,term),[]);
  }
  assert.ok(!match(32,32,'book').includes('Isaiæ'));
});

test('Shell 142 Deuteronomy separates reordered clauses and uncertain readings', () => {
  function verse(c,v) {
    return JSON.parse(readFileSync('.'+chapters['deuteronomy:'+c].path)).verses[v];
  }
  function match(c,v,word) {
    const row=verse(c,v);
    const groups=row.decisions.filter(([spans])=>spans.some(span=>row.text.slice(...span)===word));
    assert.equal(groups.length,1);
    return groups[0][1].map(i=>row.latin.slice(...row.words[i]));
  }
  assert.deepEqual(match(32,52,'give'),['quam','ego','dabo','filiis','Israël']);
  assert.deepEqual(match(32,52,'enter'),['et','non','ingredieris','in','eam']);
  for (const [c,v,word] of [[2,36,'Amen'],[10,1,'mood'],[14,16,'stork'],[26,10,'ford'],[32,5,'nose']]) {
    assert.deepEqual(match(c,v,word),[]);
  }
});
