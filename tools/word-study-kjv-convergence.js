'use strict';

const {projectKjvEnglish}=require('./word-study-kjv-completion');
const {projectExactTypography}=require('./audit-kjv-expansion');
const {createHash}=require('node:crypto');
const {pins}=require('./audit-scrivener-witness');
const {variants}=require('./word-study-kjv-convergence-evidence.json');
const {nativeTuple,wholeWordGroups}=require('./word-study-extension-evidence');
const {tokens}=require('./audit-word-study-corpus');

const phrasing=text=>text.trim().replace(/\s+/g,' ').replace(/[\u2018\u2019]/g,"'").toLowerCase();
const sensitive=/\b(?:not|no|never|neither|nor|none|without|unless|except|if|lest|only)\b|[\[\]"?!\u201c\u201d]/i;
const clauseFrame=/\b(?:but|for|because|therefore|and|when|then)\b/i;

function projectKjvClauses(source,target,groups){
  const known=projectKjvEnglish(source,target,groups)||[];
  if(/[\[\]"\u201c\u201d]/.test(source+target)) return known;
  const clauses=text=>[...text.matchAll(/[^;:?!]+[;:?!]|[^;:?!]+$/g)].map(match=>{
    const value=match[0].trim();
    return {value,start:match.index+match[0].length-match[0].trimStart().length};
  });
  const original=clauses(source), installed=clauses(target);
  if(original.length!==installed.length||original.length<2) return known;

  const extra=original.flatMap(({value,start},i)=>{
    const other=installed[i];
    if(value!==other.value||sensitive.test(value)||clauseFrame.test(value.split(' ')[0])||
      tokens(value).length<4||original.filter(row=>row.value===value).length!==1||
      installed.filter(row=>row.value===value).length!==1) return [];
    const end=start+value.length;
    const inside=groups.filter(([spans])=>spans.every(([a,b])=>a>=start&&b<=end))
      .map(([spans,positions])=>[spans.map(([a,b])=>[a-start,b-start]),positions]);
    return (projectExactTypography(value,other.value,inside)||[])
      .map(([spans,positions])=>[spans.map(([a,b])=>[a+other.start,b+other.start]),positions]);
  });
  return wholeWordGroups(target,known.concat(extra));
}

// Bounded historically equivalent KJV glosses. Both independent English
// annotations must use an entire approved gloss at the same native position.
const aliases={
  H1471:[['heathen','the heathen','nation','the nation','nations','the nations']],
  H1696:[['spake','spoke','has spoken'],['speaketh','speaks'],['to speak','to speak']],
  H1980:[['went','went away','departed']],
  H2122:[['brightness','the brightness','splendor','the splendor']],
  H2181:[['went a whoring','prostituted themselves','acted like prostitutes']],
  H2428:[['valour','valor']],
  H251:[["his brethren","his brothers"],["their brethren","their brothers"],["thy brethren","your brothers"]],
  H2617:[['lovingkindness','kindness','faithful love','loving devotion','covenant faithfulness']],
  H2616:[['reproach','disgrace']],
  H3068:[['the lord','yahweh','the lord']],
  H3318:[['went forth','went out','came out']],
  H3372:[['was afraid','was afraid','feared']],
  H3467:[['saveth','saves','delivers']],
  H4191:[['dieth','dies'],['he died','he died']],
  H4428:[['the king','king','the king']],
  H4672:[['findeth','finds']],
  H5162:[['comforteth','comforts','consoles']],
  H5207:[['savour','aroma','fragrance'],['a sweet savour','a pleasing aroma','a pleasing fragrance']],
  H5221:[['smote','struck','hit'],['they smote','they struck','they hit']],
  H5414:[['gave','gave'],['giveth','gives']],
  H559:[['saith','says','said'],['saying','saying']],
  H5971:[['the people','people','the people']],
  H6030:[['answered','replied']],
  H6213:[['doeth','does'],['maketh','makes']],
  H6963:[['a voice','a voice'],['his voice','his voice']],
  H7200:[['sawest','you saw']],
  H7725:[['returned','came back','returned'],['returneth','returns']],
  H7760:[['put','placed','set']],
  H7812:[['bowed himself','bowed down','he bowed down']],
  H8104:[['keepeth','keeps','guards']],
  H8085:[['hearken','listen','hear'],['listen','listen'],['hearkened','listened']],
  H8052:[['news','news','report'],['good news','good news','good report']],
  H859:[['thou','you']],
  H935:[['came','came'],['cometh','comes']],
  H1768:[['that','that']]
};

function exactScope(text,spans){
  const pieces=spans.map(([a,b])=>phrasing(text.slice(a,b)));
  const whole=phrasing(text.slice(spans[0][0],spans.at(-1)[1]));
  return whole===pieces.join(' ')&&/^[a-z]+(?:[' -][a-z]+)*$/.test(whole)?whole:null;
}

function uniquelyPresent(text,phrase){
  const needle=tokens(phrase).map(word=>word.term);
  const words=tokens(text);
  return words.filter((word,i)=>word.term===needle[0]&&needle.every((term,j)=>words[i+j]?.term===term)).length===1;
}

function hebrewScopes(text,parsed,sources,records){
  if(!parsed||parsed.reason||!sources.length||sources.length>2) return [];
  if(sources.length===1&&[text,sources[0].text].some(verse=>/\b(?:not|no|never|neither|nor|none|without|unless|except|if|lest|only)\b|["?!\u201c\u201d]/i.test(verse))) return [];
  const scopes=sources.map(source=>{
    const map=new Map();
    for(const [spans,positions] of source.groups){
      if(positions.length!==1||!spans.length) continue;
      const phrase=exactScope(source.text,spans);
      if(!phrase||sensitive.test(phrase)) continue;
      const position=positions[0];
      if(!map.has(position)) map.set(position,new Set());
      map.get(position).add(phrase);
    }
    return map;
  });
  const proposed=parsed.tags.flatMap(tag=>{
    const [id,...others]=tag.hebrewIds;
    if(!id||others.length) return [];
    const phrase=exactScope(parsed.text,[[tag.start,tag.end]]);
    if(!phrase||sensitive.test(phrase)||!uniquelyPresent(parsed.text,phrase)) return [];
    const accepted=new Set([phrase]);
    for(const family of aliases[id]||[]) if(family[0]===phrase) for(const gloss of family.slice(1)) accepted.add(gloss);

    const positions=records.flatMap((record,position)=>{
      if(record.strongsNumber!==id||!scopes.every(map=>map.has(position))) return [];
      return scopes.every((map,i)=>map.get(position).size===1&&[...map.get(position)].some(gloss=>
        accepted.has(gloss)&&uniquelyPresent(sources[i].text,gloss)))?[position]:[];
    });
    return positions.length===1?[[[[tag.start,tag.end]],positions]]:[];
  });
  // Apply the installed KJV verse's own supplied-word and punctuation checks.
  return wholeWordGroups(text,projectKjvEnglish(parsed.text,text,proposed)||[]);
}



function convergenceGreekLabels(record,expected){
  const spelling=record.surface.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase();
  if(expected==='ADV'&&record.morphology==='PREP'){
    return (record.strongsNumber==='G1726'&&spelling==='εναντιον')||
      (record.strongsNumber==='G2713'&&spelling==='κατεναντι');
  }
  return expected==='ADV'&&record.morphology==='CONJ'&&record.strongsNumber==='G2530'&&spelling==='καθοτι';
}

function reviewedVariant({translationId,bookId,chapter,verse,verseText},local,alternate,prior){
  const entry=variants[[bookId,chapter,verse].join(':')];
  if(translationId!=='kjv'||!entry||!alternate) return null;
  const sha=value=>createHash('sha256').update(value).digest('hex');
  const signature=records=>sha(JSON.stringify(records.map(r=>[r.tokenIndex,r.surface,r.strongsNumber,r.morphology])));
  if(sha(verseText)!==entry.english||signature(local)!==entry.witness||signature(alternate)!==entry.alternate) return null;
  const groups=entry.groups.map(([word,positions,frame])=>{
    const a=verseText.indexOf(frame), b=frame.indexOf(word);
    if(a<0||a!==verseText.lastIndexOf(frame)||b<0||b!==frame.lastIndexOf(word)) return null;
    return [[[a+b,a+b+word.length]],positions];
  });
  const tail=entry.newPositions.map(p=>nativeTuple(alternate[p]));
  const owners=new Set(prior.flatMap(([,p])=>p));
  if(groups.some(group=>!group)||wholeWordGroups(verseText,groups).length!==groups.length||
    groups.some(([spans,positions])=>positions.some(p=>owners.has(p)||p>=local.length+tail.length)||
      spans.some(([a,b])=>prior.some(([older])=>older.some(([x,y])=>x<b&&a<y))))) return null;
  return {text:verseText,revision:pins.revision,local:local.map(nativeTuple),tail,sourcePositions:entry.newPositions,groups};
}

module.exports={projectKjvClauses,hebrewScopes,convergenceGreekLabels,reviewedVariant};
