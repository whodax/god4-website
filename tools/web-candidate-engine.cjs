'use strict';
// Candidate production only. No runtime file writes, inferred implicit labels,
// KJV-to-WEB ordinal transfer, or automatic publication.
const {tokens}=require('./audit-word-study-corpus');
const normalize=s=>s.normalize('NFC').replace(/[’‘]/g,"'").toLowerCase();
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sorted=a=>[...new Set(a)].sort((a,b)=>a-b);
function graph(text,groups){const words=tokens(text),offsets=new Map(words.map((w,i)=>[w.start,i])),edges=words.map(()=>[]);for(const g of groups){const spans=g.english||g[0],positions=g.original||g[1];for(const s of spans){const start=s.start??s[0],end=s.end??s[1],i=offsets.get(start);if(i===undefined)throw Error('Source span starts inside a selectable word');let j=i;while(j<words.length&&words[j].end<end)j++;if(words[j]?.end!==end)throw Error('Source span ends inside a selectable word');for(let k=i;k<=j;k++)edges[k]=sorted(edges[k].concat(positions));}}return {text,words,terms:words.map(w=>normalize(w.displayWord)),edges};}
function components(g){const reverse=new Map();for(const[i,p]of g.edges.entries())for(const n of p){if(!reverse.has(n))reverse.set(n,[]);reverse.get(n).push(i);}const seen=new Set(),out=[];for(let i=0;i<g.words.length;i++){if(seen.has(i)||!g.edges[i].length)continue;const english=[i],positions=[];seen.add(i);for(const e of english)for(const n of g.edges[e]){positions.push(n);for(const j of reverse.get(n))if(!seen.has(j)){seen.add(j);english.push(j);}}english.sort((a,b)=>a-b);out.push({english,positions:sorted(positions),terms:english.map(i=>g.terms[i])});}return out;}
function safeDonorGroups(text,groups){const words=tokens(text),starts=new Set(words.map(w=>w.start)),ends=new Set(words.map(w=>w.end)),supplied=[...text.matchAll(/\[[^\]]*\]/g)].map(m=>[m.index,m.index+m[0].length]),blocked=new Set();for(const g of groups)if(g.english.some(s=>!starts.has(s.start)||!ends.has(s.end)||supplied.some(([a,b])=>a<s.end&&b>s.start)))g.original.forEach(p=>blocked.add(p));let changed=true;while(changed){changed=false;for(const g of groups)if(g.original.some(p=>blocked.has(p)))for(const p of g.original)if(!blocked.has(p)){blocked.add(p);changed=true;}}return {groups:groups.filter(g=>!g.original.some(p=>blocked.has(p))),blockedPositions:sorted([...blocked])};}
function occurrences(terms,words){const hits=[];for(let i=0;i<words.length;i++)if(terms.every((x,j)=>x===words[i+j]))hits.push(i);return hits;}
function boundary(g,start,end){return g.text.slice(start?g.words[start-1].end:0,g.words[start].start)+'|'+g.text.slice(g.words[end].end,g.words[end+1]?.start??g.text.length);}
function scope(g,start,end){const text=g.text.slice(0,g.words[start].start),left=Math.max(...['.',';','?','!',':','“','”','"'].map(p=>text.lastIndexOf(p)))+1;let right=g.text.length;for(const p of ['.',';','?','!',':','“','”','"']){const n=g.text.indexOf(p,g.words[end].end);if(n>=0)right=Math.min(right,n);}return tokens(g.text.slice(left,right)).map(w=>normalize(w.displayWord)).filter(t=>/^(?:not|no|never|neither|nor|without|unless|except|if|lest|only|cannot|nothing|nobody|nowhere)$|n't$/.test(t));}
function propose(text,records,sources){const target={text,words:tokens(text)};target.terms=target.words.map(w=>normalize(w.displayWord));const proposals=new Map(),conflicts=[],counts={repeated:0,scope:0,noncontiguous:0,noTarget:0,unavailableWitness:0};
 for(let a=0;a<sources.length;a++)for(let b=a+1;b<sources.length;b++){
  const left=sources[a],right=sources[b],byNative=new Map(components(right.graph).map(c=>[c.positions.join(','),c]));
  for(const c of components(left.graph)){const d=byNative.get(c.positions.join(','));if(!d||!equal(c.terms,d.terms)||!c.terms.length||c.terms.length>7)continue;
   if(c.english.some((n,i)=>n!==c.english[0]+i)||d.english.some((n,i)=>n!==d.english[0]+i)){counts.noncontiguous++;continue;}
   const hits=occurrences(c.terms,target.terms);if(!hits.length){counts.noTarget++;continue;}if(hits.length!==1||occurrences(c.terms,left.graph.terms).length!==1||occurrences(d.terms,right.graph.terms).length!==1){counts.repeated++;continue;}
   if(c.positions.some(n=>!records[n]||records[n].status!=='authoritative'||records[n].tokenIndex!==n||records[n].sameVerseAlternate||records[n].adjacentReference)){counts.unavailableWitness++;continue;}
   const from=hits[0],to=from+c.terms.length-1;
   if(!equal(scope(target,from,to),scope(left.graph,c.english[0],c.english.at(-1)))||!equal(scope(target,from,to),scope(right.graph,d.english[0],d.english.at(-1)))){counts.scope++;continue;}
   // Exact edge correspondence within the shared expression, not a bag of words.
   const edges=c.english.map(n=>left.graph.edges[n]);if(!edges.every((e,i)=>equal(e,right.graph.edges[d.english[i]])))continue;
   const english=Array.from({length:c.terms.length},(_,i)=>from+i),key=english.join(','),evidence={sources:[left.id,right.id],witnessModes:[left.witnessMode||'exact',right.witnessMode||'exact'],sourceOrdinals:[c.english,d.english],native:c.positions,scope:scope(target,from,to)};
   const candidate={english,positions:c.positions,edges,evidence:[evidence],phrase:c.terms.join(' ')};
   if(proposals.has(key)){const prior=proposals.get(key);if(!equal(prior.edges,edges)){prior.conflict=true;conflicts.push({english,first:prior.edges,second:edges});}else prior.evidence.push(evidence);}else proposals.set(key,candidate);
  }
 }
 const all=[...proposals.values()];for(const c of all)for(const d of all)if(c!==d&&c.english.some(e=>d.english.includes(e))&&!c.english.every((e,i)=>equal(c.edges[i],d.edges[d.english.indexOf(e)]))){c.conflict=true;d.conflict=true;}
 return {proposals:all.sort((a,b)=>a.english[0]-b.english[0]),conflicts,counts};
}
module.exports={normalize,graph,components,occurrences,scope,propose,equal,safeDonorGroups};
