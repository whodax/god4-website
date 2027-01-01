'use strict';

const assert=require('node:assert/strict');
const canon=require('../js/bible/canon');
const {verifiedSyntax}=require('./word-study-kjv-ot-syntax');
const {verifiedAnchors}=require('./word-study-kjv-ot-sequence');
const {canonical}=require('./word-study-kjv-morphology');
const {prepareDonor,plain,safeInflection}=require('./word-study-kjv-ot-clauses');

const flags={unpositionedEnglish:1,repeatedNativeIdentity:2,rearrangedConstituent:4,grammaticalOwnership:8,mixedTag:16,
  wholePhrase:32,possibleHistoricalEquivalent:64,witnessOrMorphologyMismatch:128,possibleImplicit:256,conflictingPositions:512,
  protectedScope:1024,positionedEnglish:2048,acceptedHostNearby:4096};
const grammar=/^(?:a|an|the|and|or|nor|but|for|of|to|unto|in|into|on|upon|out|from|with|by|at|as|he|she|they|i|we|it|thou|ye|you|me|us|him|her|them|thee|my|thy|thine|his|our|their|your|shall|will|did|do|doth|have|has|hath|had|be|am|is|are|was|were|been|that|who|which|there|then|so|not|let)$/;
const inflection=/^(?:shall|will|did|do|doth|have|has|hath|had|be|am|is|are|was|were|been|let)$/;
const manual=new Set(['berean','clear','ult']);
const family=id=>id==='clear'?'berean':id;
const sum=(items,fn)=>items.reduce((n,item)=>n+(fn(item)?1:0),0);
const modifier=code=>/^(?:N|A|D)/.test(code);
const morphology=record=>(record?.morphology||'').slice(1).split('/');

function classify({context,records,alignment,reader,tags,donors,input,protectedRows}){
  const old=verifiedAnchors(reader,alignment?.groups||[]);
  const hosts=verifiedAnchors(reader,(alignment?.groups||[]).filter(group=>!group.completePhrase));
  const noted=new Set((alignment?.reviewNotes||[]).map(([start])=>start));
  const uncovered=reader.flatMap((word,index)=>!word.blocked&&!old.has(index)&&!noted.has(word.start)?[index]:[]);
  if(!uncovered.length)return [];
  const byTag=new Map(tags.flatMap(tag=>tag.words.map(word=>[word.start,tag])));
  const nativeByLemma=Map.groupBy(records,r=>r.strongsNumber);
  const syntax=verifiedSyntax(input,records);
  const parallel=donors.filter(source=>manual.has(source.id)).map(prepareDonor);
  const protectedNative=new Set(protectedRows.flatMap(row=>row.positions));
  const protectedEnglish=new Set(protectedRows.flatMap(row=>row.spans.map(([start])=>start)));
  const normalized=reader.map(word=>plain(word.term));
  const counts=new Map();
  for(const term of normalized)counts.set(term,(counts.get(term)||0)+1);
  const strongOwners=(term,position)=>{
    const r=records[position];
    const actual=canonical(term,r);
    return [...(syntax?.trusted[position]?.owners||[])].some(([,gloss])=>{
      const text=gloss.toLowerCase().replace(/\[[^\]]*]/g,'').replace(/\./g,' ').trim();
      return text===actual||text.split(/\s+/).includes(actual);
    });
  };
  return uncovered.map(index=>{
    const word=reader[index], term=normalized[index], tag=byTag.get(word.start);
    const tagged=(tag?.ids||[]).flatMap(id=>nativeByLemma.get(id)||[]).map(r=>r.tokenIndex);
    const manualScopes=parallel.map(donor=>({source:family(donor.id),owners:[...new Set(donor.terms.flatMap((t,i)=>
      plain(t)===term?(donor.owners.get(i)||[]):[]))],multi:donor.groups.some(group=>group.positions.length>1&&
      group.indices.some(i=>plain(donor.terms[i])===term))})).filter(row=>row.owners.length);
    const expected=tagged.length?manualScopes.map(row=>({...row,owners:row.owners.filter(p=>tagged.includes(p))})).filter(row=>row.owners.length):manualScopes;
    const candidates=tagged.length?tagged:[...new Set(expected.flatMap(row=>row.owners))];
    const positioned=expected.length>0||candidates.some(p=>strongOwners(word.term,p));
    const grammarWord=grammar.test(word.term);
    const nearby=[index-1,index+1,index-2,index+2].flatMap(i=>{
      const owners=hosts.get(i), adjacent=reader[i];
      if(!adjacent||adjacent.blocked||owners?.length!==1||grammar.test(adjacent.term))return [];
      if(/[.;:?!]/.test(context.verseText.slice(Math.min(word.end,adjacent.end),Math.max(word.start,adjacent.start))))return [];
      return [[i,owners[0]]];
    });
    const alternatives=expected.filter(row=>row.owners.length===1);
    const conflicting=counts.get(term)===1&&new Set(alternatives.map(row=>row.source)).size>1&&
      alternatives.some(left=>alternatives.some(right=>left.source!==right.source&&left.owners[0]!==right.owners[0]));
    const inversion=syntax&&candidates.some(p=>nearby.some(([i,q])=>q!==p&&(i-index)*(q-p)<0&&
      syntax.byPosition[p]?.some(node=>node.type==='cl'&&node.positions.length<=18&&node.positions.includes(q))));
    const history=!grammarWord&&!positioned&&tagged.some(p=>parallel.some(donor=>(donor.single.get(p)||[])
      .some(i=>{
        const r=records[p], token=donor.terms[i];
        return token&&!grammar.test(token)&&(safeInflection(token,word.term,r)||token!==word.term);
      })));
    const article=/^(?:a|an|the)$/.test(word.term), presentational=/^(?:it|there)$/.test(word.term);
    const implicit=syntax&&(article?nearby.some(([i,p])=>i===index+1&&morphology(records[p]).some(modifier)&&
      !morphology(records[p]).some(code=>/^(?:Td|Rd)$/.test(code))):
      (inflection.test(word.term)||presentational)&&nearby.some(([,p])=>syntax.byPosition[p]?.some(node=>node.type==='cl'&&
        node.positions.length<=12&&!node.positions.some(i=>morphology(records[i]).some(code=>/^V[\w]/.test(code))))));
    let bits=0;
    const flag=(name,yes)=>{if(yes)bits|=flags[name];};
    flag('unpositionedEnglish',!positioned);
    flag('positionedEnglish',positioned);
    flag('repeatedNativeIdentity',candidates.some(p=>nativeByLemma.get(records[p]?.strongsNumber)?.length>1));
    flag('rearrangedConstituent',inversion);
    flag('grammaticalOwnership',grammarWord);
    flag('mixedTag',tag?.ids.length>1);
    flag('wholePhrase',tag?.ids.length>1&&tag.words.length>1||expected.some(row=>row.multi));
    flag('possibleHistoricalEquivalent',history);
    flag('witnessOrMorphologyMismatch',!syntax||candidates.some(p=>!syntax.trusted[p]?.exact));
    flag('possibleImplicit',implicit);
    flag('conflictingPositions',conflicting);
    flag('protectedScope',protectedEnglish.has(word.start)||candidates.some(p=>protectedNative.has(p)));
    flag('acceptedHostNearby',nearby.length>0);
    return [word.start,word.end-word.start,bits,word.term];
  });
}

