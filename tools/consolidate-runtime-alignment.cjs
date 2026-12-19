'use strict';
// A build projection only: authoritative research/source files remain versioned.
const fs=require('node:fs'),assert=require('node:assert/strict'),{hash}=require('./build-word-study-chapter-packages.cjs');
const contextBase='data/word-study/alignment/kjv-context/',reviewBase='data/word-study/alignment/kjv-reviewed/';
function plan(tracked,{enabled=true,read=f=>fs.readFileSync(f)}={}){
 const selected=new Set(tracked),overlays=new Map(),redirects=[],entries=[];
 if(enabled)for(const source of [...tracked].sort()){
  if(!source.startsWith(contextBase)||!/\/[1-9]\d*\.json$/.test(source))continue;
  const target=reviewBase+source.slice(contextBase.length);if(!selected.has(target))continue;
  const rawContext=read(source),rawReview=read(target),context=JSON.parse(rawContext),review=JSON.parse(rawReview);
  assert.deepEqual(Object.keys(context).sort(),['senses','verses']);assert.ok(Array.isArray(context.senses)&&context.verses&&typeof context.verses==='object');
  assert.ok(Object.keys(review).length&&Object.keys(review).every(k=>/^[1-9]\d*$/.test(k)),'Unexpected review envelope: '+target);
  const merged={...review,...context};
  assert.equal(hash(Object.fromEntries(Object.entries(merged).filter(([k])=>/^[1-9]\d*$/.test(k)))),hash(review));
  assert.equal(hash({senses:merged.senses,verses:merged.verses}),hash(context));
  overlays.set(target,Buffer.from(JSON.stringify(merged)+'\n'));selected.delete(source);
  redirects.push('/'+source+' /'+target+' 302');
  entries.push({source:'/'+source,target:'/'+target,sourceSha256:hash(rawContext.toString().replace(/\r\n/g,'\n')),reviewSourceSha256:hash(rawReview.toString().replace(/\r\n/g,'\n')),contextProjectionSha256:hash(context),reviewProjectionSha256:hash(review),mergedSha256:hash(overlays.get(target)),sourceBytes:rawContext.length,reviewBytes:rawReview.length,mergedBytes:overlays.get(target).length});
 }
 assert.ok(redirects.length<=2000,'Static Pages redirect capacity exceeded');
 if(redirects.length){assert.ok(!selected.has('_redirects'),'Existing redirect rules require explicit reconciliation');selected.add('_redirects');overlays.set('_redirects',Buffer.from('# Shell 127: reversible KJV chapter/context consolidation; old client URLs remain valid.\n'+redirects.join('\n')+'\n'));}
 return {selected,overlays,report:{schema:1,enabled,sourceFilesRetiredFromArtifact:entries.length,generatedControlFiles:redirects.length?1:0,netOutputFilesSaved:entries.length-(redirects.length?1:0),redirectStatus:302,entries,sourceFilesDeleted:false,rollback:'Set GOD4_ALIGNMENT_CONSOLIDATION=off for the existing runtime build; raw source files and old URLs are restored. Compatible client falls back to separate context files.'}};
}
module.exports={plan,contextBase,reviewBase};
