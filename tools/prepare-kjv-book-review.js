'use strict';

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const canon=require('../js/bible/canon');
const {run,tokens}=require('./audit-word-study-corpus');
const {readSource}=require('./word-study-kjv-ot-oet');
const {verifiedSyntax}=require('./word-study-kjv-ot-syntax');
const {fingerprint,ownerOf,protectedEvidence,rankedBooks}=require('./publish-kjv-book-review');
const syntaxManifest=require('../docs/shell-103-kjv-syntax-sources.json');

const codes=new Map(canon.sourceBooks('kjv').map(([code,id])=>[id,code]));
const consonants=value=>value.normalize('NFKD').replace(/[^א-ת]/g,'');
const series=forms=>JSON.stringify(forms.map(consonants));

function sourcePassage(context){
  const {bookId,chapter,verse}=context;
  // The KJV and Hebrew witnesses divide these passages at different points.
  // The ordered native-token check remains authoritative for each comparison.
  if(bookId==='jeremiah'&&chapter===9)return verse===1?
    {...context,chapter:8,verse:23}:{...context,verse:verse-1};
  if(bookId==='psalms'){
    const mapped=require('../docs/shell-121-psalms-witness-segments.json').mapping[chapter+':'+verse];
    assert.ok(mapped,'Unverified Psalms comparison boundary');
    const [c,v]=mapped.split(':').map(Number);return {...context,chapter:c,verse:v};
  }
  if(bookId==='ezekiel'){
    if(chapter===20&&verse>=45)return {...context,chapter:21,verse:verse-44};
    if(chapter===21)return {...context,verse:verse+5};
  }
  if(bookId==='genesis'){
    if(chapter===31&&verse===55)return {...context,chapter:32,verse:1};
    if(chapter===32)return {...context,verse:verse+1};
  }
  if(bookId==='isaiah'){
    if(chapter===9)return verse===1?{...context,chapter:8,verse:23}:{...context,verse:verse-1};
    if(chapter===64)return verse===1?{...context,chapter:63,verse:19}:{...context,verse:verse-1};
  }
  if(bookId==='exodus'){
    if(chapter===8)return verse<=4?{...context,chapter:7,verse:verse+25}:{...context,verse:verse-4};
    if(chapter===22)return verse===1?{...context,chapter:21,verse:37}:{...context,verse:verse-1};
  }
  if(bookId==='numbers'){
    if(chapter===16&&verse>=36)return {...context,chapter:17,verse:verse-35};
    if(chapter===17)return {...context,verse:verse+15};
    if(chapter===29&&verse===40)return {...context,chapter:30,verse:1};
    if(chapter===30)return {...context,verse:verse+1};
  }
  if(bookId==='zechariah'){
    if(chapter===1&&verse>=18)return {...context,chapter:2,verse:verse-17};
    if(chapter===2)return {...context,verse:verse+4};
  }
  if(bookId==='nehemiah'){
    if(chapter===4)return verse<=6?{...context,chapter:3,verse:verse+32}:{...context,verse:verse-6};
    if(chapter===9&&verse===38)return {...context,chapter:10,verse:1};
    if(chapter===10)return {...context,verse:verse+1};
  }
  if(bookId==='job'&&chapter===41)return verse<=8?{...context,chapter:40,verse:verse+24}:{...context,verse:verse-8};
  if(bookId==='1-chronicles'){
    if(chapter===6)return verse<=15?{...context,chapter:5,verse:verse+26}:{...context,verse:verse-15};
    if(chapter===12&&verse>=5)return {...context,verse:verse+1};
  }
  if(bookId==='2-samuel'){
    if(chapter===18&&verse===33)return {...context,chapter:19,verse:1};
    if(chapter===19)return {...context,verse:verse+1};
  }
  if(bookId==='leviticus'&&chapter===6)return verse<=7?
    {...context,chapter:5,verse:verse+19}:{...context,verse:verse-7};
  if(bookId==='2-kings'){
    if(chapter===11&&verse===21)return {...context,chapter:12,verse:1};
    if(chapter===12)return {...context,verse:verse+1};
  }
  if(bookId==='1-kings'){
    if(chapter===4&&verse>=21)return {...context,chapter:5,verse:verse-20};
    if(chapter===5)return {...context,verse:verse+14};
    if(chapter===22&&verse>=44)return {...context,verse:verse+1};
  }
  if(bookId==='1-samuel'){
    if(chapter===21)return {...context,verse:verse+1};
    if(chapter===23&&verse===29)return {...context,chapter:24,verse:1};
    if(chapter===24)return {...context,verse:verse+1};
  }
  if(bookId==='2-chronicles'){
    if(chapter===2&&verse===1)return {...context,chapter:1,verse:18};
    if(chapter===2)return {...context,verse:verse-1};
    if(chapter===14&&verse===1)return {...context,chapter:13,verse:23};
    if(chapter===14)return {...context,verse:verse-1};
  }
  if(bookId==='deuteronomy'){
    if(chapter===12&&verse===32)return {...context,chapter:13,verse:1};
    if(chapter===13)return {...context,verse:verse+1};
    if(chapter===22&&verse===30)return {...context,chapter:23,verse:1};
    if(chapter===23)return {...context,verse:verse+1};
    if(chapter===29&&verse===1)return {...context,chapter:28,verse:69};
    if(chapter===29)return {...context,verse:verse-1};
  }
  if(bookId!=='daniel')return context;
  if(chapter===4)return verse<=3?{...context,chapter:3,verse:verse+30}:{...context,verse:verse-3};
  if(chapter===5&&verse===31)return {...context,chapter:6,verse:1};
  if(chapter===6)return {...context,verse:verse+1};
  return context;
}

