'use strict';

const {englishWords}=require('./word-study-kjv-positioned-frames');
const {grammarSupported}=require('./word-study-kjv-morphology');
const {wholeWordGroups}=require('./word-study-extension-evidence');

const inside=(word,spans)=>spans.some(([a,b])=>a<=word.start&&word.end<=b);
const wordsFor=(words,spans)=>words.filter(w=>inside(w,spans)).map(w=>w.plain).join(' ');
const nominal=/^[HA](?:[^/]+\/)*[NA]/;
const construct=/N[^/]*c(?:\/|$)/;
const affixedArticle=/^A(?:[^/]+\/)*N[^/]*d\/Td(?:\/|$)/;

function anchorHebrewGrammar(text,sources,records,prior,screen){
  const words=englishWords(text),byStart=new Map(words.map((w,i)=>[w.start,i]));
  const coverage=new Set(words.filter(w=>prior.some(([spans])=>inside(w,spans))));
  const prepared=sources.map(([,source])=>({words:englishWords(source.text),groups:source.groups}));
  const candidates=[];
  for(const [spans,positions] of prior){
    if(positions.length!==1||spans.length!==1)continue;
    const [position]=positions,record=records[position];
    if(!nominal.test(record?.morphology)||record.status!=='authoritative')continue;
    const start=byStart.get(spans[0][0]),end=words.findIndex(w=>w.end===spans[0][1]);
    if(start===undefined||end<start)continue;
    const host=wordsFor(words,spans);
    if(!/[a-z]{3}/.test(host))continue;
    // The OSHB construct state can express a following English “of”. Pin
    // the complement too: it must already have a distinct verified owner.
    const trailing=words[end+1],complement=words[end+2];
    if(trailing?.plain==='of'&&complement&&!coverage.has(trailing)&&!trailing.blocked&&!complement.blocked&&
      construct.test(record.morphology)&&/^\s+$/.test(text.slice(words[end].end,trailing.start))&&
      /^\s+$/.test(text.slice(trailing.end,complement.start))){
      const anchor=prior.find(([s,p])=>p.length===1&&p[0]!==position&&inside(complement,s));
      const supported=anchor&&prepared.some(source=>{
        const left=source.groups.filter(([,p])=>p.length===1&&p[0]===position);
        const right=source.groups.filter(([,p])=>p.length===1&&p[0]===anchor[1][0]);
        return left.length===1&&right.length===1&&wordsFor(source.words,right[0][0])===wordsFor(words,anchor[0])&&
          wordsFor(source.words,left[0][0])===host+' of'&&
          source.words.findIndex(w=>w.start===right[0][0][0][0])===
            source.words.findIndex(w=>w.end===left[0][0].at(-1)[1])+1;
      });
      if(supported)candidates.push({group:[[[trailing.start,trailing.end]],[position]],shared:true,method:'kjv-hebrew-construct'});
      else screen('construct complement lacks independent same-position frame');
    }
    // Prefixes may be split across source components. Require the complete
    // English frame and the same unique native host in both witnesses.
    const additions=[];
    let boundary=spans[0][0];
    for(let i=start-1;i>=Math.max(0,start-4);i--){
      const w=words[i];
      if(coverage.has(w)||w.blocked||!/^\s+$/.test(text.slice(w.end,boundary))||
        !grammarSupported(w,record,'noun')&&!(w.plain==='the'&&affixedArticle.test(record.morphology)))break;
      additions.unshift(w);
      boundary=w.start;
    }
    if(!additions.length||prepared.length<2)continue;
    const chosen=additions.findIndex((_,i)=>{
      const phrase=additions.slice(i).map(w=>w.plain).join(' ')+' '+host;
      return prepared.every(source=>{
        const owners=source.groups.filter(([,p])=>p.length===1&&p[0]===position);
        return owners.length===1&&wordsFor(source.words,owners[0][0])===phrase;
      });
    });
    if(chosen>=0)candidates.push({group:[[[additions[chosen].start,additions.at(-1).end]],[position]],
      shared:true,method:'kjv-compound-hebrew-scope'});
  }
  return candidates.filter(c=>wholeWordGroups(text,[c.group]).length);
}

module.exports={anchorHebrewGrammar};
