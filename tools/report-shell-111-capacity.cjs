'use strict';
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const hash=body=>crypto.createHash('sha256').update(body).digest('hex');
async function main(){
 const manifest=JSON.parse(fs.readFileSync('.shell-111/runtime-manifest.json','utf8'));
 const paths=Object.keys(manifest.sha256),alignment=paths.filter(file=>file.startsWith('data/word-study/alignment/')&&file.endsWith('.json'));
 const chapters=alignment.filter(file=>/\/\d+\.json$/.test(file));
 const books=new Set(chapters.map(file=>file.replace(/\/\d+\.json$/,'')));
 const metadata={};vm.runInNewContext(fs.readFileSync('js/bible/translation-manifest.js','utf8'),metadata);
 const editions=Object.values(metadata.BibleTranslationManifest).map(row=>({id:row.id,chapters:row.structure.chapterCount}));
 const chapterPackages=editions.reduce((n,row)=>n+row.chapters,0),ancillary=manifest.assetCount-alignment.length;
 const differences=paths.filter(file=>hash(fs.readFileSync('dist/'+file))!==manifest.sha256[file]);
 if(JSON.stringify(differences)!==JSON.stringify(['js/vendor/supabase-js-LICENSE']))throw Error('Unexpected saved-output differences');
 const license=execFileSync('git',['show',manifest.revision+':'+differences[0]]).toString('utf8').replace(/\r\n/g,'\n');
 const response=await fetch('https://2f0c31d0.god4-us.pages.dev/'+differences[0],{signal:AbortSignal.timeout(30000)});
 if(response.status!==200||hash(Buffer.from(await response.arrayBuffer()))!==hash(license)||hash(fs.readFileSync('dist/'+differences[0],'utf8').replace(/\r\n/g,'\n'))!==hash(license))throw Error('Canonical license verification failed');
 const report={runtime:manifest.revision,freeLimit:20000,baselineCloudflareUpload:16455,runableReported:16451,deployedStaticAssets:manifest.assetCount,controlFiles:2,outputFiles:manifest.count,remaining:20000-manifest.assetCount,utilizationPercent:manifest.assetCount/200,
 savedOutputVerification:{files:paths.length,directManifestMatches:paths.length-differences.length,canonicalGitAndHostedLicenseMatches:1,note:'The saved Windows output has CRLF in the extensionless license; its LF-normalized bytes match both the canonical Git source and current hosted body, as in the original hosted verification.'},
 alignment:{files:alignment.length,chapterShards:chapters.length,otherJson:alignment.length-chapters.length,bookPackages:books.size,decodedBytes:alignment.reduce((n,file)=>n+fs.statSync('dist/'+file).size,0)},
 bookPackagingExperiment:{assets:manifest.assetCount-chapters.length+books.size,remaining:20000-(manifest.assetCount-chapters.length+books.size),implemented:false},
 nineTranslationProjection:{editions,chapterPackages,editionIndexes:editions.length,otherAssetsAssumedUnchanged:ancillary,projectedAssets:ancillary+chapterPackages+editions.length,remaining:20000-(ancillary+chapterPackages+editions.length),
 assumptions:'Replace all existing alignment JSON with one materialized final representation per translation chapter and one edition index. Retain exact witness IDs, native positions, source evidence and contextual explanations. Hold the other current assets constant. Not current coverage or a measured payload/performance guarantee; ancillary growth consumes headroom.',implemented:false},hostingUpgrade:false};
 fs.writeFileSync('docs/shell-111-closeout-capacity.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({assets:report.deployedStaticAssets,remaining:report.remaining,alignment:report.alignment,bookPackages:report.bookPackagingExperiment,nineTranslations:report.nineTranslationProjection.projectedAssets,nineTranslationHeadroom:report.nineTranslationProjection.remaining}));
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
