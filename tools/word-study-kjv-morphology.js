'use strict';

const {tokens}=require('./audit-word-study-corpus');
const {projectKjvHistoricalSpelling}=require('./word-study-kjv-corpus-completion');
const {wholeWordGroups}=require('./word-study-extension-evidence');
const normalize=text=>text.toLowerCase().replace(/[‘’]/g,"'").trim().replace(/\s+/g,' ');
const unsafe=/\b(?:not|no|none|never|neither|nor|without|unless|except|if|lest|only)\b|[?!"“”\[\]{}<>]/i;
const preposition=/(?:^[HA]|\/)Rd?\//;
const article=/(?:^[HA]|\/)(?:Td|Rd)\//;
const historical=new Map(Object.entries({thou:'you',thee:'you',thy:'your',thine:'your',ye:'you',mine:'my',unto:'to',hath:'has',hast:'have',shalt:'shall',wilt:'will',dost:'do',doth:'does',didst:'did',art:'are',wast:'were',wert:'were',saith:'says',spake:'spoke',speaketh:'speaks',cometh:'comes',goeth:'goes',giveth:'gives',maketh:'makes',taketh:'takes',heareth:'hears',seeth:'sees',knoweth:'knows',eateth:'eats',drinketh:'drinks',liveth:'lives',dieth:'dies',dwelleth:'dwells',abideth:'abides',sitteth:'sits',standeth:'stands',falleth:'falls',beareth:'bears',bringeth:'brings',turneth:'turns',keepeth:'keeps',loveth:'loves',hateth:'hates',seeketh:'seeks',judgeth:'judges',walketh:'walks',serveth:'serves'}));
const glosses={
 H1121:[['children','sons'],['child','son']],
 H3068:[['lord','yahweh']],H3069:[['god','yahweh']],
 H4940:[['family','clan'],['families','clans']],
 H4054:[['suburbs','pasturelands']],
 H5769:[['for ever','forever']],
 H2583:[['pitched','camped'],['pitch','camp']],
 H5265:[['departed','set out'],['depart','set out']],
 H3205:[['begat','fathered']],
 H5439:[['round about','all around']],
 H6635:[['hosts','armies']],
 H441:[['duke','chief'],['dukes','chiefs']],
 H2617:[['mercy','covenant faithfulness','lovingkindness','faithful love','loving devotion']],
 H1697:[['acts','matters']],
 H4150:[['congregation','meeting']],
 H5869:[['sight','eyes']],
 H6440:[['before','to the face of']]
};
function canonical(phrase,record){
 let value=normalize(phrase).split(' ').map(w=>historical.get(w)||w).join(' ');
 for(const family of glosses[record.strongsNumber]||[]) if(family.includes(value)){
  if(record.strongsNumber==='H1121'&&((value==='children'||value==='sons')?!/N[^/]*p/.test(record.morphology):!/N[^/]*s/.test(record.morphology)))continue;
  value=family[0];break;
 }
 return value;
}
function lexicalKind(record){
 if(/^[HA](?:[^/]+\/)*[NA]/.test(record.morphology))return 'noun';
 if(/^[HA](?:[^/]+\/)*V[^/]*[pqiwv][123]/.test(record.morphology))return 'verb';
 if(/^[HA](?:[^/]+\/)*V[^/]*[rs][mfc][spd][ac]/.test(record.morphology))return 'verb';
 if(/^[HA](?:[^/]+\/)*V[^/]*[ca](?:\/|$)/.test(record.morphology))return 'verb';
 return null;
}
function frame(text,spans,record,compare=canonical){
 if(!spans.length)return null;
 const start=spans[0][0],end=spans.at(-1)[1],phrase=normalize(text.slice(start,end));
 if(unsafe.test(phrase)||!/^\p{L}+(?:[ '\-]\p{L}+)*$/u.test(phrase)||phrase!==spans.map(([a,b])=>normalize(text.slice(a,b))).join(' '))return null;
 const kind=lexicalKind(record);if(!kind)return null;
 const words=tokens(text.slice(start,end)).map(w=>({...w,start:w.start+start,end:w.end+start,plain:historical.get(w.term)||w.term}));
 let left=0,right=words.length;
 const nominalPrefix=/^(?:and|also|of|to|from|with|in|on|upon|into|for|by|at|as|after|o|the|a|an|my|your|his|her|its|our|their)$/;
 const verbalPrefix=/^(?:and|then|he|she|they|you|i|we|shall|will|has|have|had|was|were|is|are|am|be|been|did|do|does)$/;
 while(left<right&&(kind==='noun'?nominalPrefix:verbalPrefix).test(words[left].plain))left++;
 if(kind==='noun'&&/N[^/]*c(?:\/|$)/.test(record.morphology)&&words[right-1]?.plain==='of')right--;
 if(left>=right)return null;
 const core=words.slice(left,right).map(w=>w.plain).join(' ');
 if(!/[a-z]{3}/.test(core)||unsafe.test(core))return null;
 return {words,kind,left,right,core:compare(core,record),whole:compare(phrase,record),span:[words[left].start,words[right-1].end]};
}
function unique(text,phrase){
 const terms=tokens(phrase).map(w=>w.term),words=tokens(text);
 return words.filter((_,i)=>terms.every((t,j)=>words[i+j]?.term===t)).length===1;
}
function grammarSupported(word,record,kind){
 const w=word.plain,m=record.morphology;
 if(w==='and')return /^[HA](?:[^/]+\/)*C\//.test(m);
 if(w==='the')return article.test(m);
 const suffix={my:'1cs',your:'2[mcf][sp]',his:'3ms',her:'3fs',its:'3[mc]s',our:'1cp',their:'3[mcf]p'}[w];
 if(suffix&&kind==='noun')return new RegExp('/Sp'+suffix+'$').test(m);
 if(/^(?:of|to|from|with|in|on|upon|into|for|by|at|as)$/.test(w))return preposition.test(m);
 if(kind!=='verb')return false;
 const person={i:'1cs',we:'1cp',he:'3ms',she:'3fs',they:'3[mcf]p',you:'2[mcf][sp]'}[w];
 if(person)return new RegExp('V[^/]*'+person+'(?:/|$)').test(m);
 return /^(?:shall|will|has|have|had|was|were|is|are|am|be|been|did|do|does)$/.test(w);
}

function hebrewMorphologicalScopes(text,parsed,source,records,prior=[],compare=canonical,comparedAgainst){
 if(!parsed||parsed.reason||!source)return [];
 const candidates=[];
 for(const tag of parsed.tags){
  if(tag.hebrewIds.length!==1||tag.start>=tag.end)continue;
  const phrase=parsed.text.slice(tag.start,tag.end);
  if(!unique(parsed.text,phrase))continue;
  const matches=[];
  for(const [spans,positions] of source.groups){
   if(positions.length!==1)continue;
   const position=positions[0],record=records[position];
   if(record?.status!=='authoritative'||record.tokenIndex!==position||record.strongsNumber!==tag.hebrewIds[0])continue;
   const a=frame(parsed.text,[[tag.start,tag.end]],record,compare),b=frame(source.text,spans,record,compare);
   if(!a||!b||(a.core!==b.core&&a.whole!==b.whole)||!unique(source.text,source.text.slice(spans[0][0],spans.at(-1)[1])))continue;
   if(comparedAgainst){
    const oldEnglish=frame(parsed.text,[[tag.start,tag.end]],record,comparedAgainst);
    const oldSource=frame(source.text,spans,record,comparedAgainst);
    if(oldEnglish.core===oldSource.core||oldEnglish.whole===oldSource.whole)continue;
    // Collective descendants are supported only inside a named family frame.
    if(record.strongsNumber==='H1121'&&!/\b(?:children|sons) of (?:Israel|Ammon|Edom|Judah|Benjamin|Levi|Gad|Reuben|Manasseh|Ephraim|Asher|Naphtali|Zebulun|Dan|Issachar|Simeon)\b/.test(
      parsed.text.slice(a.span[0],a.span[1]+26)))continue;
   }
   // A contextual gloss family must retain its enclosing construction.
   if(record.strongsNumber==='H4150'&&!/\btabernacle\b/i.test(text))continue;
   if(record.strongsNumber==='H5869'&&(!/\bsight\b/i.test(phrase)||!preposition.test(record.morphology)))continue;
   if(record.strongsNumber==='H6440'&&!preposition.test(record.morphology))continue;
   let span=a.span;
   // Retain a complete shared grammatical prefix only when both positioned
   // English scopes express it; unrelated prefixes are never projected.
   if(a.whole===b.whole)span=[tag.start,tag.end];
   else{
    let left=a.left;
    while(left>0&&b.words.slice(0,b.left).some(w=>w.plain===a.words[left-1].plain)&&
      (grammarSupported(a.words[left-1],record,a.kind)||/^(?:the|a|an)$/.test(a.words[left-1].plain)))left--;
    span=[a.words[left].start,a.span[1]];
   }
   // Recover a complete independently owned grammatical frame around the
   // tagged lexical core, including affixes outside the CrossWire tag.
   const all=tokens(parsed.text),first=all.findIndex(w=>w.start===a.span[0]),last=all.findIndex(w=>w.end===a.span[1]);
   const signature=f=>[f.words.slice(0,f.left).map(w=>w.plain).join(' '),f.core,f.words.slice(f.right).map(w=>w.plain).join(' ')].join('|');
   const extended=[];
   for(let i=Math.max(0,first-6);i<=first;i++)for(let j=last;j<Math.min(all.length,last+3);j++){
    const f=frame(parsed.text,[[all[i].start,all[j].end]],record,compare);
    if(!f||f.span[0]!==a.span[0]||f.span[1]!==a.span[1]||signature(f)!==signature(b))continue;
    const extras=f.words.filter((_,n)=>n<f.left||n>=f.right);
    if(extras.some(w=>w.start<tag.start||w.end>tag.end?!(grammarSupported(w,record,a.kind)||
      w.plain==='of'&&w.start>=a.span[1]&&/N[^/]*c(?:\/|$)/.test(record.morphology)):false))continue;
    extended.push([all[i].start,all[j].end]);
   }
   if(extended.length===1)span=extended[0];
   const projected=projectKjvHistoricalSpelling(parsed.text,text,[[[span],[position]]]);
   if(!projected.length)continue;
   matches.push({group:projected[0],record,kind:a.kind});
  }
  const distinct=new Map(matches.map(m=>[JSON.stringify(m.group),m]));
  if(distinct.size!==1)continue;
  const {group,record,kind}=distinct.values().next().value;
  const owned=prior.filter(([,p])=>p.includes(record.tokenIndex));
  if(!owned.length){candidates.push({group,method:'hebrew-morphological-scope'});continue;}
  if(owned.some(([s,p])=>p.length!==1||s.some(([a,b])=>!group[0].some(([x,y])=>x<=a&&b<=y))))continue;
  const additions=tokens(text).filter(w=>group[0].some(([a,b])=>a<=w.start&&w.end<=b)&&!prior.some(([s])=>s.some(([a,b])=>a<=w.start&&w.end<=b)));
  for(const w of additions){
   const plain=historical.get(w.term)||w.term;
   const constructOf=plain==='of'&&/N[^/]*c(?:\/|$)/.test(record.morphology)&&w.start>=tag.end;
   if(grammarSupported({plain},record,kind)||constructOf)candidates.push({group:[[[w.start,w.end]],[record.tokenIndex]],method:'hebrew-morpheme',shared:true});
  }
 }
 return candidates.filter(c=>wholeWordGroups(text,[c.group]).length);
}

module.exports={hebrewMorphologicalScopes,frame,canonical,grammarSupported};
