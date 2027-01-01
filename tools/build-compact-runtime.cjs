'use strict';
// Preserve readable authored sources. Only parser-controlled whitespace is
// compacted: no identifier mangling, syntax minification, bundling or wrapping.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {transformSync}=require('esbuild');
const root=path.resolve(__dirname,'..');
function build(check=false){
 const results=[];
 for(const name of ['speech','plans']){
  const source=fs.readFileSync(path.join(root,'tools/runtime-sources',name+'.js'),'utf8').replace(/\r\n/g,'\n');
  const body=transformSync(source,{minifyWhitespace:true,minifySyntax:false,minifyIdentifiers:false,target:'esnext',charset:'utf8',legalComments:'inline'}).code;
  const file=path.join(root,'js/bible',name+'.js');
  if(check)assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),body,name+' generated runtime differs');
  else fs.writeFileSync(file,body);
  results.push({name,readableBytes:Buffer.byteLength(source),runtimeBytes:Buffer.byteLength(body),saved:Buffer.byteLength(source)-Buffer.byteLength(body)});
 }
 return results;
}
if(require.main===module)console.log(JSON.stringify(build(process.argv.includes('--check'))));
module.exports={build};
