'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

// A comma-delimited list has independent English entity boundaries in JPS.
// The KJV spellings and list order must agree. In the Hebrew witness each
// internal conjunction must begin the same entity, never split its name.
function englishItems(text) {
  const items = text.trim().replace(/[,;.]$/u, '').split(/\s*,\s*/u);
  return items.map(item => {
    const match = /^(?:(and)\s+)?([A-Z][\p{L}]*(?:-[\p{L}]+)*)$/iu.exec(item);
    if (!match || !/^[A-Z]/u.test(match[2])) return null;
    return { joined: Boolean(match[1]), name: match[2], nativeLength: match[2].split('-').length };
  });
}

function properNameList(passage, comparisonText, description) {
  if (!comparisonText || !passage.oet || passage.protected.length ||
      passage.reader.some(word => word.supplied || word.implicit)) return null;
  const english = englishItems(passage.verseText);
  const comparison = englishItems(comparisonText);
  if (english.length < 2 || english.length !== comparison.length ||
      english.some((item, index) => !item || !comparison[index] ||
        item.name.toLowerCase() !== comparison[index].name.toLowerCase() ||
        item.joined !== comparison[index].joined) ||
      new Set(english.map(item => item.name.toLowerCase())).size !== english.length) return null;

  const plan = [];
  let index = 0;
  let position = 0;
  const usedSurfaces = new Set();
  for (const { joined, name, nativeLength } of english) {
    const tokens = passage.native.slice(position, position + nativeLength);
    if (tokens.length !== nativeLength || tokens.some((token, offset) =>
      token.tokenIndex !== position + offset || token.language !== 'hebrew' ||
      !/^H(?:C\/)?(?:Td\/)?Np$/u.test(token.morphology) ||
      token.morphology.startsWith('HC/') !== (offset === 0 && joined))) return null;

    const surface = tokens.map(token => token.surface.normalize('NFC')
      .replace(/[\u0591-\u05c7]/gu, '').split('/').at(-1)).join(' ');
    if (usedSurfaces.has(surface)) return null;
    usedSurfaces.add(surface);

    if (joined) {
      const conjunction = passage.oet.groups.filter(group =>
        group.positions.length === 1 && group.positions[0] === position &&
        group.indices.some(offset => passage.oet.terms[offset] === 'and'));
      const word = passage.reader[index];
      if (conjunction.length !== 1 || word?.term !== 'and' ||
          word.owners.some(owner => owner !== position) || word.owners.length > 1) return null;
      plan.push([String(index++), String(position), 'conjunction', 'Adds ' + name + ' to the list.']);
    }
    const owners = tokens.map(token => token.tokenIndex);
    const word = passage.reader[index];
    if (word?.displayWord !== name || word.owners.length &&
        (word.owners.length !== owners.length || word.owners.some((owner, offset) => owner !== owners[offset]))) return null;
    plan.push([String(index++), nativeLength === 1 ? String(position) : position + '-' + owners.at(-1),
      'proper noun', name + ', ' + description + '.']);
    position += nativeLength;
  }
  if (position !== passage.native.length || index !== passage.reader.length) return null;
  return plan;
}

if (require.main === module) {
  const [packetPath, comparisonPath, rangesPath] = process.argv.slice(2);
  assert.ok(packetPath && comparisonPath && rangesPath,
    'Pass a review packet, a chapter/verse JPS 1917 JSON text and a JSON array of adjudicated geographic ranges.');
  const read = filename => JSON.parse(fs.readFileSync(filename, 'utf8'));
  const packet = read(packetPath);
  const comparison = read(comparisonPath);
  const planned = {};
  for (const [chapter, first, last, description] of read(rangesPath)) {
    assert.ok(description.length >= 20 && packet.chapters[chapter]);
    for (let verse = first; verse <= last; verse++) {
      const passage = packet.chapters[chapter][verse];
      assert.ok(passage, chapter + ':' + verse);
      const plan = properNameList(passage, comparison[chapter]?.[verse], description);
      const ref = chapter + ':' + verse;
      assert.ok(!Object.hasOwn(planned, ref), 'Duplicate list scope at ' + ref);
      if (plan) planned[ref] = plan;
    }
  }
  console.log(JSON.stringify(planned, null, 2));
}

module.exports = { properNameList };
