'use strict';
const {tokens} = require('./audit-word-study-corpus');
const {normalize, equal, scope} = require('./web-candidate-engine.cjs');
const {functionWords} = require('./web-source-grammar.cjs');
const {safeInflection} = require('./word-study-kjv-ot-clauses');

const reliablePair = (a,b) => a !== b &&
  (!([a,b].includes('openbible-asv-greek')) ||
    [a,b].some(id=>['ult-v92','step-tagnt'].includes(id))) &&
  ![a,b].every(id => ['accepted-kjv','openbible-asv'].includes(id)) &&
  ![a,b].every(id => ['clear-bsb','berean-publisher'].includes(id));

function clauseRanges(graph, index) {
  let from=index,to=index;
  const boundary=(left,right)=>/[.!?;:“”"[\]]/.test(graph.text.slice(graph.words[left].end,graph.words[right].start));
  while(from>0&&!boundary(from-1,from))from--;
  while(to<graph.words.length-1&&!boundary(to,to+1))to++;
  return [from,to];
}

function proposePassages(text, records, sources) {
  const target={text,words:tokens(text)};
  target.terms=target.words.map(w=>normalize(w.displayWord));
  const supplied=[...text.matchAll(/\[[^\]]*\]/g)].map(m=>[m.index,m.index+m[0].length]);
  const continuous=sources.filter(s=>!s.glossOnly);
  const results=[];
  const isPrimary=(position)=>{
    const r=records[position];
    return r?.status==='authoritative'&&r.tokenIndex===position&&!r.sameVerseAlternate&&!r.adjacentReference&&!r.hebrewAlternate;
  };
  for(const [ordinal,word] of target.words.entries()) {
    if(supplied.some(([a,b])=>a<word.end&&b>word.start))continue;
    const term=target.terms[ordinal], targetScope=scope(target,ordinal,ordinal);
    const [lo,hi]=clauseRanges(target,ordinal);
    const evidence=[];
    for(const source of continuous) {
      const g=source.graph, matches=[];
      for(const [j,sourceTerm] of g.terms.entries()) {
        if(g.edges[j].length!==1||!isPrimary(g.edges[j][0]))continue;
        const position=g.edges[j][0], record=records[position];
        if(term!==sourceTerm&&(functionWords.has(term)||functionWords.has(sourceTerm)||!safeInflection(sourceTerm,term,record)))continue;
        if(!equal(targetScope,scope(g,j,j)))continue;
        if(/^(?:god|lord|spirit)$/.test(term)&&word.displayWord!==g.words[j].displayWord)continue;
        const [start,end]=clauseRanges(g,j);
        const left=Math.min(4,ordinal-lo,j-start), right=Math.min(4,hi-ordinal,end-j);
        let leftRun=0,rightRun=0;
        while(leftRun<left&&target.terms[ordinal-leftRun-1]===g.terms[j-leftRun-1])leftRun++;
        while(rightRun<right&&target.terms[ordinal+rightRun+1]===g.terms[j+rightRun+1])rightRun++;
        const anchors=[];
        for(let d=-leftRun;d<=rightRun;d++) {
          if(!d||functionWords.has(target.terms[ordinal+d]))continue;
          const links=g.edges[j+d];
          if(links.length===1&&links[0]!==position&&isPrimary(links[0])&&records[links[0]].strongsNumber!==record.strongsNumber) anchors.push([d,links[0]]);
        }
        matches.push({j,position,anchors,leftRun,rightRun,leftEdge:ordinal===lo&&j===start,rightEdge:ordinal===hi&&j===end,inflected:term!==sourceTerm});
      }
      if(matches.length===1) evidence.push({source,...matches[0]});
      else {
        // A repeated term may be used only when one enclosing clause window
        // uniquely anchors it on both sides in that source.
        const bracketed=matches.filter(m=>m.anchors.some(([d])=>d<0)&&m.anchors.some(([d])=>d>0));
        if(bracketed.length===1)evidence.push({source,...bracketed[0]});
      }
    }
    for(let i=0;i<evidence.length;i++)for(let j=i+1;j<evidence.length;j++) {
      const a=evidence[i],b=evidence[j];
      if(a.position!==b.position||!reliablePair(a.source.id,b.source.id))continue;
      const shared=a.anchors.filter(anchor=>b.anchors.some(other=>equal(anchor,other)));
      const before=shared.some(([d])=>d<0), after=shared.some(([d])=>d>0);
      if(!shared.length||(!before&&!(a.leftEdge&&b.leftEdge))||(!after&&!(a.rightEdge&&b.rightEdge)))continue;
      results.push({english:[ordinal],positions:[a.position],edges:[[a.position]],phrase:term,evidence:[{
        rule:'bounded-passage-native-anchors',sources:[a.source.id,b.source.id],
        sourceOrdinals:[[a.j],[b.j]],witnessModes:[a.source.witnessMode||'exact',b.source.witnessMode||'exact'],
        native:[a.position],scope:targetScope,anchors:shared,
        sourceReference:[a.source.sourceReference||null,b.source.sourceReference||null],
        inflection:[a.inflected,b.inflected]
      }]});
    }
  }
  return results;
}

module.exports={proposePassages,reliablePair};
