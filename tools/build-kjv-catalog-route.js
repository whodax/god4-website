'use strict';

const fs=require('node:fs');
const path=require('node:path');

const root=path.join(__dirname,'../data/word-study/alignment');
const folders=['kjv-completion','kjv-expansion','kjv-advancement','kjv-convergence','kjv-corpus-completion',
  'kjv-anchored','kjv-morphology','kjv-phrases','kjv-residual','kjv-scopes','kjv-scope-expansion','kjv-reviewed'];
const digits='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

function build(reviewIndex,contextFilter){
  if(folders.length>12) throw Error('KJV route masks have 12 bits');
  const books={};
  for(const [ordinal,folder] of folders.entries()){
    const index=folder==='kjv-reviewed'&&reviewIndex||JSON.parse(fs.readFileSync(path.join(root,folder,'index.json'),'utf8'));
    for(const [book,chapters] of Object.entries(index.kjv)){
      for(const [chapter,verses] of Object.entries(chapters)){
        const masks=((books[book]??={})[chapter]??=[]);
        for(const verse of verses){
          if(!Number.isInteger(verse)||verse<=0||verse>176) throw Error('Invalid routing coordinate '+book+' '+chapter+':'+verse);
          masks[verse-1]=(masks[verse-1]||0)|(1<<ordinal);
        }
      }
    }
  }
  for(const chapters of Object.values(books)){
    for(const [chapter,masks] of Object.entries(chapters)){
      chapters[chapter]=Array.from(masks,mask=>digits[mask>>6]+digits[mask&63]).join('');
    }
  }
  return {version:2,folders:folders.join(','),books,...(contextFilter&&{context:contextFilter})};
}

const output=path.join(root,'kjv-catalog-route/index.json');
const contextIndex=path.join(root,'kjv-context/index.json');
const payload=()=>JSON.stringify(build(null,fs.existsSync(contextIndex)?JSON.parse(fs.readFileSync(contextIndex,'utf8')).filter:null))+'\n';
if(require.main===module){
  if(process.argv[2]==='--check'){
    if(fs.readFileSync(output,'utf8').replace(/\r\n/g,'\n')!==payload()) throw Error('KJV catalog route differs from its source indexes');
  }else if(process.argv[2]==='--write'){
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,payload());
  }else throw Error('Pass --check or --write');
}
module.exports={build,folders,output};
