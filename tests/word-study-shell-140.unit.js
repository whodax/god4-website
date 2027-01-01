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
  ['john', 21, 19163],
  ['1-chronicles', 29, 19991],
  ['2-samuel', 24, 20704],
  ['leviticus', 27, 21699]
]) test('Shell 140 exact Reader spans and exclusive Clementine ownership in ' + id, () => {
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
