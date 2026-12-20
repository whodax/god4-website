'use strict';
const {tokens} = require('./audit-word-study-corpus');
const {grammar} = require('./web-source-grammar.cjs');
const {equal} = require('./web-candidate-engine.cjs');
const {reliablePair} = require('./web-passage-proposals.cjs');

function corroborated(p) {
  return !p.conflict && p.evidence?.some(e=>e.sources?.length===2&&reliablePair(...e.sources));
}

function uniqueOwners(row,index) {
  const owners = new Set();
  for (const proposal of row.proposals||[]) {
    const at=proposal.english.indexOf(index);
    if(at<0)continue;
    if(proposal.conflict)return [];
    if(corroborated(proposal))for(const position of proposal.edges[at])owners.add(position);
  }
  return [...owners];
}

function phraseGrammar(row,proposal,index) {
  const words=tokens(row.text), ordinal=proposal.english[index], word=words[ordinal], owners=proposal.edges[index];
  if(owners.length!==1)return null;
  const position=owners[0], [surface,strong,morph,language]=row.native[position];
  const before=words[ordinal-1],after=words[ordinal+1];
  const unbroken=(a,b)=>a&&b&&/^\s+$/.test(row.text.slice(a.end,b.start));
  let proof;
  if(word.term==='of'&&language!=='greek'&&/(?:^[HA]|\/)Nc[mfbc][spd]c(?:\/|$)/.test(morph)&&unbroken(before,word)&&unbroken(word,after)) {
    // The "of" relation belongs to the construct head. The second noun is
    // corroborated at its own adjacent position and cannot own the relation.
    const dependencyOrdinal=after.term==='the'?ordinal+2:ordinal+1;
    const dependency=words[dependencyOrdinal];
    const next=row.native[position+1];
    if(!next||!/(?:^[HA]|\/)N(?:c|p)/.test(next[2])||!dependency||
        dependency!==after&&!unbroken(after,dependency)||
        uniqueOwners(row,ordinal-1).join()!==String(position)||
        uniqueOwners(row,dependencyOrdinal).join()!==String(position+1))return null;
    proof={rule:'positioned-hebrew-construct-relation',part:'construct grammar',begin:before.start,end:dependency.end,
      wording:'The word “of” links “'+before.displayWord+'” with “'+dependency.displayWord+'”. The source expresses this relationship with the construct form '+surface+' on the first noun.'};
  }
  if(word.term==='to'&&language==='greek'&&/^V-(?:2?[PAFRL])[AMP]N$/.test(morph)&&unbroken(word,after)&&
      uniqueOwners(row,ordinal+1).join()===String(position)) {
    proof={rule:'positioned-greek-infinitive-marker',part:'infinitive grammar',begin:word.start,end:after.end,
      wording:'“To” introduces the action “'+after.displayWord+'”. Greek expresses that action as the infinitive '+surface+'.'};
  }
  if(word.term==='in'&&language==='greek'&&strong==='G1722'&&morph==='PREP'&&unbroken(word,after)) {
    const hasArticle=after.term==='the', nounOrdinal=ordinal+(hasArticle?2:1), noun=words[nounOrdinal];
    const nounPosition=position+(hasArticle?2:1), head=row.native[nounPosition], article=row.native[position+1];
    const locations={G4172:['city','town','cities','towns'],G3614:['house','houses'],G3624:['house','houses'],
      G3485:['temple','temples'],G2411:['temple','temples'],G2048:['wilderness','desert']};
    if(noun&&/^N-D[SP][MFN]$/.test(head?.[2])&&locations[head[1]]?.includes(noun.term)&&
      uniqueOwners(row,nounOrdinal).join()===String(nounPosition)&&(!hasArticle||
        (unbroken(after,noun)&&article?.[1]==='G3588'&&article[2]==='T-'+head[2].slice(2)&&
          uniqueOwners(row,ordinal+1).join()===String(position+1)))) {
      proof={rule:'positioned-greek-locative-en',part:'preposition',begin:word.start,end:noun.end,
        wording:'In “'+row.text.slice(word.start,noun.end)+'”, “'+word.displayWord+
          '” places the action in the setting named by “'+noun.displayWord+
          '”. The Greek preposition '+surface+' governs the following dative expression.'};
    }
  }
  if(!proof)return null;
  return {kind:'literal',native:[position],definition:{partOfSpeech:proof.part,
    definition:proof.wording,source:'Scripture grammar · verified WEB phrase',
    donorChannel:'contextualGrammar',grammarRule:proof.rule},
    evidence:{rule:proof.rule,englishPhrase:[proof.begin,proof.end],position,nativeTuple:[surface,strong,morph,language]}};
}

