'use strict';

const {plain}=require('./word-study-kjv-ot-clauses');
const {sameHistoricalSense}=require('./word-study-kjv-ot-glosses');
const {matchEnglish,mostSpecific,contextualWording}=require('./word-study-kjv-ubs-senses');

const lexical=/^[a-z]['a-z-]+$/i;
const territorial={
  H3478:['Israel','the Israelites'], H3063:['Judah','the people of Judah'], H669:['Ephraim','the descendants of Ephraim'],
  H1144:['Benjamin','the descendants of Benjamin'], H4519:['Manasseh','the descendants of Manasseh']
};
const families=Map.groupBy([
  ['H4428',/^king(?:s)?$/, /^kings?$/, /king(?:s)? (?:of|over) (?:[A-Z]|the )/, 'noun',
    'A ruler who exercises royal authority over the people or place named in the passage.'],
  ['H3117',/^days?$/, /^days?$/, /\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|two|three|four|five|six|seven|ten|forty) days?\b/i, 'noun',
    'A day used as a unit when counting time in this passage.'],
  ['H776',/^land$/, /^(?:land|territory|country)$/, /\bland of [A-Z]/, 'noun',
    'The geographic region associated with the people or place named here.'],
  ['H5971',/^people$/, /^(?:people|nation|population)$/, /\b(?:people of [A-Z]|people of the land|all the people|thy people|my people)\b/i, 'noun',
    'The population or community being spoken of as a group.'],
  ['H1121',/^sons?$/, /^sons?$/, /\bsons? of (?:Adam|Noah|Shem|Abraham|Isaac|Jacob|Esau|Reuben|Judah|Joseph|David|Aaron|Levi)\b/, 'noun',
    'A male child or descendant of the person named in this family line.'],
  ['H8034',/^name$/, /^name$/, /\b(?:call(?:ed)?|naming) (?:his|her|its|their|thy|the) name\b/i, 'noun',
    'The personal name by which the person in this naming statement is identified.'],
  ['H559',/^(?:saith|said|say|saying)$/, /^(?:said|says?|saying|spoke)$/, /\b(?:thus (?:saith|said)|said, [A-Z]|saying, [A-Z])/i, 'verb',
    'To speak the words being introduced in this passage.'],
  ['H935',/^(?:come|came|cometh)$/, /^(?:come|came|entered|arrived|enters|coming)$/, /\b(?:i|we|thou|he|she|they) (?:shall |will |then )?(?:come|came|cometh) (?:unto|into|to)\b/i, 'verb',
    'To arrive at the person or place mentioned here.'],
  ['H1980',/^(?:went|go|walk)$/, /^(?:went|go|walk|walked|travelled)$/, /\b(?:went|go|walk) (?:out of|down into|up into|down unto|up unto) (?:the city|the land|the house|the camp|Egypt|Jerusalem|Israel)\b/i, 'verb',
    'To travel in the direction or to the place given in the passage.'],
  ['H5414',/^(?:give|gave|given)$/, /^(?:give|gave|given|handed)$/, /\b(?:give|gave|given) (?:him |her |them |me |us |thee )?(?:bread|water|silver|gold|food|wine|money|gifts)\b/i, 'verb',
    'To hand over the thing named in the passage to its recipient.'],
  ['H3947',/^(?:take|took|taken)$/, /^(?:take|took|taken|seized|grabbed)$/, /\b(?:take|took|taken) (?:hold of|(?:the|a|his|her) (?:sword|staff|hand|rod|knife|bow|vessel|cup))\b/i, 'verb',
    'To get hold of the person or physical object named here.'],
  ['H8085',/^(?:hear|heard|hearken|hearkened)$/, /^(?:hear|heard|listen|listened)$/, /\b(?:hear|heard|hearken|hearkened) (?:to |unto )?(?:the |my |his |thy )?(?:voice|words|sound|cry)\b/i, 'verb',
    'To hear or listen to the voice, words or sound identified here.'],
  ['H7200',/^(?:see|saw|seen|look)$/, /^(?:see|saw|seen|look|looked)$/, /\b(?:see|saw|seen|look) (?:upon |at )?(?:the|a) (?:land|city|mountain|temple|river|man|woman|chariot|king|gate|house)\b/i, 'verb',
    'To see or look at the person or object specified in the passage.'],
  ['H8104',/^(?:keep|kept|observe)$/, /^(?:keep|kept|observed|observe|obey|guard)$/, /\b(?:keep|kept|observe) (?:all )?(?:my|his|thy|the) (?:law|commandments|statutes|judgments)\b/i, 'verb',
    'To observe and obey the law, command or rule named here.'],
  ['H7971',/^(?:send|sent)$/, /^(?:sent|send|dispatched)$/, /\b(?:send|sent) (?:his |their |the )?(?:messengers|servants|ambassadors)\b/i, 'verb',
    'To dispatch the people named here on an errand or mission.'],
  ['H7725',/^(?:turn|returned|return)$/, /^(?:return|returned|went|came)$/, /\b(?:return|returned|turn) (?:again )?(?:unto|to) (?:the city|his house|their land|Jerusalem|Egypt|Israel)\b/i, 'verb',
    'To go back to the place named in this passage.'],
  ['H6213',/^(?:make|made)$/, /^(?:make|made|fashioned|built)$/, /\b(?:make|made) (?:him |a |an |the )?(?:altar|table|vessel|candlestick|sword|ark|image|house)\b/i, 'verb',
    'To make or build the physical object identified in the passage.'],
  ['H3205',/^(?:bare|bore|bear)$/, /^(?:bore|bare|bear|gave|birth)$/, /\b(?:bare|bore|bear) (?:him |her |them )?(?:a son|a daughter|children)\b/i, 'verb',
    'To give birth to the child or children named here.'],
  ['H4191',/^(?:die|died|dieth)$/, /^(?:died|dies|die)$/, /\b(?:he|she|they) (?:shall |will |also )?(?:die|died|dieth)\b/i, 'verb',
    'To cease living, as said of the people or person here.'],
  ['H2233',/^seed$/, /^(?:offspring|descendants)$/, /\b(?:thy|your|his|her|our|their|my) seed\b/i, 'noun',
    'The descendants or future family of the person being addressed or described.'],
  ['H2015',/^(?:turned|turn)$/, /^(?:turned|turn|changed)$/, /\b(?:turned|turn) (?:into |to )(?:blood|water|salt|dust|stone)\b/i, 'verb',
    'To change the object or substance into the form named here.'],
  ['H5775',/^(?:fowl|fowls)$/, /^(?:birds?|fowl)$/, /\b(?:fowls? of the air|birds? of the heaven)\b/i, 'noun',
    'Birds, described here as creatures that fly in the sky.'],
  ['H4735',/^cattle$/, /^(?:cattle|livestock|animals)$/, /\b(?:(?:flocks|herds|sheep|oxen) and cattle|cattle and (?:flocks|herds|sheep|oxen))\b/i, 'noun',
    'Domesticated animals kept as livestock in this setting.'],
  ['H3899',/^bread$/, /^bread$/, /\b(?:(?:eat|eating|gave|give|brought|loaves of) bread|bread and (?:water|wine))\b/i, 'noun',
    'Bread as food for the people in the passage.']
],row=>row[0]);

