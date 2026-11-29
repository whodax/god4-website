'use strict';

const {tokens}=require('./audit-word-study-corpus');
const {key,wholeWordGroups}=require('./word-study-extension-evidence');
const {canonical,grammarSupported}=require('./word-study-kjv-morphology');

const equivalents={
  H251:[['brethren','brothers'],['brother','kinsman']],
  H168:[['tabernacle','tent']],H4908:[['tabernacle','dwelling']],
  H8163:[['kid','buck'],['kids','bucks']],
  H6499:[['bullock','bull'],['bullocks','bulls']],
  H7848:[['shittim','acacia','acacias']],H5178:[['brass','bronze']],
  H6153:[['even','evening']],H2583:[['encamped','camped','pitched']],
  H5265:[['removed','departed','set out']],
  H2691:[['court','courtyard'],['courts','courtyards']],
  H6635:[['host','army']],H5387:[['captain','leader'],['captains','leaders']],
  H4503:[['meat offering','grain offering'],['meat offerings','grain offerings']],
  H6241:[['tenth deals','tenths'],['tenth deal','tenth']],
  H7381:[['savour','scent','aroma']],H1101:[['mingled','mixed']],
  H2167:[['sing praises','sing praise']],
  H6437:[['looking','facing']],H4941:[['judgment','justice']],
  H5002:[['says','declaration']],H8064:[['heaven','heavens']],
  H1100:[['belial','worthlessness']],
  H3532:[['lamb','male lamb'],['lambs','male lambs']],
  H4427:[['began to reign','reigned']],H7126:[['come','come near']],
  H3117:[['this day','today']],H2580:[['grace','favor']],
  H3213:[['howl','wail']],H1323:[['towns','daughters']]
};
function hebrewGloss(phrase,record){
  const value=canonical(phrase,record),id=record.strongsNumber;
  if(id==='H1323'&&(!/^(?:joshua|judges|numbers|nehemiah|1-chronicles|2-chronicles)$/.test(record.bookId)||
    !/\/Sp3fs$/.test(record.morphology)))return value;
  if(id==='H1100'&&!/^(?:deuteronomy|judges|1-samuel|2-samuel|1-kings|2-chronicles)$/.test(record.bookId))return value;
  return equivalents[id]?.find(family=>family.includes(value))?.[0]||value;
}

const grammaticalWord={thou:'you',thee:'you',ye:'you',thy:'your',thine:'your',mine:'my',unto:'to',hath:'has'};
const particle=/^(?:and|the|of|to|from|with|in|on|upon|for|by|at|my|your|his|her|our|their|i|we|he|she|they|you)$/;
const plain=word=>grammaticalWord[word.term]||word.term;
const starts=(spans,p)=>spans[0][0]<=p&&p<spans.at(-1)[1];
const suffix=/\/Sp[123][mfc][sp]$/;

function anchoredHebrewAffixes(text,sources,records,prior,screen){
  if(!sources.length||!prior.length)return [];
  const words=tokens(text),positions=new Map(words.map((word,i)=>[word.start,i])),proposals=new Map();
  const positioned=sources.map(([origin,source])=>{
    const all=tokens(source.text),groups=new Map();
    for(const [spans,owners] of source.groups){
      if(owners.length!==1)continue;
      if(groups.has(owners[0])){groups.set(owners[0],[]);continue;}
      const scope=all.filter(w=>spans.some(([a,b])=>a<=w.start&&w.end<=b));
      const left=[];
      for(const w of scope){
        if(!particle.test(plain(w)))break;
        if(left.length&&!/^\s+$/.test(source.text.slice(left.at(-1).end,w.start)))break;
        left.push(w);
      }
      groups.set(owners[0],left.map(plain));
    }
    return [origin,groups];
  });
  for(const [spans,native] of prior){
    if(native.length!==1||spans.length!==1)continue;
    const position=native[0],r=records[position],index=positions.get(spans[0][0]);
    if(!r||r.status!=='authoritative'||r.tokenIndex!==position||!index)continue;
    const kind=/^[HA](?:[^/]+\/)*[NA]/.test(r.morphology)?'noun':/^[HA](?:[^/]+\/)*V[^/]*[123][mfc][sp]/.test(r.morphology)?'verb':null;
    if(!kind)continue;
    let end=spans[0][0];
    const prefix=[];
    for(let i=index-1;i>=Math.max(index-4,0);i--){
      const w=words[i],term=plain(w);
      if(!particle.test(term)||!/^\s+$/.test(text.slice(w.end,end))||prior.some(([used])=>starts(used,w.start)))break;
      const postposedArticle=term==='the'&&r.language==='aramaic'&&/\/Td$/.test(r.morphology);
      const matters=grammarSupported({plain:term},r,kind)||postposedArticle;
      if(!matters||suffix.test(r.morphology)&&['her','his','my','your','our','their'].includes(term)&&kind!=='noun')break;
      prefix.unshift(w);
      end=w.start;
    }
    if(!prefix.length)continue;
    // A single source scope must confirm the same grammatical prefix and
    // order on the already verified native host.
    const suffixes=prefix.map((_,i)=>prefix.slice(i));
    const matches=suffixes.find(slice=>positioned.some(([,map])=>{
      const independent=map.get(position)||[];
      return slice.length<=independent.length&&slice.every((w,i)=>plain(w)===independent[independent.length-slice.length+i]);
    }));
    if(!matches){screen?.('adjacent affix lacks matching independent scope');continue;}
    const group=[[[matches[0].start,matches.at(-1).end]],[position]];
    if(wholeWordGroups(text,[group]).length){
      proposals.set(key(group),{group,shared:true,method:'kjv-adjacent-hebrew-affix'});
    }
  }
  return [...proposals.values()];
}

module.exports={hebrewGloss,anchoredHebrewAffixes};
