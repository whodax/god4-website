'use strict';
const fs = require('node:fs');
const cp = require('node:child_process');
const assert = require('node:assert/strict');
const {runtime} = require('./audit-word-study-corpus');
const {hash} = require('./build-word-study-chapter-packages.cjs');

const revision = '3a0b3a807d18797a046f634904f4d596e79383c1';
const shell127Revision = '188a8406ce22c1b45ffee56b1c861a55fbbe6045';
const shell128Revision = 'd1d028a24844e96825a8e8f457ee643e75049ee1';
const prefix = 'data/word-study/alignment/web-reviewed/';

function load(ref = revision, {onRead} = {}) {
  assert.match(ref, /^[a-f0-9]{40}$/);
  const files = cp.execFileSync('git', ['ls-tree', '-r', '--name-only', ref, '--', prefix], {encoding:'utf8'}).trim().split('\n');
  const raw = cp.execFileSync('git', ['cat-file', '--batch'], {
    input: files.map(file => ref + ':' + file + '\n').join(''),
    maxBuffer: 96 * 1024 * 1024
  });
  const bodies = new Map();
  let offset = 0;
  for (const file of files) {
    const end = raw.indexOf(10, offset);
    const size = Number(raw.subarray(offset, end).toString().split(' ').at(-1));
    assert.ok(Number.isSafeInteger(size) && size > 0, 'Missing snapshot object: ' + file);
    bodies.set(file, raw.subarray(end + 1, end + 1 + size));
    offset = end + size + 2;
  }
  assert.equal(offset, raw.length);
  const code = cp.execFileSync('git', ['show', ref + ':js/word-study/alignment.js'], {encoding:'utf8',maxBuffer:8e6});
  return {
    revision: ref, bodies,
    engine: runtime(code, null, null, {
      onRead,
      readAsset(file) {
        return file.startsWith(prefix) ? bodies.get(file) || null : undefined;
      }
    }),
    fingerprints: Object.fromEntries([...bodies].map(([file, body]) => [file, hash(body.toString().replace(/\r\n/g, '\n'))]))
  };
}

module.exports = {load, revision, shell127Revision, shell128Revision, prefix};