function inventory(){
  const books={},categories=Object.fromEntries(Object.keys(flags).map(key=>[key,0]));
  const opportunities={};
  let count=0;
  return {
    add(context,rows){
      if(!rows.length)return;
      const {bookId,chapter,verse}=context;
      const book=books[bookId]??={total:0,chapters:{}};
      const out=book.chapters[chapter]??={};
      assert.ok(!Object.hasOwn(out,verse));
      out[verse]=rows.flatMap(([start,length,bits])=>[start,length,bits]);
      book.total+=rows.length;
      count+=rows.length;
      for(const [name,bit] of Object.entries(flags))categories[name]+=sum(rows,row=>row[2]&bit);
      for(const [, ,bits,term] of rows){
        const row=opportunities[term]??=[0,0,0,0];
        row[0]++;
        row[1]+=Number(Boolean(bits&flags.positionedEnglish));
        row[2]+=Number(Boolean(bits&flags.acceptedHostNearby));
        row[3]+=Number(Boolean(bits&flags.possibleImplicit));
      }
    },
    close(baseline='ce01857e52ba30c4d1ac8698b35b9084402461ac'){
      const old=canon.order('kjv').filter(id=>canon.book(id).testament==='old');
      assert.deepEqual(Object.keys(books),old);
      assert.equal(count,323007);
      assert.equal(categories.positionedEnglish+categories.unpositionedEnglish,count);
      return {baseline,count,disposition:'Unresolved. Flags are computational research categories and can overlap.',
        fields:['UTF-16 English start','UTF-16 English length','research flags'],flags,categories,
        wordTotals:Object.fromEntries(Object.entries(opportunities).sort((a,b)=>b[1][0]-a[1][0]||a[0].localeCompare(b[0])).slice(0,100)),books};
    }
  };
}

module.exports={classify,inventory};
