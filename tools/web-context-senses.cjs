'use strict';
const clan={H3478:'Israel',H3063:'Judah',H669:'Ephraim',H1144:'Benjamin',H4519:'Manasseh'};

// These bounded expressions distinguish contextual roles that a lexical
// dictionary entry alone cannot determine.
function greekPattern(word, context, record) {
  const id=record.strongsNumber, term=word.term, text=context.verseText;
  const after=text.slice(word.end), before=text.slice(0,word.start);
  const answer=(rule,part,definition)=>({rule,part,definition});
  if (id==='G4350'&&term==='stumble'&&/^V-/.test(record.morphology)&&
      /^\s+at the word\b/i.test(after)) {
    return answer('contextual-stumbling-at-message','verb',
      'To reject or disobey the message. The passage pictures that response as tripping over a stone.');
  }
  if (id==='G2537'&&term==='new'&&/^A-/.test(record.morphology)&&
      /\bspeak with $/i.test(before)&&/^\s+languages\b/i.test(after)) {
    return answer('contextual-new-languages','adjective',
      'New to the speakers. The expression describes speaking in languages unfamiliar to them.');
  }
  if (id==='G1135'&&term==='woman'&&/^N-/.test(record.morphology)&&
      /^\s+drunken with the blood of the saints\b/i.test(after)&&context.bookId==='revelation') {
    return answer('contextual-visionary-woman','noun',
      'The female figure John sees in the vision, pictured as drunk on the blood of the saints.');
  }
  if (id==='G104'&&term==='always'&&record.morphology==='ADV'&&
      /\bwho live are $/i.test(before)&&/^\s+delivered to death\b/i.test(after)) {
    return answer('contextual-repeated-exposure','adverb','Continually or repeatedly. The speakers keep being exposed to death.');
  }
  if (id==='G93'&&term==='unrighteousness'&&/^N-/.test(record.morphology)) {
    if (/\bwho suppress the truth in $/i.test(before)) {
      return answer('contextual-wrongdoing-suppresses-truth','noun','Wrongdoing that goes with suppressing the truth in this accusation.');
    }
    if (/\ball ungodliness and $/i.test(before)&&/^\s+of men who suppress the truth\b/i.test(after)) {
      return answer('contextual-wrongdoing-incurs-wrath','noun','The wrongdoing of people who suppress the truth, cited as a reason for God’s wrath.');
    }
  }
  if (id==='G4145'&&term==='rich'&&/^A-/.test(record.morphology)&&
      /^\s+man will also fade\b/i.test(after)&&context.bookId==='james') {
    return answer('contextual-fleeting-wealth','adjective',
      'Having material wealth. Here the wealthy man is compared with a flower that withers and fades.');
  }
  if (id==='G2326'&&term==='harvest'&&/^N-/.test(record.morphology)&&
      /^\s+of the earth is ripe\b/i.test(after)&&context.bookId==='revelation') {
    return answer('contextual-visionary-harvest','noun',
      'The crop pictured as ready to reap. In this vision the angel calls for the earth to be reaped with a sickle.');
  }
  if (id==='G1868'&&term==='praise'&&/^N-/.test(record.morphology)&&
      /^\s+in the Good News is known throughout all the assemblies\b/i.test(after)) {
    return answer('contextual-commendation-for-gospel-work','noun',
      'The commendation the brother receives for his work in the Good News. It is known among the assemblies.');
  }
  if (id==='G5479'&&term==='joy'&&/^N-/.test(record.morphology)&&
      /\bendurance and perseverance with $/i.test(before)) {
    return answer('contextual-gladness-in-endurance','noun','Gladness that accompanies the endurance and perseverance described in the prayer.');
  }
  if (id==='G225'&&term==='truth'&&/^N-/.test(record.morphology)) {
    if (/\bin faith and $/i.test(before)&&context.bookId==='1-timothy') {
      return answer('contextual-truth-apostolic-teaching','noun','The true message taught to the Gentiles, paired here with faith.');
    }
    if (/\bturn away from the $/i.test(before)&&context.bookId==='titus') {
      return answer('contextual-truth-contrasted-with-myths','noun','The true teaching from which people turn away in favor of myths and human commands.');
    }
  }
  return null;
}

