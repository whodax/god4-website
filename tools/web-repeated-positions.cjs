'use strict';

const {tokens} = require('./audit-word-study-corpus');
const {normalize, scope, equal} = require('./web-candidate-engine.cjs');
const {functionWords} = require('./web-source-grammar.cjs');
const {reliablePair} = require('./web-passage-proposals.cjs');
const {forcedPositions} = require('./word-study-positional-growth');

const protectedCase = /^(?:god|gods|lord|lords|spirit|spirits)$/;
const hardBoundary = /[.!?;:“”"\[\]]/;
const scopeTerm = /^(?:if|unless|except|not|no|never|neither|nor|without|lest|but|only|cannot|nothing|nobody|nowhere)$|n't$/;
const contiguous = (start, end) => Array.from({length:end-start+1}, (_,i)=>start+i);

function termCounts(terms) {
  const counts = new Map();
  for (const term of terms) counts.set(term, (counts.get(term) || 0) + 1);
  return counts;
}

// An occurrence is usable only when every optimal ordered match assigns
// it to the same source index. A skipped index is an ambiguous occurrence.
function forcedExact(left,right,matches) {
  return forcedPositions(left,right,matches,{minimumShared:0.8});
}

function withinClause(graph, a, b) {
  return !hardBoundary.test(graph.text.slice(graph.words[a].end,graph.words[b].start));
}

function suppliedWords(graph) {
  const spans = [...graph.text.matchAll(/\[[^\]]*\]/g)].map(m=>[m.index,m.index+m[0].length]);
  return new Set(graph.words.flatMap((word,i)=>spans.some(([a,b])=>a<word.end&&b>word.start)?[i]:[]));
}

function positionedWordIndexes(graph, records) {
  const supplied = suppliedWords(graph);
  const owners = termCounts(graph.edges.flat());
  return graph.edges.map((positions,i)=>{
    const position = positions[0], record = records[position];
    return positions.length===1 && owners.get(position)===1 && !supplied.has(i) &&
      record?.status==='authoritative' && record.tokenIndex===position && record.strongsNumber &&
      !record.sameVerseAlternate && !record.adjacentReference && !record.hebrewAlternate ? position : null;
  });
}

function spansForPair(target, a, b, records, targetCounts) {
  const anchors = [];
  for (const [i,term] of target.terms.entries()) {
    if (targetCounts.get(term)!==1 || functionWords.has(term) || scopeTerm.test(term)) continue;
    if (a.counts.get(term)!==1 || b.counts.get(term)!==1) continue;
    const x=a.graph.terms.indexOf(term), y=b.graph.terms.indexOf(term);
    const position=a.positions[x];
    if (position!==null && position===b.positions[y] &&
      (!protectedCase.test(term) || (target.words[i].displayWord===a.graph.words[x].displayWord &&
        target.words[i].displayWord===b.graph.words[y].displayWord))) anchors.push({i,x,y,position});
  }
  const results = [];
  for (let k=1;k<anchors.length;k++) {
    const left=anchors[k-1], right=anchors[k];
    if (left.position===right.position || records[left.position].strongsNumber===records[right.position].strongsNumber) continue;
    if (target.supplied.has(left.i)||target.supplied.has(right.i)) continue;
    const width=right.i-left.i-1, aWidth=right.x-left.x-1, bWidth=right.y-left.y-1;
    if ([width,aWidth,bWidth].some(n=>n<1||n>14)) continue;
    if (!withinClause(target,left.i,right.i)||!withinClause(a.graph,left.x,right.x)||!withinClause(b.graph,left.y,right.y)) continue;
    if (anchors.some((anchor,j)=>j!==k-1&&j!==k&&
      ((anchor.x>left.x&&anchor.x<right.x)||(anchor.y>left.y&&anchor.y<right.y)))) continue;
    const interval = contiguous(left.i+1,right.i-1);
    if (!interval.some(i=>targetCounts.get(target.terms[i])>1)) continue;
    const targetScope = scope(target,left.i,right.i);
    if (!equal(targetScope,scope(a.graph,left.x,right.x))||!equal(targetScope,scope(b.graph,left.y,right.y))) continue;
    // Scope markers must scissor the very same positions; matching clause
    // bags alone would accept, for example, a transposed "not".
    if ([target.terms.slice(left.i+1,right.i),a.graph.terms.slice(left.x+1,right.x),b.graph.terms.slice(left.y+1,right.y)]
      .some(terms=>terms.some(term=>scopeTerm.test(term)))) continue;
    const pair = (source,from,to)=>forcedExact(interval,contiguous(from+1,to-1),(i,j)=>{
      const term=target.terms[i];
      return term===source.graph.terms[j] &&
        (!protectedCase.test(term)||target.words[i].displayWord===source.graph.words[j].displayWord);
    });
    const inA=pair(a,left.x,right.x), inB=pair(b,left.y,right.y);
    for (const [offset,i] of interval.entries()) {
      if (targetCounts.get(target.terms[i])<2 || target.supplied.has(i)) continue;
      const x=left.x+1+inA.get(offset), y=left.y+1+inB.get(offset), position=a.positions[x];
      if (position==null || position!==b.positions[y] || position===left.position || position===right.position) continue;
      const owner=records[position];
      if ([left.position,right.position].some(p=>records[p].language!==owner.language)) continue;
      results.push({english:[i],positions:[position],edges:[[position]],phrase:target.terms[i],evidence:[{
        rule:'bracketed-optimal-repeated-positions',
        sources:[a.id,b.id],
        sourceOrdinals:[[x],[y]],
        witnessModes:[a.witnessMode||'exact',b.witnessMode||'exact'],
        native:[position],scope:targetScope,
        anchors:[[left.i-i,left.position],[right.i-i,right.position]],
        sourceAnchorOrdinals:[[left.x,right.x],[left.y,right.y]],
        sourceReference:[a.sourceReference||null,b.sourceReference||null]
      }]});
    }
  }
  return results;
}

