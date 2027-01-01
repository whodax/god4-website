'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

const address=({bookId,chapter,verse})=>[bookId,chapter,verse].join(':');
const structural=new Set(['sequence-construct','sequence-bound-morpheme']);
const attachment=new Set([...structural,'sequence-affix']);

function combine(first,second,basis='anchored-recheck'){
  assert.equal(first.section,'all');
  assert.equal(second.section,'all');
  assert.deepEqual(Object.keys(first.books),Object.keys(second.books));
  const byVerse=Map.groupBy(first.candidates,address);
  const added=[];
  for(const row of second.candidates){
    const origins=new Set(row.sources.map(name=>name==='clear'?'berean':name));
    // A newly published surrounding group helps position a source scope. It
    // does not count as another translation. The second pass requires a
    // literal grammatical relationship or two existing donor families.
    if(!structural.has(row.method)&&origins.size<2)continue;
    const existing=byVerse.get(address(row))||[];
    if(existing.some(prior=>prior.spans.some(([a,b])=>row.spans.some(([x,y])=>a<y&&x<b))||
      !attachment.has(row.method)&&prior.positions.some(i=>row.positions.includes(i))))continue;
    added.push({...row,basis});
  }
  const words=rows=>rows.reduce((n,row)=>n+row.spans.length,0);
  return {...first,candidates:[...first.candidates,...added],
    [basis==='anchored-recheck'?'recheck':'directAgreement']:{groups:added.length,words:words(added),screenedGroups:second.candidates.length,screenedWords:words(second.candidates),
      rejectedConflicts:second.conflicts.length}};
}

if(require.main===module){
  const [initial,recheck,output,direct]=process.argv.slice(2);
  if(!initial||!recheck||!output)throw Error('Expected initial, recheck and combined evidence paths');
  const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
  const rechecked=combine(read(initial),read(recheck));
  const result=direct?combine(rechecked,read(direct),'independent-phrase'):rechecked;
  fs.writeFileSync(output,JSON.stringify(result)+'\n');
  console.log(JSON.stringify({recheck:result.recheck,directAgreement:result.directAgreement}));
}
module.exports={combine};