function contextualPattern(word,context,record) {
  if(record.language==='greek')return greekPattern(word,context,record);
  if(record.language!=='hebrew')return null;
  const id=record.strongsNumber, term=word.term;
  const before=context.verseText.slice(Math.max(0,word.start-48),word.start),
    after=context.verseText.slice(word.end,word.end+48),parts=record.morphology.slice(1).split('/');
  const proper=parts.includes('Np'), common=parts.some(x=>/^Nc/.test(x));
  let definition,part='noun',rule;
  if(proper&&id==='H2341'&&word.displayWord==='Havilah'&&context.bookId==='genesis'&&context.chapter===2&&context.verse===11&&
    /\bPishon\b.*\bland of Havilah\b.*\bgold\b/.test(context.verseText)) {
    part='proper noun';rule='contextual-havilah-eden-location';
    definition='The land associated with the Pishon River in the garden account. The verse says gold is found there.';
  } else if(proper&&clan[id]===word.displayWord&&context.bookId!=='genesis') {
    part='proper noun';rule='contextual-clan-or-territory';
    if(/\b(?:sons|children|people|elders|tribes?|congregation|assembly) of\s+$/i.test(before)) {
      definition='Here “'+word.displayWord+'” identifies the people named in the group that precedes it.';
    } else if(/\b(?:land|territory|cities|border|borders) of\s+$/i.test(before)) {
      definition='The territory associated with '+word.displayWord+'. Here the phrase locates the land, settlement or border in view.';
    } else if(/\b(?:king|kings|ruler) of\s+$/i.test(before)) {
      definition='The people or kingdom that the ruler named here governs.';
    }
  } else if(proper&&id==='H1568'&&word.displayWord==='Gilead'&&/\bpassed over $/.test(before)&&
    /^\s+and Manasseh\b/.test(after)) {
    part='proper noun';rule='contextual-gilead-crossed-region';
    definition='The region Jephthah crosses along with Manasseh before moving toward Ammon. Mizpah of Gilead is a separate place designation in the same verse.';
  } else if(proper&&id==='H3389'&&word.displayWord==='Jerusalem'&&/\b(?:at|in|to|from|near|outside|into) (?:the city of )?$/i.test(before)) {
    part='proper noun';rule='contextual-jerusalem-location';
    definition='The city of Jerusalem in the Judean hill country. It is the place specified in this expression.';
  } else if(common&&id==='H430'&&word.displayWord==='God'&&
    (/\bYahweh,? (?:your|our|my|his|their|the) $/.test(before)||/^\s+of (?:Israel|Abraham|Isaac|Jacob)\b/.test(after))) {
    rule='contextual-god-apposition';definition='A title for the God of Israel, identified here by his name or by the people associated with him.';
  } else if(common&&id==='H4428'&&/^kings?$/.test(term)&&/^\s+of (?:[A-Z][a-z]+|(?:the )?earth|(?:the )?land)\b/.test(after)) {
    rule='contextual-ruler-office';definition='A royal ruler of the land or people named after the word.';
  } else if(common&&id==='H776'&&/^lands?$/.test(term)&&/^\s+of (?:[A-Z][a-z]+|the [A-Za-z]+ites)\b/.test(after)) {
    rule='contextual-land-territory';definition='The territory associated with the place or people named immediately after the word.';
  } else if(common&&id==='H5892'&&/^cit(?:y|ies)$/.test(term)&&
    (/\b(?:in|into|from|to|near|outside) (?:the |a |another |their |his |your )?$/i.test(before)||/^\s+of [A-Z]/.test(after))) {
    rule='contextual-city-settlement';definition='A settlement or town. The phrase specifies which place is meant or where the action occurs.';
  } else if(common&&id==='H8034'&&term==='name'&&
    (/\b(?:called|call|name|named) (?:my |his |her |their |your |its |the )?$/i.test(before)||
      /^\s+(?:was|is|will be) [A-Z][a-z]+/.test(after))) {
    rule='contextual-personal-name';definition='The name by which the person or place is identified in this naming statement.';
  } else if(parts.some(x=>/^V/.test(x))&&id==='H559'&&/^(?:say|says|said|saying)$/.test(term)&&
    /^(?:\s*[,:\u201c"]|\s+to (?:him|her|them|me|us|[A-Z][a-z]+))/.test(after)) {
    part='verb';rule='contextual-speech-introduction';definition='To speak. The expression introduces the words spoken or names the person addressed.';
  } else if(common&&id==='H1121'&&/^(?:son|sons)$/.test(term)&&
    /\b(?:his|her|my|your|their|our) $/.test(before)&&
    /(?:^|\/)[HA]?Nc[mfbc][sp][ac](?:\/|$)/.test(record.morphology)&&
    parts.some(x=>/^Sp[123][mfc][sp]$/.test(x))&&
    (/^\s+[A-Z][a-z]+\b/.test(after)||/\b(?:named|begat|begot|fathered|born|gave birth to)\b/i.test(before))) {
    if (context.bookId==='1-samuel'&&/^\s+David\b/.test(after)&&/\bSaul\b[\s\S]*\bmy $/.test(context.verseText.slice(0,word.start))) {
      rule='contextual-family-form-of-address';
      definition='A family term Saul uses to address David. Saul is David’s father-in-law, as described in 1 Samuel 18:27.';
    } else if (context.bookId==='genesis'&&
        (/\bmy $/.test(before)&&/^\s+Isaac\b/.test(after)||/\bher $/.test(before)&&/^\s+Jacob\b/.test(after))) {
      rule='contextual-named-family-relationship';
      definition='The male child named in the expression. The possessive identifies his relationship to the parent in view.';
    } else if (context.bookId==='2-samuel'&&/^\s+Absalom\b/.test(after)&&/\bAbsalom! My son\b/.test(before)) {
      rule='contextual-parental-lament';definition='David’s male child, Absalom, whom David mourns in this speech.';
    } else if (context.bookId==='1-kings'&&/^\s+Solomon\b/.test(after)&&/\bI and my $/.test(before)) {
      rule='contextual-named-family-relationship';definition='Solomon, the male child whom Bathsheba identifies as her son.';
    }
  } else if(common&&id==='H1004'&&term==='house'&&
    /\b(?:enter(?:ed)?|went|go|came|brought|bring|fled|flee|return(?:ed)?) (?:into|to|from|out of) (?:the |a |his |her |their )$/i.test(before)&&
    !/^\s+(?:of|for|that|which)\b/i.test(after)) {
    rule='contextual-entered-or-left-building';
    definition='The building or dwelling identified as the destination or point of departure in this action.';
  } else if(proper&&id==='H1732'&&word.displayWord==='David'&&
    (/\bking $/i.test(before)||/^\s+the king\b/i.test(after))) {
    rule='contextual-david-explicit-royal-title';part='proper noun';
    definition='David, identified in this expression by his title as king.';
  } else if(parts.includes('D')&&id==='H8033'&&term==='there'&&
    (/\b(?:went|came|entered|dwelt|lived|built|stood|slept|stayed|sat|fell|remain(?:ed)?)\s*$/i.test(before)||
      /^\s+(?:where|at the place)\b/i.test(after))) {
    part='adverb';rule='contextual-place-adverb';definition='In or at the place being described. Here the word locates the action mentioned alongside it.';
  }
  return definition?{rule,definition,part}:null;
}
module.exports={contextualPattern};
