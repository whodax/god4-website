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
  ['numbers', 36, 29706],
  ['exodus', 40, 30521],
  ['genesis', 50, 36274]
]) test('Shell 143 exact Reader spans and exclusive Clementine ownership in ' + id, () => {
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

const verseFor = id => (c,v) => JSON.parse(readFileSync('.'+chapters[id+':'+c].path)).verses[v];
function check(row, word, expected) {
    const matches = row.decisions.filter(([spans]) => spans.some(s => row.text.slice(...s) === word));
    assert.equal(matches.length, 1);
    assert.deepEqual(matches[0][1].map(i => row.latin.slice(...row.words[i])), expected);
    for (const i of matches[0][1]) {
      assert.deepEqual(row.decisions.filter(([,indices]) => indices.includes(i)), matches);
    }
}

test('Shell 143 Numbers keeps adjacent Latin tokens exclusive in both directions', () => {
  const verse = verseFor('numbers');
  assert.deepEqual(verse(4,5).witnessParts[0], [['NUM','4','4'],5,5]);
  check(verse(4,5), 'tabernacle', ['tabernaculum','fœderis']);
  assert.deepEqual(verse(35,26).witnessParts.at(-1), [['NUM','35','27'],0,2]);
  assert.deepEqual(verse(35,27).witnessParts, [[['NUM','35','27'],2,14]]);
  check(verse(35,26), 'found', ['fuerit','inventus']);
  check(verse(35,27), 'struck', ['et','percussus','ab','eo','qui','ultor','est','sanguinis']);
  check(verse(24,14), 'do', []);
  check(verse(24,14), 'latter', ['extremo','tempore']);
  check(verse(29,23), 'tell', []);
  check(verse(31,22), 'lend', []);
});

test('Shell 143 Exodus preserves distinct names, repeated phrases and reordered subjects', () => {
  const verse = verseFor('exodus');
  check(verse(3,14), 'I', ['Ego','sum','qui','sum']);
  check(verse(3,14), 'HE', ['Qui','est']);
  check(verse(14,19), 'behind', ['abiit','post','eos']);
  assert.deepEqual(verse(14,20).witnessParts[0], [['EXO','14','19'],19,2]);
  check(verse(14,20), 'behind', ['post','tergum']);
  check(verse(14,20), 'Stood', ['stetit']);
  check(verse(18,10), 'Pharao', ['de','manu','Pharaonis']);
  check(verse(18,10), 'Egyptians', ['de','manu','Ægyptiorum','et']);
  check(verse(29,34), 'flash', []);
  check(verse(33,1), 'God', []);
  check(verse(37,17), 'bowls', []);
});

test('Shell 143 Genesis uses only the attested portion of the Latin verse', () => {
  const verse = verseFor('genesis');
  check(verse(3,15), 'she', ['ipsa']);
  assert.deepEqual(verse(5,32).witnessParts, [[['GEN','5','31'],13,11]]);
  check(verse(5,32), 'Noe', ['Noë','vero']);
  check(verse(5,32), 'Sem', ['Sem']);
  check(verse(41,42), 'silk', []);
  check(verse(49,11), 'ass', ['et','asinam','suam']);
});
