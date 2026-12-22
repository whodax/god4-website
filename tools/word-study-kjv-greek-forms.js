'use strict';

// Compatibility keys describe forms shared by grammatical analyses. They are
// used only with the same explicit Greek spelling, lexical identity and an
// intact ordered native frame. The installed analysis is never rewritten.
const commonGender=new Set(['G60','G2144','G2158','G5624']);
const localPrepositions=new Set(['G561','G1725','G1726','G1799','G2713','G2714']);
function nominal(caseCode,number,gender,part,id){
 if(gender==='N'&&/[NAV]/.test(caseCode))caseCode='Z';
 if(caseCode==='G'&&number==='P')gender='X';
 if(/[GD]/.test(caseCode)&&/[MN]/.test(gender)&&part!=='N')gender='X';
 if(caseCode==='D'&&number==='P'&&/[MN]/.test(gender)&&part!=='N')gender='X';
 if((commonGender.has(id)&&part==='A'||/^[IX]$/.test(part))&&/[MF]/.test(gender))gender='C';
 return caseCode+number+gender;
}
function greekFormKey(morphology,id){
 if(localPrepositions.has(id)&&/^(?:ADV|PREP)$/.test(morphology))return 'LOCAL-PREPOSITION';
 if(id==='G2530'&&/^(?:ADV|CONJ)$/.test(morphology))return 'CAUSAL-CONJUNCTION';
 if(/^ADV(?:-[CS])?$/.test(morphology))return 'ADV';
 const simple=/^([NTAPRDXIKCF])-(\d?)([NGDAV])([SPD])([MFN])(-[A-Z]+)?$/.exec(morphology);
 if(simple)return simple[1]+'-'+simple[2]+nominal(simple[3],simple[4],simple[5],simple[1],id)+(simple[6]||'');
 const verb=/^V-([A-Z0-9]+)([AMPDON])([ISOMNP])(?:-([123][SP])|-(\b[NGDAV])([SPD])([MFN]))?$/.exec(morphology);
 if(!verb)return morphology;
 const voice={D:'M',O:'P',N:'U'}[verb[2]]||verb[2];
 const tail=verb[4]||verb[5]&&nominal(verb[5],verb[6],verb[7],'V',id)||'';
 return 'V-'+verb[1]+voice+verb[3]+(tail?'-'+tail:'');
}
function greekFormsCompatible(record,expected){
 return greekFormKey(expected,record.strongsNumber)===greekFormKey(record.morphology,record.strongsNumber);
}
module.exports={greekFormKey,greekFormsCompatible};
