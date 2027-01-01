'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');

function check(before,after,edition){
  assert.deepEqual(Object.keys(after.editions),Object.keys(before.editions),'Reader editions');
  assert.ok(Object.hasOwn(before.editions,edition),'Expected a known active edition');
  for(const [id,coverage] of Object.entries(before.editions)){
    if(id===edition) continue;
    assert.deepEqual(after.editions[id],coverage,id+' coverage');
    assert.deepEqual(after.priority[id],before.priority[id],id+' priority forms');
    console.log(id+' coverage and priority forms preserved');
  }
  assert.deepEqual(after.ethiopian,before.ethiopian,'Ethiopian reading inventory');

  function compare(previous,current,reference){
    for(const key of ['verseSlots','verses','eligibleWords','suppliedWords']){
      assert.equal(current[key],previous[key],reference+' '+key);
    }
    for(const key of ['fullyAlignedVerses','anyAlignedVerses','verifiedWords','linkedContextDefinitions']){
      assert.ok(current[key]>=previous[key],reference+' '+key+' regressed');
    }
  }
  const previous=before.editions[edition],current=after.editions[edition];
  compare(previous,current,edition);
  for(const [bookId,book] of Object.entries(previous.books)){
    const updated=current.books[bookId];
    compare(book,updated,bookId);
    for(const [chapter,row] of Object.entries(book.chapters)){
      compare(row,updated.chapters[chapter],bookId+' '+chapter);
    }
  }

  const forms=Object.keys(before.priority[edition]);
  for(const form of forms){
    const earlier=before.priority[edition][form],newer=after.priority[edition][form];
    assert.equal(newer.eligible,earlier.eligible,form+' eligibility');
    assert.ok(newer.verified>=earlier.verified&&newer.linkedContext>=earlier.linkedContext,form+' coverage regressed');
  }
  const covered=report=>forms.filter(form=>Object.values(report.priority).some(row=>row[form].verified));
  const oldForms=covered(before),newForms=new Set(covered(after));
  assert.ok(oldForms.every(form=>newForms.has(form)),'Previous Reader priority forms');
  console.log('Ethiopian inventory and '+edition+' eligibility preserved, including '+oldForms.length+' prior Reader priority forms');
}

if(require.main===module){
  const [before,after,edition]=process.argv.slice(2);
  if(!edition) throw Error('Expected before and after coverage reports and the one active edition');
  const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
  check(read(before),read(after),edition);
}

module.exports={check};
