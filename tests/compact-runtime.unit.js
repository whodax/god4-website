'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {build}=require('../tools/build-compact-runtime.cjs');
test('compact narration and plans reproduce from unchanged accepted readable sources',()=>{
 for(const name of ['speech','plans']){
  const original=execFileSync('git',['show','640ed6814c960cf7acd7d73afc8e427b8d887fc1:js/bible/'+name+'.js'],{encoding:'utf8'}).replace(/\r\n/g,'\n');
  assert.equal(fs.readFileSync('tools/runtime-sources/'+name+'.js','utf8').replace(/\r\n/g,'\n'),original);
 }
 const rows=build(true);assert.ok(rows.reduce((n,row)=>n+row.saved,0)>=8000);
});
test('all eager scripts retain the fixed startup ceiling with at least eight kilobytes headroom',()=>{
 const html=fs.readFileSync('index.html','utf8');
 const scripts=[...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>/g)].map(match=>match[1].split('?')[0].replace(/^\//,''));
 const bytes=scripts.reduce((n,file)=>n+Buffer.byteLength(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')),0);
 assert.equal(scripts.length,22);assert.ok(bytes<=290914);assert.ok(290914-bytes>=8000);
});
