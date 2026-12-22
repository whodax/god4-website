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
function proposeWindows(text,records,sources){
 const target={text,words:tokens(text)};target.terms=target.words.map(w=>normalize(w.displayWord));const out=[];
 for(let a=0;a<sources.length;a++)for(let b=a+1;b<sources.length;b++){
  const left=sources[a],right=sources[b],l=left.graph,r=right.graph;
  for(const[i,word]of l.words.entries()){
   const term=l.terms[i],owners=l.edges[i];if(owners.length!==1||l.terms.filter(t=>t===term).length!==1||r.terms.filter(t=>t===term).length!==1||target.terms.filter(t=>t===term).length!==1)continue;
   const j=r.terms.indexOf(term),n=owners[0],k=target.terms.indexOf(term),record=records[n];
   if(!equal(owners,r.edges[j])||!record||record.status!=='authoritative'||record.tokenIndex!==n||record.sameVerseAlternate||record.adjacentReference)continue;
   const start=Math.max(0,Math.min(k-1,target.words.length-3)),end=Math.min(target.words.length-1,start+2),before=k-start,after=end-k;
   if(end-start<1||i<before||j<before||i+after>=l.words.length||j+after>=r.words.length)continue;
   const terms=target.terms.slice(start,end+1);if(!equal(terms,l.terms.slice(i-before,i+after+1))||!equal(terms,r.terms.slice(j-before,j+after+1)))continue;
   const ranges=[[target,start,end],[l,i-before,i+after],[r,j-before,j+after]];
   if(ranges.some(([g,x,y])=>/[.;?!]/.test(g.text.slice(g.words[x].end,g.words[y].start))))continue;
   const anchorOffsets=Array.from({length:end-start+1},(_,x)=>x-before).filter(delta=>delta!==0&&l.edges[i+delta].length&&equal(l.edges[i+delta],r.edges[j+delta])&&l.edges[i+delta].some(p=>p!==n)&&l.edges[i+delta].every(p=>records[p]?.status==='authoritative'&&!records[p].sameVerseAlternate&&!records[p].adjacentReference));
   if(!anchorOffsets.length||!equal(scope(target,k,k),scope(l,i,i))||!equal(scope(target,k,k),scope(r,j,j)))continue;
   out.push({english:[k],positions:[n],edges:[[n]],phrase:term,evidence:[{sources:[left.id,right.id],witnessModes:[left.witnessMode||'exact',right.witnessMode||'exact'],sourceOrdinals:[[i],[j]],native:[n],scope:scope(target,k,k),rule:'exact-enclosing-english-window-with-distinct-native-anchor',window:terms,anchorOffsets,sourceWindowOrdinals:[Array.from({length:terms.length},(_,x)=>i-before+x),Array.from({length:terms.length},(_,x)=>j-before+x)]}]});
  }
 }
 return out;
}
function proposeFrames(text,records,sources,{anchorTerm}={}){
 if(typeof anchorTerm!=='function')return [];
 const {forcedPositions}=require('./word-study-positional-growth'),target={text,words:tokens(text)},out=[];target.terms=target.words.map(w=>normalize(w.displayWord));
 const valid=p=>p.length===1&&records[p[0]]?.status==='authoritative'&&records[p[0]].tokenIndex===p[0]&&!records[p[0]].sameVerseAlternate&&!records[p[0]].adjacentReference;
 const prepared=sources.map(s=>({...s,pairs:forcedPositions(s.graph.terms,target.terms,(a,b)=>a===b)}));
 for(let a=0;a<prepared.length;a++)for(let b=a+1;b<prepared.length;b++){
  const left=prepared[a],right=prepared[b],l=left.graph,r=right.graph,reverse=new Map([...right.pairs].map(([j,k])=>[k,j]));
  const shared=[];for(const[i,k]of left.pairs){const j=reverse.get(k);if(j!==undefined&&valid(l.edges[i])&&equal(l.edges[i],r.edges[j]))shared.push({i,j,k,n:l.edges[i][0]});}
  for(const c of shared){const anchors=shared.filter(x=>x.k!==c.k&&Math.abs(x.k-c.k)<=6&&anchorTerm(target.terms[x.k])&&records[x.n].strongsNumber!==records[c.n].strongsNumber),before=anchors.filter(x=>x.k<c.k).at(-1),after=anchors.find(x=>x.k>c.k),leftBoundary=[target.terms.slice(0,c.k),l.terms.slice(0,c.i),r.terms.slice(0,c.j)].every(words=>words.every(w=>!anchorTerm(w))),rightBoundary=[target.terms.slice(c.k+1),l.terms.slice(c.i+1),r.terms.slice(c.j+1)].every(words=>words.every(w=>!anchorTerm(w)));
   if((!before&&!leftBoundary)||(!after&&!rightBoundary)||(!before&&!after))continue;
   if(!equal(scope(target,c.k,c.k),scope(l,c.i,c.i))||!equal(scope(target,c.k,c.k),scope(r,c.j,c.j)))continue;
   out.push({english:[c.k],positions:[c.n],edges:[[c.n]],phrase:target.terms[c.k],evidence:[{sources:[left.id,right.id],witnessModes:[left.witnessMode||'exact',right.witnessMode||'exact'],sourceOrdinals:[[c.i],[c.j]],native:[c.n],scope:scope(target,c.k,c.k),rule:'all-optimal-shared-english-frame-with-distinct-native-anchors',minimumOrderedEnglishAgreement:0.75,anchors:[before,after].filter(Boolean).map(x=>({targetOrdinal:x.k,sourceOrdinals:[x.i,x.j],native:x.n})),leftBoundary,rightBoundary}]});
  }
 }
 return out;
}
function mergeProposals(existing,additional){const map=new Map();for(const p of existing.concat(additional)){const key=p.english.join(','),old=map.get(key);if(!old)map.set(key,structuredClone(p));else if(equal(old.edges,p.edges))old.evidence.push(...p.evidence);else{old.conflict=true;old.conflictingEdges=(old.conflictingEdges||[]).concat([p.edges]);}}const result=[...map.values()];for(const p of result)for(const q of result)if(p!==q&&p.english.some((n,i)=>q.english.includes(n)&&(!equal(p.edges[i],q.edges[q.english.indexOf(n)])||q.conflict))){p.conflict=true;q.conflict=true;}return result.sort((a,b)=>a.english[0]-b.english[0]);}
module.exports={normalize,graph,components,occurrences,scope,propose,proposeWindows,proposeFrames,mergeProposals,equal,safeDonorGroups};