function readSyntax(directory,book){
  const code=codes.get(book), bytes=fs.readFileSync(path.join(directory,code+'.json'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),syntaxManifest.books[code].sha256,book+' MACULA checksum');
  const source=JSON.parse(bytes);
  const byWitness=Map.groupBy(Object.keys(source),ref=>series(source[ref][0].map(([,parts])=>parts.map(part=>part[0]).join(''))));
  return (ref,records)=>{
    const exact=verifiedSyntax(source[ref],records);
    if(exact)return {ref,positions:exact.trusted,nodes:exact.nodes};
    if(records.length<4)return null;
    const hits=(byWitness.get(series(records.map(record=>record.surface)))||[]).flatMap(candidate=>{
      const match=verifiedSyntax(source[candidate],records);
      return match?.trusted.every(position=>position?.exact)?[{ref:candidate,positions:match.trusted,nodes:match.nodes}]:[];
    });
    return hits.length===1?hits[0]:null;
  };
}

function genesisPrimaryWitness(ref,records){
  const projection=require('../docs/shell-119-genesis-witness-projection.json').verses[ref];
  if(!projection)return null;
  assert.deepEqual(records.map(r=>[r.surface,r.strongsNumber,r.morphology,r.language]),projection.installed,'Genesis installed apparatus witness drift '+ref);
  const positions=projection.primaryPositions;
  return {positions,records:positions.map((position,tokenIndex)=>({...records[position],tokenIndex}))};
}

function psalmsWitnessProjection(ref,records){
  const projection=require('../docs/shell-121-psalms-witness-segments.json').projections[ref];
  if(!projection)return null;
  assert.deepEqual(records.map(n=>[n.surface,n.strongsNumber,n.morphology,n.language]),projection.installed,'Psalms segmented witness drift '+ref);
  return projection;
}