function editorial(word,record,context,terms){
  const left=context.verseText.slice(Math.max(0,word.start-45),word.start);
  const right=context.verseText.slice(word.end,word.end+35);
  const {strongsNumber:id}=record;
  if(id==='H3068'&&word.displayWord==='LORD'&&terms.includes('yhwh'))return ['divine-name','proper noun',
    'The personal name of the God of Israel, shown as “LORD” in this verse.'];
  if(territorial[id]&&word.displayWord===territorial[id][0]){
    const [name,people]=territorial[id];
    if(/\b(?:children|people|congregation|tribes?) of\s+$/i.test(left))return ['national-group','proper noun',
      'Here “'+name+'” names '+people+' as a people.'];
    if(/\b(?:land|cities|borders|coasts) of\s+$/i.test(left))return ['territory','proper noun',
      'The territory associated with '+people+' in this passage.'];
  }
  if(id==='H1004'&&word.term==='house'&&/^\s+of the LORD\b/.test(right)&&/(?:temple|altar|priest|built|build|offering|sacrifice|holy|worship)/i.test(context.verseText)&&
    terms.includes('house'))return ['sanctuary-house','noun','Here the house of the LORD is a place set apart for his worship.'];
  if(id==='H1121'&&word.term==='children'&&/^\s+of Israel\b/.test(right)&&terms.some(term=>/^(?:sons|children)$/.test(term)))
    return ['people-membership','noun','The people descended from Israel. Here “children” refers to members of the people.'];
  const preceding=left.slice(-24),frame=preceding+word.displayWord+right.slice(0,28);
  for(const [,printed,witness,scope,part,definition] of families.get(id)||[]){
    const morphology=record.morphology.slice(1).split('/');
    const matches=[...frame.matchAll(new RegExp(scope.source,scope.flags+'g'))];
    if(printed.test(word.term)&&terms.some(term=>witness.test(term))&&
      matches.some(match=>match.index<=preceding.length&&match.index+match[0].length>=preceding.length+word.displayWord.length)&&
      morphology.some(code=>(part==='verb'?/^V/:/^Nc/).test(code)))return [
      'family-'+id.toLowerCase(),part,definition];
  }
  return null;
}

function chooseOetSense(word,record,context,position,donor,evidence){
  const row=donor.native[position];
  if(!row)return null;
  const scope=donor.groups.find(group=>group.positions[0]===position);
  const printed=scope?.indices.flatMap(i=>donor.terms[i].split('/')).filter(term=>lexical.test(term))||[];
  if(!printed.length)return null;
  const precise=editorial(word,record,context,printed);
  if(precise){
    const [key,part,definition]=precise;
    return {code:'oet-'+key,part,definition,glosses:printed,ordinal:row.ordinal,morpheme:1,
      positionEvidence:{kind:'oet-editorial-context',annotation:row.id}};
  }
  const contextual=row.wordGloss.toLowerCase().replace(/\[[^\]]*]/g,'').split(/[ _=÷+]+/).filter(term=>lexical.test(term));
  const sourceWords=contextual.length?printed.filter(term=>contextual.includes(term)):printed;
  if(!sourceWords.length)return null;
  const choices=evidence.lexicalSenses(record).filter(sense=>sourceWords.some(term=>matchEnglish(term,sense,record))&&(
    matchEnglish(word.term,sense,record)||sourceWords.some(term=>sameHistoricalSense(word.term,plain(term),record,context.verseText))));
  const found=mostSpecific(choices);
  if(!found)return null;
  const sense={...found,code:'oet-ubs-'+found.code,ordinal:row.ordinal,morpheme:1,
    positionEvidence:{kind:'oet-positioned-ubs-sense',annotation:row.id}};
  const definition=contextualWording(sense,word,context);
  return definition?{...sense,definition}:null;
}

module.exports={chooseOetSense};