function qualifyGrammar(row,proposal,index) {
  // Reuse established explicit word features first. A genitive/dative rule
  // already has morphology checks, while additional phrase rules need verified
  // English neighboring scopes and matching primary native positions.
  const explicit=grammar(row,proposal,index);
  return explicit?.kind==='literal'?explicit:phraseGrammar(row,proposal,index)||lexicalGrammar(row,proposal,index);
}

const numerals = new Map([
  ['H259',['one']],['H8147',['two']],['H7969',['three']],['H702',['four']],['H2568',['five']],
  ['H8337',['six']],['H7651',['seven']],['H8083',['eight']],['H8672',['nine']],['H6235',['ten']],
  ['H3967',['hundred','hundreds']],['H505',['thousand','thousands']]
]);

function lexicalGrammar(row,proposal,index) {
  if(proposal.edges[index].length!==1)return null;
  const words=tokens(row.text),i=proposal.english[index],word=words[i],position=proposal.edges[index][0];
  const [surface,strong,morph,language]=row.native[position];
  if(language!=='hebrew'&&language!=='aramaic')return null;
  const parts=morph.slice(1).split('/'), term=word.term;
  const before=words[i-1],after=words[i+1],marker=(re)=>parts.some(p=>re.test(p));
  const left=row.text.slice(Math.max(0,word.start-32),word.start), right=row.text.slice(word.end,word.end+32);
  const frame=row.text.slice(words[Math.max(0,i-3)].start,words[Math.min(words.length-1,i+4)].end);
  let rule,part,explain;
  const previousOwners=before&&term==='that'?uniqueOwners(row,i-1):[];
  const antecedent=previousOwners?.length===1&&/(?:^[HA]|\/)N(?:c|p)/.test(row.native[previousOwners[0]][2]);
  if(strong==='H834'&&marker(/^Tr$/)&&(['which','who','whom','whose'].includes(term)||
    term==='that'&&antecedent&&!/[!?;:,.]/.test(row.text.slice(before.end,word.start))&&after&&
    /^(?:i|you|he|she|we|they|was|were|is|are|had|has|will|would|may|might)$/i.test(after.displayWord))) {
    rule='positioned-relative-particle';part='relative grammar';
    explain='introduces the description attached to the person, thing or expression in view';
  } else if(['H2088','H2063','H428','H1992','H1931'].includes(strong)&&marker(/^Pd[ae]?[x123][mfc][spd]$/)&&
    ['this','these','that','those'].includes(term)) {
    const plural=marker(/^Pd[ae]?[x123][mfc][pd]$/);
    if(plural!==['these','those'].includes(term))return null;
    rule='positioned-demonstrative';part='demonstrative';
    explain=plural?'points to the particular people or things in view':'points to the particular person, object or matter in view';
  } else if(marker(/^R$/)) {
    const definitions={
      H413:{to:'marks the destination or person addressed',toward:'marks the direction of the action'},
      H310:{after:'marks what follows the event or person named in this expression',behind:'places one person or thing behind another'},
      H5704:{until:'sets the limit in time described by what follows'},
      H6440:{before:/\bbefore (?:the LORD|God|the king)\b/i.test(frame)?'places the action in the presence of the one named':null},
      H5921:{
        over:/\b(?:rule|reign|set|king|govern|authority)\w*\b/i.test(left)?'marks the people or territory under the authority described':
          /\b(?:spread|cover|stretch|hang)\w*\b/i.test(left)?'marks the area covered or the object beneath what is described':null,
        on:/^\s+(?:the |his |her |their |my |your )?(?:head|ground|earth|altar|table|mountain|face|hand|shoulder|roof|stone)\b/i.test(right)?
          'locates the action at or on the surface named next':null
      }
    };
    if(definitions[strong]?.[term]){rule='positioned-preposition-'+strong;part='preposition';explain=definitions[strong][term];}
  }
  if(!rule&&numerals.get(strong)?.includes(term)&&marker(/^(?:Ac|Nc)/)) {
    rule='positioned-cardinal-number';part='cardinal number';
    explain='gives part of the number or amount stated in this expression';
  }
  if(!rule&&strong==='H4100'&&term==='what'&&marker(/^Ti$/)&&/\?/.test(right)) {
    rule='positioned-interrogative';part='interrogative';
    explain='asks what the thing, event or circumstance is';
  }
  if(!rule&&strong==='H853'&&marker(/^To$/)) {
    const match=parts.find(p=>/^Sp3[mf][sp]$/.test(p));
    const required={him:'Sp3ms',her:'Sp3fs',them:'Sp3mp'};
    if(match&&required[term]===match&&!(term==='her'&&after&&/^\s+[A-Za-z]+\b/.test(right)&&!/^\s+(?:in|to|at|with|for|from|about|and|or|by)\b/i.test(right))) {
      rule='positioned-object-marker-suffix';part='object pronoun';
      explain='identifies the person or people receiving the action, expressed by the pronoun suffix on the object marker';
    }
  }
  if(!rule)return null;
  return {kind:'literal',native:[position],definition:{partOfSpeech:part,
    definition:'In “'+frame+'”, “'+word.displayWord+'” '+explain+'. The installed '+language+' form is '+surface+' ('+morph+').',
    source:'Scripture grammar · verified WEB expression',donorChannel:'contextualGrammar',grammarRule:rule},
    evidence:{rule,position,nativeTuple:row.native[position]}};
}

