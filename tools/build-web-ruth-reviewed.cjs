'use strict';
const fs=require('fs'),assert=require('assert/strict'),path=require('path');
const {provider}=require('./import-web-alignment'),{loadBibleLibrary}=require('./audit-word-study-coverage'),{tokens}=require('./audit-word-study-corpus'),{hash}=require('./build-word-study-chapter-packages.cjs');
const decisions=require('./word-study-web-ruth-decisions.cjs'),pins=require('./word-study-web-ruth-sources.json');
const {expand}=require('./build-web-philemon-reviewed.cjs');
const source={title:'WEB Ruth contextual engineering adjudication',reference:'/data/word-study/alignment/web-reviewed/NOTICE.md',revision:'Shell 125 / exact WEB and installed OSHB written witness',reviewedBy:'Codex source-backed engineering adjudication; qualified independent human review outstanding'};
function verifyInputs(english,natives){assert.equal(hash(String(english).replace(/\r\n/g,'\n')),pins.englishNormalizedSha256,'WEB authoring text changed; fresh review required');for(let chapter=1;chapter<=4;chapter++)assert.equal(hash(natives[chapter]),pins.nativeChapters[chapter].semanticSha256,'Hebrew authoring witness changed; fresh review required');}
async function build(check=false){
 const started=Date.now(),natives={};for(let chapter=1;chapter<=4;chapter++)natives[chapter]=JSON.parse(fs.readFileSync(pins.nativeChapters[chapter].file));verifyInputs(fs.readFileSync(pins.englishFile,'utf8'),natives);
 const native=provider(),web=loadBibleLibrary('web.js','webLibrary'),stats={chapters:4,verses:0,eligible:0,literal:0,implicit:0,interpretive:0,unresolved:0,groups:0,contextualDefinitions:0,grammarExplanations:0},artifacts=[];
 for(let chapter=1;chapter<=4;chapter++){
  const out={schema:'god4.web-reviewed',version:1,edition:'web',bookId:'ruth',chapter,source,nativeChapterFingerprint:hash(natives[chapter]),authoringSha256:hash(fs.readFileSync('tools/word-study-web-ruth-decisions.cjs','utf8').replace(/\r\n/g,'\n')),sourcePinSha256:hash(pins),verses:{}};
  for(let verse=1;verse<=web.ruth[chapter].verses.length;verse++){
   const address=chapter+':'+verse,text=web.ruth[chapter].verses[verse-1],words=tokens(text),context={translationId:'web',bookId:'ruth',chapter,verse,verseText:text,alignmentTextVerified:true},primary=(await native.lookupVerse(context)).records,groups=[],meanings=[],implicit=[],seen=new Set();
   assert.ok(decisions[address],address+' missing decisions');
   for(const d of decisions[address]){
    assert.ok(d.definition.trim(),address+' missing explanation');
    const indices=expand(d.english),spans=indices.map(n=>{assert.ok(words[n],address+':'+n+' nonexistent English word');assert.ok(!seen.has(n),address+':'+n+' duplicate decision');seen.add(n);return[words[n].start,words[n].end]});
    if(d.native){assert.equal(new Set(d.native).size,d.native.length);assert.ok(d.native.length&&d.native.every(n=>Number.isInteger(n)&&primary[n]?.status==='authoritative'&&primary[n].language==='hebrew'),address+' invalid Hebrew position');groups.push([spans,d.native]);const grammar=/grammar|pronoun|preposition|connector|conjunction|particle|genitive|dative|relative rendering|comparison|purpose|temporal|imperative|infinitive/.test(d.part);for(const[start,end]of spans)meanings.push([start,end,d.native.slice().sort((a,b)=>a-b),d.part,d.definition,grammar,'Scripture '+(grammar?'grammar':'context')+' · WEB Ruth '+address+' / installed Hebrew']);stats.literal+=indices.length;stats[grammar?'grammarExplanations':'contextualDefinitions']+=indices.length;
    }else{for(const[start,end]of spans)implicit.push([start,end,d.type,d.definition]);stats[/interpretive/.test(d.type)?'interpretive':'implicit']+=indices.length;}
   }
   const missing=words.map((w,n)=>seen.has(n)?null:n+':'+w.displayWord).filter(Boolean);assert.equal(missing.length,0,address+' unreviewed '+missing.join(' '));stats.verses++;stats.eligible+=words.length;stats.groups+=groups.length;out.verses[verse]={text,inputFingerprint:hash(primary),groups,meanings,implicit,adjacent:[]};
  }
  const file='data/word-study/alignment/web-reviewed/ruth/'+chapter+'.json',body=JSON.stringify(out)+'\n';if(check)assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),body);else{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,body);}artifacts.push({file,sha256:hash(body),nativeChapterFingerprint:out.nativeChapterFingerprint});
 }
 assert.equal(Object.keys(decisions).length,stats.verses);assert.equal(stats.verses,85);assert.equal(stats.eligible,2436);
 const report={milestone:'Shell 125',book:'WEB Ruth',...stats,previouslyResolved:1,newlyResolvedOccurrences:2435,acceptedEngineeringGroups:stats.groups,acceptedEngineeringOccurrences:stats.literal,independentlyApproved:0,source,pins,artifacts,durationMs:Date.now()-started,qualification:'Every WEB occurrence explicitly adjudicated against pinned text and installed Hebrew. Coverage dispositions are engineering results; ambiguous readings remain qualified human review questions, not independent approval.'};
 if(!check)fs.writeFileSync('docs/shell-125-web-ruth.json',JSON.stringify(report,null,2)+'\n');console.log({check,...stats,durationMs:report.durationMs});return report;
}
if(require.main===module)build(process.argv.includes('--check')).catch(e=>{console.error(e);process.exitCode=1});module.exports={build,verifyInputs,source};
