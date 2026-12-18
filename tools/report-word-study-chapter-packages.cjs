'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const index = require('../data/word-study/chapter-packages/v1/index.json');
const out = 'docs/chapter-package-pilot/shell-123';
const manifest = {build: index.build, status: 'Engineering parity packets; independent human linguistic approval outstanding', files: {}};
const escape = x => String(x ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const hash = x => crypto.createHash('sha256').update(x).digest('hex');
function restore(v, sources) {
  if (Array.isArray(v)) return v.map(x => restore(x, sources));
  if (v && typeof v === 'object') {
    if (Object.keys(v).length === 1 && Number.isInteger(v.$source)) return sources[v.$source];
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, restore(x, sources)]));
  }
  return v;
}
function evidence(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return Object.entries(v).map(([k, x]) => k + ': ' + (typeof x === 'string' ? x : JSON.stringify(x))).join('; ');
}
function row(values) { return '| ' + values.map(escape).join(' | ') + ' |\n'; }
for (const [key, entry] of Object.entries(index.packages)) {
  const body = fs.readFileSync(entry.path.slice(1));
  if (hash(body) !== entry.sha256) throw Error('Package hash mismatch');
  const p = JSON.parse(body);
  let text = '# ' + key + ' — chapter-package engineering review\n\n';
  text += 'Exact materialization of accepted source-backed results; no new coverage or independent human approval. Package SHA-256: ' + entry.sha256 + '. Resolver contract: ' + p.contract + '.\n\n';
  text += 'Provider revision: ' + p.providerRevision + '. Source-manifest fingerprint: ' + p.sourceManifest + '. Full input hashes and component notices are retained in the [package index](../../../data/word-study/chapter-packages/v1/index.json).\n';
  for (const [v, r] of Object.entries(p.verses)) {
    const input = restore(r.inputWitness, p.sourceTable).map(t => ({bookId:t[0], chapter:t[1], verse:t[2], tokenIndex:t[3], surface:t[4], strongsNumber:t[5], morphology:t[6], language:t[7], status:t[8], source:t[9]}));
    const records = restore(r.recordPlan, p.sourceTable).map(x => Number.isInteger(x) ? input[x] : x.record);
    const a = restore(r.alignment, p.sourceTable), explanations = restore(r.explanations, p.sourceTable);
    text += '\n## ' + key + ':' + v + '\n\n' + r.text + '\n\nPrimary input fingerprint: ' + r.inputFingerprint + '.\n\n';
    text += '| Panel position | Native surface | Strong | Morphology / language | Actual source coordinate | Witness / source identity |\n|---:|---|---|---|---|---|\n';
    for (const [n, x] of records.entries()) text += row([x.panelTokenIndex ?? n, x.surface, x.strongsNumber, (x.morphology || '') + ' / ' + x.language, x.bookId + ' ' + x.chapter + ':' + x.verse + ' position ' + x.tokenIndex, evidence(x.source)]);
    text += '\n| Exact English span(s) | Original panel positions | Source evidence |\n|---|---|---|\n';
    for (const g of a?.groups || []) text += row([g.english.map(s => r.text.slice(s.start, s.end) + ' [' + s.start + ',' + s.end + ')').join(' … '), g.original.join(', '), evidence(g.source || a.source)]);
    text += '\n| English occurrence / offsets | Classification | Definition channel | Contextual explanation / grammar | Explanation evidence |\n|---|---|---|---|---|\n';
    let unresolved = 0, supplied = 0;
    for (const [start, end, eligible] of r.words) {
      const x = explanations[start + ':' + end], owned = a?.status === 'available' && a.groups.some(g => g.english.some(s => s.start <= start && s.end >= end));
      if (!eligible) supplied++; else if (!owned && !x?.implicitType) unresolved++;
      if (x) text += row([r.text.slice(start, end) + ' [' + start + ',' + end + ')', x.classification, x.channel, [x.definition?.partOfSpeech, x.definition?.definition].filter(Boolean).join(': '), evidence(x.definition?.source)]);
    }
    text += '\nUnresolved eligible occurrences retained: **' + unresolved + '**; supplied occurrences excluded from coverage: **' + supplied + '**. Missing source-backed explanations are not converted into fabricated gold. Generic dictionary behavior remains separate.\n';
  }
  text += '\n[Source/attribution index](../../../data/word-study/SOURCES.md) · [Independent review process](../../linguistic-review/README.md) · [Parity evidence](../../shell-123-package-parity.json)\n';
  const file = out + '/' + key.replaceAll(':', '-') + '.md';
  fs.mkdirSync(path.dirname(file), {recursive:true});
  fs.writeFileSync(file, text);
  manifest.files[file] = hash(text);
}
fs.writeFileSync('docs/shell-123-review-packets.json', JSON.stringify(manifest, null, 2) + '\n');
console.log({packets:Object.keys(manifest.files).length});
