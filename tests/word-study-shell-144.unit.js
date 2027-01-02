'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {mapWitnessRows} = require('../tools/compile-dra-vulgate-stage.cjs');
const overrides = require('../tools/dra-vulgate-reference-overrides.json');

function fixture() {
  const rows = ['alpha beta gamma', 'delta epsilon', 'zeta eta'].map((text,i) => ({
    bookId:'boundary-test',chapter:1,verse:i+1,matchingReaderAddress:true,
    sourceRef:['TEST','1',String(i+1)],text,
    tokens:[...text.matchAll(/\S+/g)].map(({0:surface,index:start},i) =>
      ({surface,start,end:start+surface.length,i}))
  }));
  const parts = [['1:1',0,2],['1:1',2,3],['1:2',0,2],['1:3',0,2]];
  const keys = parts.map((_,i) => 'boundary-test:1:'+(i+1));
  return {rows,parts,keys};
}

test('Shell 144 preserves every source position when one split shifts later verses', t => {
  const {rows,parts,keys} = fixture();
  t.after(() => keys.forEach(key => delete overrides[key]));
  keys.forEach((key,i) => {
    overrides[key] = {parts:[parts[i]],evidence:'Synthetic boundary test'};
  });
  overrides[keys[3]].shiftedAfterSplit = 1;
  const result = mapWitnessRows(rows);
  assert.deepEqual(result.map(r => r.text), ['alpha beta','gamma','delta epsilon','zeta eta']);
  assert.deepEqual(result.map(r => r.verse), [1,2,3,4]);
  assert.deepEqual(result.map(r => r.sourceRef[2]), ['1','1','2','3']);
  assert.deepEqual(result[1].witnessParts, [[['TEST','1','1'],2,1]]);
  assert.deepEqual(result[1].tokens.map(t => [t.start,t.end]), [[0,5]]);
  for (const broken of [['1:2',1,2],['1:2',0,1],['1:1',0,2]]) {
    overrides[keys[2]].parts = [broken];
    assert.throws(() => mapWitnessRows(rows), assert.AssertionError);
  }
  overrides[keys[2]].parts = [parts[2]];
  assert.throws(() => mapWitnessRows([...rows,{...rows[2],verse:4}]), assert.AssertionError);
});

const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {chapters} = require('../data/word-study/chapter-packages/catholic/index.json');
const {loadBibleLibrary} = require('../tools/audit-word-study-coverage');
const {tokens} = require('../tools/audit-word-study-corpus');
const dra = loadBibleLibrary('dra.js', 'draLibrary');

for (const [id, count, expected] of [
  ['isaiah', 66, 37525],
  ['ezekiel', 48, 39806]
]) test('Shell 144 exact Reader spans and exclusive Clementine ownership in ' + id, () => {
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


test('Shell 144 Isaiah preserves split, shifted and joined Clementine verses', () => {
  const verse = verseFor('isaiah');
  assert.deepEqual(verse(3,18).witnessParts.at(-1), [['ISA','3','19'],0,2]);
  check(verse(3,18), 'moons', ['et','lunulas']);
  assert.deepEqual(verse(45,24).witnessParts, [[['ISA','45','23'],12,9]]);
  check(verse(45,24), 'tongue', ['et','jurabit','omnis','lingua']);
  assert.deepEqual(verse(45,26).reference, ['ISA','45','25']);
  check(verse(45,26), 'justified', ['justificabitur']);
  assert.deepEqual(verse(46,11).witnessParts.at(-1), [['ISA','46','12'],0,9]);
  check(verse(46,11), 'hardhearted', ['duro','corde']);
});

test('Shell 144 Ezekiel separates repetitions, transferred words and unsupported readings', () => {
  const verse = verseFor('ezekiel');
  assert.deepEqual(verse(4,14).witnessParts[0], [['EZK','4','13'],16,2]);
  check(verse(4,14), 'said', ['Et','dixi']);
  assert.deepEqual(verse(4,14).decisions.slice(1,4).map(d => d[1]), [[2],[3],[4]]);
  assert.deepEqual(verse(18,1).witnessParts.at(-1), [['EZK','18','2'],0,2]);
  check(verse(18,1), 'What', ['Quid','est']);
  check(verse(18,1), 'meaning', []);
  check(verse(27,8), 'Arabians', []);
  check(verse(36,26), 'spirit', ['spiritum','novum']);
  check(verse(36,26), 'stony', ['cor','lapideum']);
  check(verse(37,9), 'winds', ['A','quatuor','ventis']);
  check(verse(42,13), 'things', ['Sancta','sanctorum']);
  check(verse(46,14), 'hour', []);
  check(verse(47,5), 'loins', ['usque','ad','renes']);
  check(verse(48,35), 'there', ['Dominus','ibidem']);
});
