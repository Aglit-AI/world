// Manual artist intake: node tools/publicFloorSources.mjs building-id https://official.example/visit/room
// Supply reviewed public visitor pages only. No crawling, credentials or external redirects.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
const [id,...pages]=process.argv.slice(2);
if(!/^[a-z0-9][a-z0-9-]{1,79}$/.test(id||'')||!pages.length||pages.length>5)throw Error('Provide a building ID and 1–5 public visitor pages');
const root=new URL('./_local/workspace/references/'+id+'/',import.meta.url);
await mkdir(root,{recursive:true,mode:0o700});
const digest=b=>createHash('sha256').update(b).digest('hex');
let budget=24000000,count=0;
async function get(url,limit){
  if(++count>18||budget<1)throw Error('Batch budget reached');
  await delay(650);
  const r=await fetch(url,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(13000)});
  if(!r.ok){if([403,429,503].includes(r.status))throw Error('Hold HTTP '+r.status);throw Error('HTTP '+r.status)}
  const chunks=[];let n=0;
  for await(const chunk of r.body){
    n+=chunk.length;budget-=chunk.length;
    if(n>limit||budget<0)throw Error('Size limit');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
const seen=new Map();
for(const page of new Set(pages)){
  const origin=new URL(page);
  if(origin.protocol!=='https:'||origin.username||origin.password||origin.port||origin.search)throw Error('Use a public HTTPS visitor page');
  const file=new URL(digest(page)+'.json',root);
  const old=await readFile(file,'utf8').then(JSON.parse).catch(e=>{if(e.code!=='ENOENT')throw e});
  if(old){
    for(const a of old.assets)seen.set(a.url,a);
    console.log(page,'cached',old.assets.length);continue;
  }
  const html=(await get(page,2500000)).toString().replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const candidates=new Map(),assets=[],gaps=[];
  function collect(link,label,type){
    const u=new URL(link.replaceAll('&amp;','&'),page);
    if(u.origin!==origin.origin||u.username||u.password||/staff|portrait|logo|avatar|profile/i.test(u.pathname))return;
    u.hash='';
    candidates.set(u.href,{url:u.href,label:label.trim().slice(0,150),type});
  }
  for(const m of html.matchAll(/<a\b[^>]*href=["']([^"']+\.pdf)["'][^>]*>([\s\S]*?)<\/a>/gi)){
    const label=m[2].replace(/<[^>]*>/g,' ');
    if(/floor|level|plan|map|basement|mezzanine|parking|accessib/i.test(m[1]+label))collect(m[1],label,'plan-candidate');
  }
  for(const m of html.matchAll(/<img\b[^>]*>/gi)){
    const src=m[0].match(/\s(?:data-)?src=["']([^"']+)["']/i)?.[1],alt=m[0].match(/alt=["']([^"']*)["']/i)?.[1]||'';
    if(src&&/interior|reading room|inside|lobby|stair|floor plan|elevator/i.test(src+alt))collect(src,alt,'image-candidate');
  }
  for(const m of html.matchAll(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/gi))
    if(/hero-|interior|lobby|reading.room/i.test(m[1]))collect(m[1],'Visitor page image','image-candidate');
  for(const a of [...candidates.values()].sort((a,b)=>Number(b.url.includes('allfloor'))-Number(a.url.includes('allfloor')))){
    if(seen.has(a.url)){assets.push(seen.get(a.url));continue}
    try{
      const b=await get(a.url,6000000);
      const ext=b.subarray(0,5).toString()==='%PDF-'?'pdf':b[0]===255&&b[1]===216?'jpg':b.readUInt32BE(0)===0x89504e47?'png':b.subarray(8,12).toString()==='WEBP'?'webp':null;
      if(!ext)throw Error('Unsupported format');
      a.sha256=digest(b);a.file=a.sha256+'.'+ext;a.bytes=b.length;
      await writeFile(new URL(a.file,root),b,{flag:'wx',mode:0o600}).catch(async e=>{
        if(e.code!=='EEXIST'||digest(await readFile(new URL(a.file,root)))!==a.sha256)throw e;
      });
      assets.push(a);seen.set(a.url,a);
    }catch(e){
      if(e.message.startsWith('Hold'))throw e;
      gaps.push({url:a.url,reason:e.message});
    }
  }
  const record={id,page,at:new Date().toISOString(),review:'pending',trainingEligible:false,rights:'unverified',assets,gaps};
  await writeFile(file,JSON.stringify(record,null,2),{flag:'wx',mode:0o600});
  console.log(page,assets.map(a=>[a.label,a.file.slice(0,9)]),gaps);
}
