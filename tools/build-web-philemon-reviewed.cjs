'use strict';
const fs=require('fs'),assert=require('assert/strict'),path=require('path');
const {provider}=require('./import-web-alignment'),{loadBibleLibrary}=require('./audit-word-study-coverage'),{tokens}=require('./audit-word-study-corpus'),{hash}=require('./build-word-study-chapter-packages.cjs');
const decisions=require('./word-study-web-philemon-decisions.cjs'),pins=require('./word-study-web-philemon-sources.json');
function verifyInputs(english,native){assert.equal(hash(String(english).replace(/\r\n/g,'\n')),pins.englishNormalizedSha256,'WEB authoring text changed; fresh review required');assert.equal(hash(native),pins.nativeSemanticSha256,'Greek authoring witness changed; fresh review required');}
const dir='data/word-study/alignment/web-reviewed',file=dir+'/philemon/1.json';
const source={title:'WEB Philemon contextual engineering adjudication',reference:'/'+dir+'/NOTICE.md',revision:'Shell 124 / pinned WEB and installed RP2018 witness',reviewedBy:'Codex source-backed engineering adjudication; qualified independent human review outstanding'};
const expand=value=>String(value).split(',').flatMap(s=>{const[a,b]=s.split('-').map(Number);return Array.from({length:(b??a)-a+1},(_,i)=>a+i)});
async function build(check=false){
 const rawInput=JSON.parse(fs.readFileSync(pins.nativeFile));verifyInputs(fs.readFileSync(pins.englishFile,'utf8'),rawInput);
 const started=Date.now(),native=provider(),web=loadBibleLibrary('web.js','webLibrary'),records=[];
 for(let verse=1;verse<=25;verse++){const text=web.philemon[1].verses[verse-1],context={translationId:'web',bookId:'philemon',chapter:1,verse,verseText:text,alignmentTextVerified:true};records.push((await native.lookupVerse(context)).records);}
 const raw=JSON.parse(fs.readFileSync('data/word-study/original-language/philemon/1.json'));
 const out={schema:'god4.web-reviewed',version:1,edition:'web',bookId:'philemon',chapter:1,source,nativeChapterFingerprint:hash(raw),authoringSha256:hash(fs.readFileSync('tools/word-study-web-philemon-decisions.cjs')),sourcePinSha256:hash(pins),verses:{}},stats={verses:25,eligible:0,literal:0,implicit:0,interpretive:0,unresolved:0,groups:0,contextualDefinitions:0,grammarExplanations:0,linguisticAmbiguityCount:null};
 for(let verse=1;verse<=25;verse++){
  const text=web.philemon[1].verses[verse-1],words=tokens(text),primary=records[verse-1],adjacent=verse===12?records[10].slice(10,12).map((r,i)=>({...r,sourceTokenIndex:r.tokenIndex,tokenIndex:primary.length+i,panelTokenIndex:primary.length+i,adjacentReference:'Philemon 1:11'})):[],all=primary.concat(adjacent),groups=[],meanings=[],implicit=[],seen=new Set();
  for(const d of decisions[verse]){
   const indices=expand(d.english),spans=indices.map(n=>{assert.ok(words[n],verse+':'+n);assert.ok(!seen.has(n),'Duplicate English decision');seen.add(n);return [words[n].start,words[n].end];});
   if(d.native){assert.ok(d.native.length&&d.native.every(n=>Number.isInteger(n)&&all[n]?.status==='authoritative'));groups.push([spans,d.native]);const grammar=/pronoun|preposition|connector|conjunction|particle|genitive|dative|instrumental|relative rendering|comparison|purpose|temporal/.test(d.part);for(const [start,end]of spans)meanings.push([start,end,d.native.slice().sort((a,b)=>a-b),d.part,d.definition,grammar,'Scripture '+(grammar?'grammar':'context')+' · WEB Philemon '+verse+' / installed Greek']);stats.literal+=indices.length;stats[grammar?'grammarExplanations':'contextualDefinitions']+=indices.length;
   }else{for(const[start,end]of spans)implicit.push([start,end,d.type,d.definition]);stats[/interpretive/.test(d.type)?'interpretive':'implicit']+=indices.length;}
  }
  assert.equal(seen.size,words.length,'Unreviewed WEB words in verse '+verse);stats.eligible+=words.length;stats.groups+=groups.length;
  out.verses[verse]={text,inputFingerprint:hash(primary),groups,meanings,implicit,adjacent};
 }
 const body=JSON.stringify(out)+'\n';if(check)assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),body);else{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body);}
 const report={milestone:'Shell 124',book:'WEB Philemon',chapters:1,...stats,newlyResolvedOccurrences:stats.eligible,acceptedEngineeringGroups:stats.groups,acceptedEngineeringOccurrences:stats.literal,independentlyApproved:0,qualification:'Engineering adjudication against pinned source records, exact WEB spans and contextual research; not independent linguistic scoring.',source,file,artifactSha256:hash(body),nativeChapterFingerprint:out.nativeChapterFingerprint,authoringSha256:out.authoringSha256,durationMs:Date.now()-started,reviewerRequirements:['Qualified Greek review of every verse and the interpretive/implicit cases','Independent frozen holdout scoring before full WEB rollout']};
 if(!check)fs.writeFileSync('docs/shell-124-web-philemon.json',JSON.stringify(report,null,2)+'\n');console.log({check,...stats,ms:report.durationMs});return report;
}
if(require.main===module)build(process.argv.includes('--check')).catch(e=>{console.error(e);process.exitCode=1});
module.exports={build,expand,source,verifyInputs};
