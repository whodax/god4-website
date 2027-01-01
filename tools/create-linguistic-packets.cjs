'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const {run,runtime}=require('./audit-word-study-corpus');
const publication=require('../docs/shell-110-kjv-book-publication.json');
const root=path.resolve(__dirname,'..');
const hash=body=>createHash('sha256').update(body).digest('hex');
const escape=value=>String(value??'').replace(/\|/g,'\\|').replace(/\n/g,' ');
const extra={daniel:['2:4','5:8','5:25','11:10','12:7'],esther:['2:12','9:27'],ecclesiastes:['2:8','4:15','9:4'],
  ruth:['4:5'],'song-of-solomon':['6:13'],lamentations:['4:1'],amos:['8:8'],hosea:['5:5'],
  matthew:['1:6'],acts:['8:37'],'2-corinthians':['8:14'],'1-john':['2:23'],revelation:['7:6']};
async function main(){
  const books=new Set([...Object.keys(publication.books),'matthew','acts','2-corinthians','1-john','revelation']);
  const wanted=new Map();
  for(const book of books){
    const reviewed=publication.books[book];
    const keys=reviewed?Object.keys(reviewed.verses):[];
    const chosen=[keys[0],keys[Math.floor(keys.length/2)],keys.at(-1),...(extra[book]||[])].filter(Boolean);
    wanted.set(book,new Set(chosen));
  }
  const engine=runtime(),packets=[],resolvedByPassage=new Map();
  await run({kjvBooks:books,inspectKjvVerse(context,records,alignment,eligible){
    if(!wanted.get(context.bookId).has(context.chapter+':'+context.verse))return;
    const occurrences=eligible.map(word=>{
      const study={...context,...word,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true};
      const groups=engine.matchingGroups(alignment,{start:word.start,end:word.end});
      const meaning=engine.contextualDefinition(study,records,alignment)||engine.contextualGrammar(study,records,alignment)||engine.contextualImplicit(study,records,alignment);
      const owners=[...new Set(groups.flatMap(group=>group.original))];
      return {...word,owners,evidence:[...new Set(groups.map(group=>(group.source||alignment.source)?.reference))],
        evidenceTitles:[...new Set(groups.map(group=>(group.source||alignment.source)?.title))],explanation:meaning||null};
    });
    const shell=['daniel','esther','ecclesiastes'].includes(context.bookId)?'110':['ruth','micah','joel','song-of-solomon'].includes(context.bookId)?'108':['amos','hosea','lamentations'].includes(context.bookId)?'109':['obadiah','haggai','nahum'].includes(context.bookId)?'106':'107';
    resolvedByPassage.set([context.bookId,context.chapter,context.verse].join(':'),alignment);
    packets.push({context,records,occurrences,sourceLedger:'docs/shell-'+(publication.books[context.bookId]?shell+'-kjv-book-sources.json':'99-kjv-adjudication.md')});
  }});
  const dictionaryRealm=vm.createContext({fetch:async url=>{const file=path.join(root,url.replace(/^\//,''));return {ok:fs.existsSync(file),json:async()=>JSON.parse(fs.readFileSync(file,'utf8'))};}});
  for(const name of ['provider','local-provider','sense-selector','dictionary-provider'])vm.runInContext(fs.readFileSync(path.join(root,'js/word-study/'+name+'.js'),'utf8'),dictionaryRealm);
  for(const packet of packets)for(const word of packet.occurrences){
    if(word.explanation)continue;
    const study={...packet.context,...word,lookupTerm:word.term,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true};
    const alignment=resolvedByPassage.get([study.bookId,study.chapter,study.verse].join(':'));
    word.explanation=await engine.lookupKjvContext(study,packet.records,alignment)||await dictionaryRealm.WordStudyProvider.lookup(study);
  }
  const folder=path.join(root,'docs/linguistic-review');fs.mkdirSync(folder,{recursive:true});
  const header='# Independent linguistic review packet\n\nStatus: AWAITING QUALIFIED HUMAN REVIEW. Generated engineering evidence is not independent linguistic approval. English ranges and original positions are zero-based; displayed token numbers are position + 1. Review the whole clause and nearby chapters before accepting a gloss.\n';
  const inputs={};
  for(const book of books){
    let md=header+'\nBook: '+book+' · Translation: KJV\n';
    const selected=packets.filter(packet=>packet.context.bookId===book);
    for(const packet of selected){
      const {context,records,occurrences}=packet;
      md+='\n## '+book+' '+context.chapter+':'+context.verse+'\n\n'+context.verseText+'\n\n[Source ledger](../../'+packet.sourceLedger+')\n\n';
      md+='| Position | Language | Native surface | Lexical ID | Morphology | Witness |\n|---:|---|---|---|---|---|\n';
      for(const [i,record]of records.entries())md+='| '+[i,record.language,record.surface,record.strongsNumber,record.morphology,record.source].map(escape).join(' | ')+' |\n';
      md+='\n| English occurrence | UTF-16 range | Native positions | Explanation | Source evidence |\n|---|---|---|---|---|\n';
      for(const word of occurrences)md+='| '+[word.displayWord,word.start+'–'+word.end,word.owners.join(', ')||'implicit / unaligned',word.explanation?.definition||'Review displayed dictionary fallback separately',word.evidenceTitles.join('; ')+' '+word.evidence.join('; ')].map(escape).join(' | ')+' |\n';
      md+='\nReviewer decision: [ ] Accept [ ] Correct [ ] Disputed [ ] Need evidence\n\nReviewer / qualifications / date / independent sources consulted: ____________________\n\nCorrection ID, exact occurrence, proposed owner/gloss, reasoning and witness: ____________________\n';
    }
    fs.writeFileSync(path.join(folder,book+'.md'),md);
    const body=JSON.stringify(selected,null,2)+'\n';fs.writeFileSync(path.join(folder,book+'.json'),body);inputs[book]=hash(body);
  }
  fs.writeFileSync(path.join(folder,'manifest.json'),JSON.stringify({baseline:'0d69bbbc8bfb2592c5a1a41b4fcd0a076100a982',status:'awaiting-qualified-human-review',selection:'First, middle and final reviewed verse per completed OT book plus declared language, repeated-word and alternate-reading cases; five NT witness samples. Not a statistically exhaustive certification.',books:inputs,passages:packets.length},null,2)+'\n');
  console.log(JSON.stringify({books:books.size,passages:packets.length}));
}
main().catch(error=>{console.error(error);process.exitCode=1;});
