const fs = require('fs');
const http = require('http');
const path = require('path');
const generator = require('../tools/generate-translation-manifest.js');
const {execFileSync}=require('node:child_process');

const root = path.resolve(__dirname, '..');
const baselineRef=process.env.GOD4_TEST_BASELINE;
if(baselineRef&&!/^[a-f0-9]{40}$/.test(baselineRef))throw Error('Expected an immutable baseline commit');
const baselineBodies=new Map();
const consolidated=process.env.GOD4_TEST_CONSOLIDATED==='1'?require('../tools/build-runtime.cjs').manifest():null;
const contextRedirects=new Map((consolidated?.consolidation.entries||[]).map(e=>[e.source,e.target]));
const translationPaths = new Set(generator.translations.map(entry => entry.path));
const types = {
  '.html':'text/html; charset=utf-8', '.js':'application/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.webmanifest':'application/manifest+json; charset=utf-8', '.png':'image/png',
  '.svg':'image/svg+xml', '.woff':'font/woff', '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8'
};

function createStaticServer(){
  return http.createServer(function(request, response){
  var pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch(error){ response.writeHead(400).end(); return; }
  if(contextRedirects.has(pathname)) {response.writeHead(302,{location:contextRedirects.get(pathname),'cache-control':'no-store'}).end();return;}
  if(pathname === '/offline') pathname = '/offline.html';
  var file = path.resolve(root, '.' + pathname);
  if(file !== root && !file.startsWith(root + path.sep)){
    response.writeHead(403).end(); return;
  }
  try {
    if(fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    var body;
    if(baselineRef){
      const relative=path.relative(root,file).split(path.sep).join('/');
      if(!baselineBodies.has(relative))baselineBodies.set(relative,execFileSync('git',['show',baselineRef+':'+relative],{cwd:root,maxBuffer:32*1024*1024,stdio:['ignore','pipe','ignore']}));
      body=baselineBodies.get(relative);
    }else body = consolidated?.rewritten.get(path.relative(root,file).split(path.sep).join('/'))||fs.readFileSync(file);
    if(translationPaths.has(pathname)) body = generator.canonicalDeployBytes(body);
    response.writeHead(200, {
      'content-type':types[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'cache-control':'no-store'
    });
    response.end(body);
  } catch(error){
    response.writeHead(404, {'content-type':'text/plain; charset=utf-8'}).end('Not found');
  }
  });
}

if(require.main === module) createStaticServer().listen(4173, '127.0.0.1');

module.exports = {createStaticServer};
