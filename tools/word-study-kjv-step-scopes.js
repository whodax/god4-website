'use strict';

// STEPBible specifies name subtypes and the construct state of an
// infinitive, while OSHB encodes these as Np and V…c respectively.
function stepCode(code){
  return code.replace(/(^[HA]|\/)Np[mflt](?=\/|$)/g,'$1Np')
    .replace(/(^[HA]|\/)(V[A-Za-z]c)c(?=\/|$)/g,'$1$2')
    .replace(/(^[HA]|\/)((?:Pp|Sp)1)b([sp])(?=\/|$)/g,'$1$2c$3');
}

function stepFeatures(morph,record,contextualParticles=false,gloss=''){
  const normalized=stepCode(morph);
  if(normalized===record.morphology)return 'STEP Bible notation';
  // Ki is the same positioned conjunction. TAHOT labels its subordinating
  // function Tc, while OSHB uses C. Other particles retain their analyses.
  if(record.strongsNumber==='H3588'&&normalized.replace(/(^H|\/)Tc$/,'$1C')===record.morphology)
    return 'STEP Bible subordinating conjunction';
  if(record.language==='aramaic'&&normalized.replace(/(^(?:A|A[^/]+\/)(?:[^/]+\/)*N[cg][mfb][spd]d)\/Ta(?=\/|$)/,'$1/Td')===record.morphology)
    return 'STEP Bible notation';
  if(record.strongsNumber==='H8415'&&normalized.replace(/(^H|\/)Nc[mf]([spd][ac])(?=\/|$)/,'$1Ncb$2')===record.morphology)
    return 'STEP Bible notation';
  if(record.strongsNumber==='H6547'&&normalized.replace(/(^H|\/)Ntmsa(?=\/|$)/,'$1Np')===record.morphology)
    return 'STEP Bible notation';
  if(contextualParticles){
    // The STEP conditional subtype of im remains a conjunction in OSHB.
    if(record.strongsNumber==='H518'&&/^(?:and )?if$/.test(gloss)&&
      normalized.replace(/(^H|\/)Tc$/,'$1C')===record.morphology)
      return 'STEP Bible conditional conjunction notation';
    // These two uses have exact adverbial English glosses. Leave other
    // source analyses for the same lemma in the rejected set.
    if(record.strongsNumber==='H1571'&&/^(?:and )?also$/.test(gloss)&&
      normalized.replace(/(^H|\/)D$/,'$1Ta')===record.morphology)
      return 'STEP Bible additive particle notation';
    if(record.strongsNumber==='H3966'&&/^(?:very|exceedingly|greatly)$/.test(gloss)&&
      normalized.replace(/(^H|\/)Acmsa$/,'$1D')===record.morphology)
      return 'STEP Bible adverbial degree notation';
  }
  return null;
}

const possessive={'1cs':'my','1cp':'our','2ms':'your','2fs':'your','2mp':'your','2fp':'your',
  '3ms':'his','3fs':'her','3mp':'their','3fp':'their'};
const grammarMarkup=/(?:\[(?:am|is|are|was|were|be|has|have|had|will|shall|would|should|to|the|a|an)\]|<(?:to|the|of)>)/g;

function stepScope(row,record){
  let gloss=row.gloss;
  // The source marks these as editorial aids. Keep only the literal words
  // and avoid assigning the editorial material to a KJV occurrence.
  if(/[\[<]/.test(gloss)){
    gloss=gloss.replace(grammarMarkup,' ').replace(/\s+/g,' ').trim();
    if(/[\[\]<>]/.test(gloss))return null;
  }
  // TAHOT often prints possessive suffixes after the lexical English
  // gloss, like the Hebrew. Move an explicitly translated suffix before
  // the noun while retaining the independently glossed preposition.
  const suffix=/\/Sp([123][mfc][sp])$/.exec(record.morphology);
  const noun=/^[HA](?:[^/]+\/)*N[^/]*\/Sp/.test(record.morphology);
  const parsed=/^((?:(?:and|in|from|of|to|with|by|upon|for|at|on)\s+)*)([\p{L}]+(?:[-’'][\p{L}]+)?) (my|our|your|his|her|their)$/u.exec(gloss);
  if(noun&&suffix&&parsed&&possessive[suffix[1]]===parsed[3])gloss=parsed[1]+parsed[3]+' '+parsed[2];
  return gloss;
}

module.exports={stepFeatures,stepScope};
