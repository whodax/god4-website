'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const [before,after,output,sourceLedger='docs/shell-110-kjv-book-sources.json']=process.argv.slice(2);
if(!/^[a-f0-9]{40}$/.test(before)||!/^[a-f0-9]{40}$/.test(after)||!output)throw Error('Expected two immutable commits and an output directory');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:16e6});
const prefix='data/word-study/alignment/kjv-reviewed/';
const files=git('diff','--name-only',before,after,'--',prefix).trim().split('\n').filter(file=>/\/\d+\.json$/.test(file));
const read=(ref,file)=>{try{return JSON.parse(git('show',ref+':'+file));}catch{return {};}};
const escape=value=>String(value??'').replace(/\|/g,'\\|').replace(/\n/g,' ');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const books=new Map();
for(const file of files){
  const book=file.split('/').at(-2),chapter=path.basename(file,'.json');
  const old=read(before,file),current=read(after,file);
  const sections=books.get(book)||[];books.set(book,sections);
  for(const verse of new Set([...Object.keys(old),...Object.keys(current)])){
    const a=old[verse],b=current[verse];if(same(a,b))continue;
    const text=b?.[0]||a?.[0]||'';
    const scopes=row=>(row?.[2]||[]).map(group=>({english:group[0].map(([s,e])=>text.slice(s,e)+' ['+s+','+e+')').join(' … '),positions:group[1],marker:group[2],native:group[1].map(i=>row[1]?.[i]?.[0]||'alternate position '+i).join(' · ')}));
    const previous=scopes(a),next=scopes(b);
    let md='\n## '+book+' '+chapter+':'+verse+'\n\n'+text+'\n\n';
    md+='| Change | English occurrences and UTF-16 ranges | Original positions (zero-based) | Native surface | Evidence marker |\n|---|---|---|---|---|\n';
    for(const [label,rows,other]of [['Removed',previous,next],['Added',next,previous]])for(const row of rows.filter(row=>!other.some(candidate=>same(candidate,row))))
      md+='| '+[label,row.english,row.positions.join(', '),row.native,row.marker].map(escape).join(' | ')+' |\n';
    md+='\n| Explanation change | English occurrence | Range | Native positions | Contextual explanation |\n|---|---|---|---|---|\n';
    for(const [label,row,other]of [['Before',a,b],['After',b,a]]){
      for(const note of row?.[7]||[])if(!(other?.[7]||[]).some(value=>same(value,note)))
        md+='| '+[label,text.slice(note[0],note[1]),note[0]+'–'+note[1],note[2].join(', '),note[4]].map(escape).join(' | ')+' |\n';
      for(const note of row?.[3]||[])if(!(other?.[3]||[]).some(value=>same(value,note)))
        md+='| '+[label+' implicit',text.slice(note[0],note[1]),note[0]+'–'+note[1],'none',note[3]].map(escape).join(' | ')+' |\n';
    }
    md+='\nEvidence: [catalog attribution and marker provenance](https://github.com/whodax/god4-website/blob/'+after+'/'+prefix+'NOTICE.md), [exact chapter artifact](https://github.com/whodax/god4-website/blob/'+after+'/'+file+'), [source ledger](https://github.com/whodax/god4-website/blob/'+after+'/'+sourceLedger+'). Evidence is not independent human approval.\n';
    sections.push(md);
  }
}
fs.mkdirSync(output,{recursive:true});const hashes={};
for(const [book,sections]of books){
  const body='# '+book+' — machine-generated Word Study changes\n\nBefore: `'+before+'`\n\nAfter: `'+after+'`\n\nChanged passages: '+sections.length+'. English offsets are half-open UTF-16 ranges. Original positions are zero-based. Unchanged rows are omitted. A removed group may be replaced by a differently partitioned group with the same owner. Review source evidence before approving.\n'+sections.join('');
  fs.writeFileSync(path.join(output,book+'.md'),body);hashes[book]=createHash('sha256').update(body).digest('hex');
}
fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify({before,after,files:files.length,books:hashes},null,2)+'\n');
console.log(JSON.stringify({files:files.length,books:books.size}));