async function prepare(book,oetDirectory,syntaxDirectory,reviewDirectory){
  const rank=rankedBooks.indexOf(book)+1;
  assert.ok(rank,'Pass a KJV Old Testament book ID');
  const oet=readSource(oetDirectory), nativeSyntax=readSyntax(syntaxDirectory,book), locked=protectedEvidence();
  const packet={book,rank,sources:{oet:oet.revision,macula:syntaxManifest.revision},counts:{verses:0,eligible:0,literal:0,implicit:0,unresolved:0},chapters:{}};
  const contextCatalog=reviewDirectory?path.join(reviewDirectory,'kjv-context'):
    path.resolve(__dirname,'../data/word-study/alignment/kjv-context');
  const reviewCode=reviewDirectory?fs.readFileSync(path.join(reviewDirectory,'alignment.js'),'utf8'):null;
  await run({kjvBooks:new Set([book]),reviewCatalog:reviewDirectory,contextCatalog,reviewCode,inspectKjvVerse(context,records,alignment,eligible){
    const {chapter,verse,verseText}=context, ref=chapter+':'+verse;
    const starts=new Set(eligible.map(word=>word.start));
    const groups=alignment?.groups||[], notes=new Map((alignment?.reviewNotes||[]).map(([start,end,kind,text])=>[start,{end,kind,text}]));
    const reader=tokens(verseText).map((word,ordinal)=>{
      const supplied=!starts.has(word.start);
      const owners=supplied?[]:ownerOf(groups,word);
      const note=notes.get(word.start);
      const implicit=!supplied&&note?.end===word.end?note:null;
      if(!supplied)packet.counts[owners.length?'literal':implicit?'implicit':'unresolved']++;
      return {ordinal,...word,supplied,owners,implicit};
    });
    const source=sourcePassage(context);
    let positioned=oet.forVerse(source,records);
    let syntax=nativeSyntax(source.chapter+':'+source.verse,records);
    if(book==='genesis'){
      const projection=genesisPrimaryWitness(ref,records);
      if(projection){
        const {positions,records:primary}=projection;
        positioned=oet.forVerse(source,primary);
        if(positioned)positioned={...positioned,groups:positioned.groups.map(g=>({...g,positions:g.positions.map(i=>positions[i])}))};
        const matched=nativeSyntax(source.chapter+':'+source.verse,primary);
        syntax=null;
        if(matched){
          const trusted=Array(records.length).fill(null);positions.forEach((position,i)=>{trusted[position]=matched.positions[i];});
          syntax={...matched,positions:trusted,nodes:matched.nodes.map(node=>({...node,positions:node.positions.map(i=>positions[i]),parts:node.parts.map(([role,ps])=>[role,ps.map(i=>positions[i])])}))};
        }
      }
    }
    if(book==='isaiah'&&chapter===44&&verse===14){
      // The small-letter wrapper is WLC annotation; preserve the raw witness.
      const comparison=records.map(r=>({...r,surface:r.surface.replace(/<seg type="x-small">([^<>]*)<\/seg>/g,'$1')}));
      positioned=oet.forVerse(source,comparison);
    }
    if(book==='numbers'&&chapter===26&&verse===1){
      assert.equal(records.length,13,'Numbers 26:1 combined witness changed');
      const first=records.slice(0,3).map((record,i)=>({...record,tokenIndex:i}));
      const second=records.slice(3).map((record,i)=>({...record,tokenIndex:i}));
      const a=oet.forVerse({...source,chapter:25,verse:19},first),b=oet.forVerse({...source,chapter:26,verse:1},second);
      assert.ok(a?.ref==='25:19'&&b?.ref==='26:1','Numbers 26:1 segmented source mismatch');
      positioned={ref:'25:19;26:1',terms:[...a.terms,...b.terms],groups:[...a.groups,...b.groups.map(group=>({positions:group.positions.map(p=>p+3),indices:group.indices.map(i=>i+a.terms.length)}))]};
      const x=nativeSyntax('25:19',first),y=nativeSyntax('26:1',second);
      if(x?.ref==='25:19'&&y?.ref==='26:1')syntax={ref:'25:19;26:1',positions:[...x.positions,...y.positions],nodes:[...x.nodes,...y.nodes.map(node=>({...node,positions:node.positions.map(p=>p+3),parts:node.parts.map(([role,positions])=>[role,positions.map(p=>p+3)])}))]};
    }
    // One KJV verse contains both Hebrew 12:4 and 12:5. Each segment must
    // independently match the complete ordered surface/morphology witness.
    if(book==='1-chronicles'&&chapter===12&&verse===4){
      assert.equal(records.length,11,'1 Chronicles 12:4 combined witness changed');
      const first=records.slice(0,6).map((record,i)=>({...record,tokenIndex:i}));
      const second=records.slice(6).map((record,i)=>({...record,tokenIndex:i}));
      const a=oet.forVerse({...source,verse:4},first),b=oet.forVerse({...source,verse:5},second);
      const x=nativeSyntax('12:4',first),y=nativeSyntax('12:5',second);
      assert.ok(a?.ref==='12:4'&&b?.ref==='12:5'&&x?.ref==='12:4'&&y?.ref==='12:5','1 Chronicles 12:4 segmented source mismatch');
      positioned={ref:'12:4-5',terms:[...a.terms,...b.terms],groups:[...a.groups,...b.groups.map(group=>({positions:group.positions.map(p=>p+6),indices:group.indices.map(i=>i+a.terms.length)}))]};
      syntax={ref:'12:4-5',positions:[...x.positions,...y.positions],nodes:[...x.nodes,...y.nodes.map(node=>({...node,positions:node.positions.map(p=>p+6),parts:node.parts.map(([role,positions])=>[role,positions.map(p=>p+6)])}))]};
    }
    if(book==='1-samuel'&&chapter===20&&verse===42){
      assert.equal(records.length,27,'1 Samuel 20:42 combined witness changed');
      const first=records.slice(0,22).map((record,i)=>({...record,tokenIndex:i}));
      const second=records.slice(22).map((record,i)=>({...record,tokenIndex:i}));
      const a=oet.forVerse({...source,chapter:20,verse:42},first),b=oet.forVerse({...source,chapter:21,verse:1},second);
      assert.ok(a?.ref==='20:42'&&b?.ref==='21:1','1 Samuel 20:42 segmented source mismatch');
      positioned={ref:'20:42;21:1',terms:[...a.terms,...b.terms],groups:[...a.groups,...b.groups.map(group=>({positions:group.positions.map(p=>p+22),indices:group.indices.map(i=>i+a.terms.length)}))]};
      const x=nativeSyntax('20:42',first),y=nativeSyntax('21:1',second);
      if(x?.ref==='20:42'&&y?.ref==='21:1')syntax={ref:'20:42;21:1',positions:[...x.positions,...y.positions],nodes:[...x.nodes,...y.nodes.map(node=>({...node,positions:node.positions.map(p=>p+22),parts:node.parts.map(([role,positions])=>[role,positions.map(p=>p+22)])}))]};
    }
    if(book==='psalms'){
      const projection=psalmsWitnessProjection(ref,records);
      if(projection){
        assert.deepEqual(records.map(n=>[n.surface,n.strongsNumber,n.morphology,n.language]),projection.installed,'Psalms segmented witness drift '+ref);
        const terms=[],groups=[],positions=Array(records.length).fill(null),nodes=[],oetRefs=[],syntaxRefs=[];
        for(const seg of projection.segments){
          const [sc,sv]=seg.source.split(':').map(Number);
          const full=seg.sourceWitness.map(([surface,strongsNumber,morphology,language],tokenIndex)=>({surface,strongsNumber,morphology,language,tokenIndex,status:'authoritative'}));
          assert.deepEqual(full.slice(seg.start,seg.end).map(n=>[n.surface,n.strongsNumber,n.morphology,n.language]),projection.installed.slice(seg.installedStart,seg.installedStart+seg.end-seg.start),'Psalms projected tuple drift '+ref);
          const a=oet.forVerse({bookId:book,chapter:sc,verse:sv},full),b=nativeSyntax(seg.source,full),shift=seg.installedStart-seg.start;
          if(a){const selected=a.groups.filter(g=>g.positions.every(i=>i>=seg.start&&i<seg.end)),ids=new Set(selected.flatMap(g=>g.indices)),offset=terms.length;terms.push(...a.terms.map((t,i)=>ids.has(i)?t:null));groups.push(...selected.map(g=>({...g,positions:g.positions.map(i=>i+shift),indices:g.indices.map(i=>i+offset)})));oetRefs.push(a.ref+'['+seg.start+':'+seg.end+']');}
          if(b){for(let i=seg.start;i<seg.end;i++)positions[i+shift]=b.positions[i];nodes.push(...b.nodes.filter(n=>n.positions.every(i=>i>=seg.start&&i<seg.end)).map(n=>({...n,positions:n.positions.map(i=>i+shift),parts:n.parts.map(([role,ps])=>[role,ps.map(i=>i+shift)])})));syntaxRefs.push(b.ref+'['+seg.start+':'+seg.end+']');}
        }
        positioned=groups.length?{terms,groups,ref:oetRefs.join(';')}:null;
        syntax=syntaxRefs.length?{positions,nodes,ref:syntaxRefs.join(';')}:null;
      }
      if(chapter===80&&verse===13){
        assert.deepEqual(records[2]&&[records[2].surface,records[2].strongsNumber,records[2].morphology,records[2].language],['מִ/יָּ֑<seg type="x-suspended">עַ</seg>ר','H3293','HR/Ncmsa','hebrew'],'Psalm 80 suspended-letter annotation changed');
        const plain=records.map(n=>({...n,surface:n.surface.replace(/<seg type="x-suspended">([^<>]*)<\/seg>/g,'$1')}));
        positioned=oet.forVerse(source,plain);syntax=nativeSyntax(source.chapter+':'+source.verse,plain);
      }
    }
    const comparison=positioned&&{ref:positioned.ref,terms:positioned.terms,groups:positioned.groups};
    const chapterRows=packet.chapters[chapter]??={};
    chapterRows[verse]={verseText,fingerprint:fingerprint(verseText,records),reader,
      native:records.map(({tokenIndex,surface,strongsNumber,morphology,language})=>({tokenIndex,surface,strongsNumber,morphology,language})),
      oet:comparison,macula:syntax,protected:locked.get(book+':'+ref)||[]};
    packet.counts.verses++;
    packet.counts.eligible+=eligible.length;
  }});
  if(book==='isaiah'){
    // Hebrew 63:19 is split between two KJV verses. Match its complete source
    // before projecting either slice; never infer correspondence from a prefix.
    const a=packet.chapters[63][19],b=packet.chapters[64][1];
    assert.equal(a.native.length,9);assert.equal(b.native.length,7);
    const full=[...a.native,...b.native].map((r,tokenIndex)=>({...r,tokenIndex,status:'authoritative'}));
    const ordered=oet.forVerse({bookId:book,chapter:63,verse:19},full);
    assert.equal(ordered?.ref,'63:19','Isaiah split source changed');
    const syntax=nativeSyntax('63:19',full);
    for(const [row,start,end]of [[a,0,9],[b,9,16]]){
      const groups=ordered.groups.filter(g=>g.positions.every(i=>i>=start&&i<end));
      const indices=new Set(groups.flatMap(g=>g.indices));
      row.oet={ref:'63:19['+start+':'+end+']',terms:ordered.terms.map((term,i)=>indices.has(i)?term:null),groups:groups.map(g=>({...g,positions:g.positions.map(i=>i-start)}))};
      if(syntax)row.macula={ref:'63:19['+start+':'+end+']',positions:syntax.positions.slice(start,end),nodes:syntax.nodes.filter(n=>n.positions.every(i=>i>=start&&i<end)).map(n=>({...n,positions:n.positions.map(i=>i-start),parts:n.parts.map(([role,ps])=>[role,ps.map(i=>i-start)])}))};
    }
  }
  return packet;
}

if(require.main===module){
  const [book,oetDirectory,syntaxDirectory,reviewDirectory,output]=process.argv.slice(2);
  assert.ok(book&&oetDirectory&&syntaxDirectory&&reviewDirectory&&output,
    'Pass a book ID, pinned OET and MACULA directories, review snapshot or -, and a new packet file.');
  const destination=path.resolve(output), data=path.resolve(__dirname,'../data');
  assert.ok(destination!==data&&!destination.startsWith(data+path.sep),'Review packets must be outside the runtime data directory');
  prepare(book,oetDirectory,syntaxDirectory,reviewDirectory==='-'?null:reviewDirectory).then(packet=>{
    fs.writeFileSync(destination,JSON.stringify(packet)+'\n',{flag:'wx'});
    console.log(JSON.stringify({book:packet.book,rank:packet.rank,...packet.counts}));
  }).catch(error=>{console.error(error);process.exitCode=1;});
}

module.exports={prepare,sourcePassage,genesisPrimaryWitness,psalmsWitnessProjection};