const modifiers=new Set('my your his her its our their'.split(' '));
function attachedFeatures(row) {
  const words=tokens(row.text), indexed=new Map();
  for(const proposal of row.proposals)for(const ordinal of proposal.english) {
    if(!indexed.has(ordinal))indexed.set(ordinal,[]);
    indexed.get(ordinal).push(proposal);
  }
  function anchor(ordinal) {
    const position=uniqueOwners(row,ordinal);
    if(position.length!==1)return null;
    const proofs=(indexed.get(ordinal)||[]).filter(p=>corroborated(p)&&equal(p.edges[p.english.indexOf(ordinal)],position))
      .flatMap(p=>p.evidence.filter(e=>e.sources?.length===2&&reliablePair(...e.sources)));
    return proofs.length?{position:position[0],proofs}:null;
  }
  function adjacent(a,b) {
    return words[a]&&words[b]&&/^\s+$/.test(row.text.slice(words[a].end,words[b].start));
  }
  const output=[];
  for(const [i,word] of words.entries()) {
    // Existing suggestions, including explicit conflicts, stay in their
    // existing qualification path. Grammar is not used to erase dissent.
    if(indexed.has(i))continue;
    const term=word.term;
    if(!['the','and','of','to'].includes(term)&&!modifiers.has(term))continue;
    if(!adjacent(i,i+1))continue;
    const next=i+1;
    const nextOrdinal=term==='of'&&words[next].term==='the'?i+2:next;
    if(nextOrdinal!==next&&!adjacent(next,nextOrdinal))continue;
    const headOrdinal=term==='of'?i-1:nextOrdinal;
    if(term==='of'&&!adjacent(i-1,i))continue;
    const head=anchor(headOrdinal);
    if(!head)continue;
    const native=row.native[head.position];
    if(!native||native[3]==='greek')continue;
    const [, ,morph]=native;
    if(term==='the'&&(!/(?:^[HA]|\/)(?:Td|Rd)(?:\/|$)/.test(morph)||!/(?:^[HA]|\/)Nc/.test(morph)))continue;
    if(term==='and'&&(!/^[HA]C\//.test(morph)||!/(?:\/)(?:V|Nc)/.test(morph)))continue;
    if(term==='to'&&!/(?:^[HA]|\/)V.c(?:\/|$)/.test(morph))continue;
    if(modifiers.has(term)&&!/(?:^[HA]|\/)Nc[^/]+\/Sp[123][mfc][sp]$/.test(morph))continue;
    let dependent=null;
    if(term==='of') {
      dependent=anchor(nextOrdinal);
      if(!dependent||dependent.position!==head.position+1)continue;
    }
    const proofs=head.proofs.filter(e=>!dependent||dependent.proofs.some(d=>equal([...d.sources].sort(),[...e.sources].sort())));
    if(!proofs.length)continue;
    const proposal={english:[i],positions:[head.position],edges:[[head.position]],phrase:term,
      evidence:proofs.map(e=>({
        rule:'neighbor-positioned-native-feature',sources:e.sources,sourceOrdinals:e.sourceOrdinals,
        witnessModes:e.witnessModes,native:[head.position],anchorEnglishOrdinal:headOrdinal,
        anchorFeature:morph,anchorRule:e.rule||'exact-component',
        ...(dependent&&{dependentEnglishOrdinal:nextOrdinal,dependentNativePosition:dependent.position})
      }))};
    if(qualifyGrammar(row,proposal,0))output.push(proposal);
  }
  return output;
}
module.exports={qualifyGrammar,phraseGrammar,lexicalGrammar,attachedFeatures,corroborated,uniqueOwners};
