'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {run,runtime}=require('./audit-word-study-corpus');
const {rankedBooks,baselineInventory,baselineAdjudication,baselineCommit}=require('./publish-kjv-book-review');

const json=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const verseKey=({chapter,verse})=>chapter+':'+verse;
const totals=rows=>Object.values(rows).reduce((sum,row)=>{
  for(const [field,count] of Object.entries(row))sum[field]=(sum[field]||0)+count;
  return sum;
},{});
const makeStudy=(context,word)=>({...context,displayWord:word.displayWord,englishStart:word.start,englishEnd:word.end,alignmentTextVerified:true});

async function inventory(publication,reviewCatalog,contextCatalog){
  assert.equal(publication.baseline,baselineCommit);
  const reviewed=new Map(), engine=runtime(null,reviewCatalog,contextCatalog);
  await run({kjvBooks:new Set(Object.keys(publication.books)),reviewCatalog,contextCatalog,inspectKjvVerse(context,records,alignment,eligible){
    if(!publication.books[context.bookId].verses[verseKey(context)])return;
    const entries=reviewed.get(context.bookId)||[];
    reviewed.set(context.bookId,entries);
    entries.push({context,records,alignment,eligible});
  }});
  const ordered=[];
  for(const [i,id] of rankedBooks.entries()){
    const baseline=baselineInventory.books[id], previous=baselineAdjudication.books[id];
    const author=publication.books[id], verses=reviewed.get(id)||[], unexplained=[];
    const chapters=Object.fromEntries(Object.entries(baseline.chapters).map(([chapter,source])=>{
      const [eligible,literal,,totalVerses,,,definitions]=source;
      const [, , , , ,implicit,unresolved]=previous.chapters[chapter];
      return [chapter,{eligible,literal,implicit,unresolved,definitions,explained:null,
        reviewedVerses:0,totalVerses,completed:false}];
    }));
    for(const {context,records,alignment,eligible} of verses){
      const reference=id+':'+verseKey(context);
      const expected=author.verses[verseKey(context)];
      const actual={eligible:eligible.length,literal:0,implicit:0,unresolved:0};
      const ownership=[];
      let lexical=0,explained=0;
      assert.equal(alignment?.status,'available',reference);
      const bookMeanings=new Map((alignment.bookMeanings||[]).map(entry=>[entry[0],entry]));
      for(const word of eligible){
        const study=makeStudy(context,word);
        const owners=[...new Set(engine.matchingGroups(alignment,{start:word.start,end:word.end}).flatMap(group=>group.original))].sort((a,b)=>a-b);
        const implicit=engine.contextualImplicit(study,records,alignment);
        const definition=engine.contextualDefinition(study,records,alignment)||engine.contextualGrammar(study,records,alignment)||implicit||
          await engine.lookupKjvContext(study,records,alignment);
        const authored=bookMeanings.get(word.start);
        if(authored)assert.equal(definition?.definition,authored[4],reference+' reviewed wording '+word.displayWord);
        assert.ok(!implicit||!owners.length,reference+' implicit word has a gold owner');
        for(const owner of owners)assert.ok(engine.matchingGroups(alignment,{tokenIndex:owner}).some(group=>group.english.some(span=>
          span.start<=word.start&&span.end>=word.end)),reference+' reverse ownership '+word.displayWord);
        const status=owners.length?'literal':implicit?'implicit':'unresolved';
        actual[status]++;
        ownership.push([word.start,word.end,owners,status]);
        if(definition){
          explained++;
          if(!implicit&&!definition.source.startsWith('Scripture grammar'))lexical++;
        }else unexplained.push([context.chapter,context.verse,word.start,word.end,word.displayWord]);
      }
      assert.deepEqual(actual,expected,reference+' reviewed result differs from delivered runtime');
      assert.equal(createHash('sha256').update(JSON.stringify(ownership)).digest('hex'),author.ownership[verseKey(context)],
        reference+' runtime offsets, dispositions or original positions differ from the reviewed evidence');
      const chapter=chapters[context.chapter];
      chapter.reviewedVerses++;
      chapter.explained=(chapter.explained||0)+explained;
      (chapter.audit??={eligible:0,literal:0,implicit:0,unresolved:0,definitions:0});
      for(const [field,count] of Object.entries(actual))chapter.audit[field]+=count;
      chapter.audit.definitions+=lexical;
    }
    for(const [number,chapter] of Object.entries(chapters)){
      if(chapter.reviewedVerses===chapter.totalVerses){
        assert.equal(chapter.audit.eligible,chapter.eligible,id+':'+number);
        Object.assign(chapter,chapter.audit);
        chapter.completed=chapter.unresolved===0&&chapter.explained===chapter.eligible;
      }
      delete chapter.audit;
    }
    const chaptersCompleted=Object.values(chapters).filter(chapter=>chapter.completed).length;
    const totalChapters=Object.keys(chapters).length;
    const summary=totals(Object.fromEntries(Object.entries(chapters).map(([chapter,row])=>[chapter,{
      eligible:row.eligible,literal:row.literal,implicit:row.implicit,unresolved:row.unresolved,definitions:row.definitions,
      reviewedVerses:row.reviewedVerses,totalVerses:row.totalVerses,explainedReviewed:row.explained||0}])));
    if(chaptersCompleted===totalChapters)assert.equal(summary.explainedReviewed,summary.eligible,id);
    ordered.push({rank:i+1,id,status:chaptersCompleted===totalChapters?'complete':summary.reviewedVerses===summary.totalVerses?'blocked':
      summary.reviewedVerses?'in-review':'awaiting-book-review',chaptersCompleted,totalChapters,...summary,chapters,
      ...(author?.unresolved.length&&{exceptions:author.unresolved}),...(unexplained.length&&{unexplained})});
  }
  return {baseline:baselineCommit,ordering:'Eligible KJV Reader word occurrences, excluding marked supplied words',
    completeness:'All verses reviewed, every eligible occurrence adjudicated, and every occurrence explained by the runtime',books:ordered};
}

if(require.main===module){
  const [publication,output,reviewCatalog,contextCatalog]=process.argv.slice(2);
  assert.ok(publication&&output&&contextCatalog,'Pass a publication, inventory output, review directory or -, and context catalog.');
  inventory(json(publication),reviewCatalog==='-'?null:path.resolve(reviewCatalog),path.resolve(contextCatalog)).then(result=>{
    const bytes=JSON.stringify(result,null,2)+'\n';
    if(process.argv.includes('--check'))assert.equal(fs.readFileSync(output,'utf8').replace(/\r\n/g,'\n'),bytes,output);
    else fs.writeFileSync(output,bytes);
    console.log(JSON.stringify(result.books.filter(book=>book.reviewedVerses).map(({chapters,...summary})=>summary)));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
module.exports={inventory};
