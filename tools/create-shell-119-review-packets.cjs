'use strict';
// Generate reviewable chapter packets from the authored, fingerprinted decisions.
// This exports engineering evidence, never an independent approval.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),books=['genesis'];
const range=value=>value.split(' ').flatMap(s=>{const [a,b=a]=s.split('-').map(Number);return Array.from({length:b-a+1},(_,i)=>a+i)});
const escape=s=>String(s??'').replace(/\|/g,'\\|').replace(/\n/g,' ');
const {tokens}=require('./audit-word-study-corpus');
const outputs={};
const registry=require('../docs/shell-119-kjv-book-sources.json').alternateReadings.records;
for(const book of books){
 const spec=JSON.parse(fs.readFileSync(path.join(root,'tools/word-study-book-reviews',book+'.json'),'utf8'));
 for(const [chapter,verses]of Object.entries(spec.chapters)){
  const catalog=JSON.parse(fs.readFileSync(path.join(root,'data/word-study/alignment/kjv-reviewed',book,chapter+'.json'),'utf8'));
  let body='# '+book+' '+chapter+' — linguistic review packet\n\nAWAITING QUALIFIED INDEPENDENT HUMAN REVIEW. Engineering completion and source fingerprints do not establish linguistic accuracy. Review the whole passage, compare the Hebrew and the two Aramaic name words, including any traditional reading, and record corrections with English occurrence, source position, evidence, reviewer and date.\n\nEnglish ordinals and native positions are zero-based. Marked supplied words are excluded. `alternate` refers to a separately guarded traditional reading or explicitly referenced adjacent Hebrew token; `-` has an English construction or different-reading explanation without a primary gold correspondence.\n';
  for(const [verse,plan]of Object.entries(verses)){
   const row=catalog[verse],words=tokens(row[0]),ref=chapter+':'+verse;
   body+='\n## '+book+' '+ref+'\n\n'+row[0]+'\n\nWitness SHA-256: `'+spec.witnesses[ref]+'`\n\n';
   body+='| Native position | Surface | Strong | Morphology | Language |\n|---|---|---|---|\n';
   row[1].forEach((n,i)=>{body+='| '+[i,...n.slice(0,4)].map(escape).join(' | ')+' |\n'});
   body+='\n| English ordinals | Occurrences | Source positions | Explanation |\n|---|---|---|---|\n';
   for(const [english,native,part,meaning]of plan)body+='| '+[english,range(english).map(i=>words[i].displayWord).join(' … '),native,meaning].map(escape).join(' | ')+' |\n';
   for(const correction of spec.corrections[ref]||[])body+='\nOwnership correction: `'+JSON.stringify(correction.slice(0,4))+'`. '+correction[4]+'\n';
   for(const correction of spec.updatedMeanings?.[ref]||[])body+='\nContextual correction at English ordinal '+correction[0]+': previous wording “'+correction[2]+'”. '+correction[3]+'\n';
   if(spec.alternateWitnesses?.[ref])body+='\nTraditional-reading IDs: `'+JSON.stringify(spec.alternateWitnesses[ref])+'`. See the exact guarded registry in [alignment.js](../../../js/word-study/alignment.js) and the [source ledger](../../shell-119-kjv-book-sources.json).\n';
   const alternates=registry[book+':'+ref]||[];
   if(alternates.length){body+='\n| Reading ID | Surface | Strong | Morphology | True source position | Evidence |\n|---|---|---|---|---|---|\n';for(const a of alternates)body+='| '+[a.id,...a.alternate.slice(0,3),a.adjacent?`${a.adjacent.chapter}:${a.adjacent.verse} / ${a.adjacent.position}`:a.position,a.source.reference+'; '+a.source.revision].map(escape).join(' | ')+' |\n';}
  }
  body+='\nSource evidence: [Shell 119 source ledger](../../shell-119-kjv-book-sources.json). Review log: [independent linguistic review process](../README.md).\n';
  const name='docs/linguistic-review/shell-119/'+book+'-'+chapter+'.md';outputs[name]=body;
 }
}
const manifest={status:'Awaiting qualified independent human review',books,files:{}};
for(const [name,body]of Object.entries(outputs)){fs.mkdirSync(path.dirname(path.join(root,name)),{recursive:true});fs.writeFileSync(path.join(root,name),body);manifest.files[name]=crypto.createHash('sha256').update(body).digest('hex');}
fs.writeFileSync(path.join(root,'docs/shell-119-review-packets.json'),JSON.stringify(manifest,null,2)+'\n');console.log({books:books.length,chapterPackets:outputs&&Object.keys(outputs).length});
