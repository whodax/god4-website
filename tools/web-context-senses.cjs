'use strict';
const clan={H3478:'Israel',H3063:'Judah',H669:'Ephraim',H1144:'Benjamin',H4519:'Manasseh'};

function contextualPattern(word,context,record) {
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
  } else if(parts.includes('D')&&id==='H8033'&&term==='there'&&
    (/\b(?:went|came|entered|dwelt|lived|built|stood|slept|stayed|sat|fell|remain(?:ed)?)\s*$/i.test(before)||
      /^\s+(?:where|at the place)\b/i.test(after))) {
    part='adverb';rule='contextual-place-adverb';definition='In or at the place being described. Here the word locates the action mentioned alongside it.';
  }
  return definition?{rule,definition,part}:null;
}
module.exports={contextualPattern};
