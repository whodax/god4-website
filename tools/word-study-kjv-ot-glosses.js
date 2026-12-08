'use strict';

// Equivalent English expressions for one identified native lexeme. The
// grammar and optional verse frame are checked before donor glosses can agree.
const rows=[
  ['H5002','N',['says','declares','utterance','declaration','oracle'],/\b(?:saith|says) (?:the LORD|the Lord|God|the LORD of hosts)\b/],
  ['H5971','N[^/]*p',['people','peoples']],
  ['H6607','N',['door','entrance'],/\b(?:tent|tabernacle|house|gate|cave|door|doors|entrance)\b/i],
  ['H1471','N[^/]*p',['heathen','nations']],
  ['H8432','N',['midst','middle']],
  ['H758','Np',['syria','aram']],
  ['H7453','N',['neighbour','neighbor']],
  ['H5207','N',['sweet','soothing','pleasing'],/\b(?:savour|savor|smell)\b/i],
  ['H3722','V',['make an atonement','make atonement']],
  ['H8269','N',['princes','officials'],/\b(?:king|court|pharaoh|princes|officers|appointed)\b/i],
  ['H8269','N',['captain','commander'],/\b(?:host|army|thousand|hundred|men|battle|soldiers)\b/i],
  ['H6951','N',['congregation','assembly']],
  ['H2351','N',['without','outside']],
  ['H2543','N',['ass','donkey']],
  ['H2543','N',['asses','donkeys']],
  ['H3742','N',['cherubims','cherubim']],
  ['H3045','V[^/]*2ms',['knowest','know']],
  ['H1715','N',['corn','grain']],
  ['H5869','N',['my eyes','sight'],/\bin (?:mine|my) eyes\b/i],
  ['H5439','N',['round about','around']],
  ['H4279','N',['morrow','tomorrow']],
  ['H134','N',['sockets','bases'],/\b(?:boards|tabernacle|pillars|court|silver|brass)\b/i],
  ['H5221','V',['smite','strike']],
  ['H5221','V',['smote','struck','struck down'],/\b(?:smote|strike)\b/i],
  ['H7218','N[^/]*p',['chief','heads'],/\b(?:fathers|houses|tribes|families)\b/i],
  ['H4325','N',['waters','water']],
  ['H1004','N',['house','household'],/\b(?:father['’]s house|house of (?:his|thy|their|my|her) father|family|kindred|household)\b/i],
  ['H776','N',['earth','ground'],/\b(?:bowed|bow|fell|fall|cast|dust|dropped|threw)\b/i],
  ['H3499','N',['rest','remainder'],/\b(?:the rest of the acts|the rest of the words)\b/i],
  ['H2022','N',['mount','mountain']],
  ['H2022','N',['mount','hill country'],/\b(?:dwelt|dwell|land|border|coast|borders|territory)\b/i],
  ['H4611','N',['doings','deeds']],
  ['H6662','A',['just','righteous']],
  ['H2091','N',['golden','gold']],
  ['H8549','A',['without blemish','unblemished']],
  ['H3920','V',['took','captured'],/\b(?:city|cities|took the|battle|war|inhabitants)\b/i],
  ['H7778','N',['porters','gatekeepers']],
  ['H2580','N',['favour','favor']],
  ['H2428','N',['valour','valor']],
  ['H2026','V',['slew','killed']],
  ['H2026','V',['slay','kill']],
  ['H4735','N',['cattle','livestock']],
  ['H2233','N',['seed','offspring'],/\b(?:thy|your|his|my|her|their) seed\b/i],
  ['H8085','V',['hearkened','listened']],
  ['H5775','N',['fowls','birds']],
  ['H3615','V',['made an end','finished']],
  ['H6532','N',['vail','veil','curtain'],/\b(?:tabernacle|temple|ark|hang|holy|sanctuary|door)\b/i],
  ['H6944','N',['sanctuary','holy place'],/\b(?:priest|tabernacle|temple|offer\w*|holy|sanctuary)\b/i],
  ['H251','N',['brethren','brothers'],/\b(?:father|mother|brother|brethren|his sons|my sons|Joseph|Jacob|Esau)\b/i],
  ['H3205','V',['bare','bore'],/\b(?:son|daughter|woman|wife|children|child|conceived|begat|birth)\b/i],
  ['H1616','N',['stranger','sojourner','foreigner'],/\b(?:dwell\w*|sojourn\w*|stranger among|in thy land|among you)\b/i],
  ['H7126','Vh',['offer','present'],/\b(?:offering|sacrifice|altar|priest|oblations?)\b/i],
  ['H571','N',['truth','faithfulness'],/\b(?:mercy|kindness|covenant|keep\w*|promis\w*)\b/i],
  ['H2734','V',['kindled','burned'],/\b(?:anger|wrath|displeasure)\b/i],
  ['H8492','N',['wine','new wine']],
  ['H4421','N',['war','battle'],/\b(?:men of war|went out to war|day of war|man of war|prepare war)\b/i],
  ['H6963','N',['voice','sound'],/\b(?:heard|hear|trumpet|thunder|water|cry|nois\w*|shout)\b/i]
];

const byIdentity=Map.groupBy(rows,row=>row[0]);

function sameHistoricalSense(left,right,record,text){
  const morphology=record.morphology.slice(1).split('/');
  return (byIdentity.get(record.strongsNumber)||[]).some(([,kind,terms,frame])=>
    morphology.some(part=>new RegExp('^'+kind).test(part))&&
    terms.includes(left)&&terms.includes(right)&&(!frame||frame.test(text)));
}

module.exports={sameHistoricalSense};