function proposeRepeatedPositions(text, records, sources) {
  const words=tokens(text), terms=words.map(word=>normalize(word.displayWord)), counts=termCounts(terms);
  if (![...counts.values()].some(n=>n>1)) return [];
  const target={text,words,terms};
  target.supplied=suppliedWords(target);
  const positioned=sources.filter(s=>!s.glossOnly).map(s=>({
    ...s,counts:termCounts(s.graph.terms),positions:positionedWordIndexes(s.graph,records)
  }));
  return positioned.flatMap((a,i)=>positioned.slice(i+1).flatMap(b=>
    reliablePair(a.id,b.id)?spansForPair(target,a,b,records,counts):[]));
}

function proposeGreekDeterminers(text,records,sources,proposals) {
  if (records[0]?.language!=='greek') return [];
  const words=tokens(text);
  const bySource=new Map(sources.filter(source=>!source.glossOnly).map(source=>[source.id,source]));
  const byWord=new Map();
  for (const proposal of proposals) for (const [offset,ordinal] of proposal.english.entries()) {
    const previous=byWord.get(ordinal);
    const blocked=proposal.conflict||proposal.edges[offset].length!==1||
      (previous&&previous.position!==proposal.edges[offset][0]);
    byWord.set(ordinal,{blocked:blocked||previous?.blocked,position:proposal.edges[offset][0],
      evidence:[...(previous?.evidence||[]),...(proposal.english.length===1?proposal.evidence:[])]});
  }
  const adjacent=(graph,a,b)=>/^\s+$/.test(graph.text.slice(graph.words[a].end,graph.words[b].start));
  const target={text,words,terms:words.map(word=>normalize(word.displayWord))};
  const supplied=suppliedWords(target);
  const output=[];
  for (const [ordinal,word] of words.entries()) {
    const noun=words[ordinal+1], support=byWord.get(ordinal+1);
    if (word.term!=='the'||byWord.has(ordinal)||supplied.has(ordinal)||supplied.has(ordinal+1)||
        !noun||noun.displayWord!==noun.displayWord.toLowerCase()||functionWords.has(noun.term)||
        !adjacent(target,ordinal,ordinal+1)||!support||support.blocked) continue;
    const nounPosition=support.position, articlePosition=nounPosition-1;
    const head=records[nounPosition], article=records[articlePosition];
    if (!head||!article||article.strongsNumber!=='G3588'||article.status!=='authoritative'||
        head.status!=='authoritative'||article.tokenIndex!==articlePosition||head.tokenIndex!==nounPosition||
        article.sameVerseAlternate||head.sameVerseAlternate||article.adjacentReference||head.adjacentReference||
        !/^N-[NGDAV][SP][MFN]$/.test(head.morphology)||article.morphology!=='T-'+head.morphology.slice(2)) continue;
    for (const proof of support.evidence) {
      if (proof.sources?.length!==2||!reliablePair(...proof.sources)) continue;
      const aligned=proof.sources.map((id,k)=>{
        const source=bySource.get(id), index=proof.sourceOrdinals?.[k]?.[0], g=source?.graph;
        if (!g||!Number.isInteger(index)||index<1||proof.sourceOrdinals[k].length!==1||
            g.terms[index]!==noun.term||g.terms[index-1]!=='the'||!adjacent(g,index-1,index)||
            !equal(g.edges[index],[nounPosition])||!equal(g.edges[index-1],[articlePosition])||
            !equal(scope(target,ordinal,ordinal+1),scope(g,index-1,index))) return null;
        return index-1;
      });
      if (aligned.some(position=>position===null)) continue;
      output.push({english:[ordinal],positions:[articlePosition],edges:[[articlePosition]],phrase:'the',evidence:[{
        rule:'greek-adjacent-article-with-agreeing-noun-scope',sources:proof.sources,
        sourceOrdinals:aligned.map(i=>[i]),witnessModes:proof.witnessModes,native:[articlePosition],
        nounEnglishOrdinal:ordinal+1,nounNativePosition:nounPosition,nounMorphology:head.morphology,
        sourceReference:proof.sourceReference,anchorRule:proof.rule||'exact-component'
      }]});
    }
  }
  return output;
}

module.exports={proposeRepeatedPositions,proposeGreekDeterminers,forcedExact};
