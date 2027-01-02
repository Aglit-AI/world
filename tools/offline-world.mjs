// Source-only World editing snapshot. Never execute an incoming module.
import {createHash,randomUUID} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync,readdirSync,lstatSync,realpathSync,unlinkSync,linkSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
process.chdir(root);
if(execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim()!=='dev-swarm')
  throw Error('Offline receiver requires the World development branch');
const group='d9ca8a34-7e7d-4d55-9dba-27757312df32';
const dir='tools/_local/offline-v1', visits='src/berkeley/visits';
const hash=data=>createHash('sha256').update(data).digest('hex');
const safe=p=>realpathSync(p)===path.resolve(p)&&!lstatSync(p).isSymbolicLink();
function folder(p){
  if(!existsSync(p))mkdirSync(p,{mode:0o700});
  if(!safe(p)||!lstatSync(p).isDirectory())throw Error('Unexpected offline path '+p);
}
for(const p of ['tools','tools/_local',dir,dir+'/inbox',dir+'/results',visits])folder(p);
function publish(p,data){
  const tmp=p+'.'+randomUUID()+'.tmp';
  writeFileSync(tmp,data,{flag:'wx',mode:0o600});
  renameSync(tmp,p);
}
function content(p,limit){
  if(!safe(p))throw Error('Noncanonical file');
  const st=lstatSync(p);
  if(!st.isFile()||st.nlink!==1||st.size>limit)throw Error('Unsupported file');
  return readFileSync(p);
}
const moduleName=/^[a-zA-Z0-9]{1,120}_[0-9]{1,5}_[0-9]{1,5}\.js$/;
function apply(id){
  const request=dir+'/inbox/'+id+'.json', result=dir+'/results/'+id+'.json';
  if(existsSync(result))return;
  const bytes=content(request,3*1024*1024);
  if(hash(bytes)!==id)return;
  const {name,base,text}=JSON.parse(bytes);
  if(typeof name!=='string'||!moduleName.test(name)||typeof text!=='string'||Buffer.byteLength(text)>1048576||
     !(base===null||typeof base==='string'&&/^[a-f0-9]{64}$/.test(base))||
     !/export\s+(?:async\s+)?function\s+apply\s*\(/.test(text))throw Error('Invalid visit');
  const file=visits+'/'+name, next=hash(text);
  const current=()=>existsSync(file)?hash(content(file,1048576)):null;
  const receipt=status=>publish(result,JSON.stringify({id,status,next}));
  if(name.slice(0,-3).split('_').slice(1).some(n=>Number(n)>=16384))throw Error('Invalid tile');
  if(current()!==next){
    if(current()!==base)return receipt('conflict');
    execFileSync(process.execPath,['--input-type=module','--check'],{input:text,stdio:['pipe','ignore','pipe'],timeout:10000});
    const temp=visits+'/.offline-'+randomUUID()+'.tmp';
    writeFileSync(temp,text,{flag:'wx'});
    try{
      if(current()!==base)return receipt('conflict');
      if(base===null)linkSync(temp,file);
      else{
        // Keep the checked baseline for recovery.
        const backup=dir+'/previous-'+id+'.bak';
        if(!existsSync(backup))writeFileSync(backup,content(file,1048576),{flag:'wx',mode:0o600});
        if(hash(content(backup,1048576))!==base||current()!==base)return receipt('conflict');
        renameSync(temp,file);
      }
    }finally{if(existsSync(temp))unlinkSync(temp)}
  }
  const auto=/^(q[0-9]+|arrival)_/.test(name);
  execFileSync(process.execPath,['tools/index-visits.mjs',...(auto?[]:['--register',name])],{timeout:75000,stdio:'pipe'});
  receipt(current()===next?'applied':'conflict');
}
for(const name of readdirSync(dir+'/inbox')){
  if(!/^[a-f0-9]{64}\.json$/.test(name))continue;
  try{apply(name.slice(0,-5))}catch(e){
    console.warn('Offline visit retained',name,e.code||e.name);
    if(e.message==='Invalid visit'||e.message==='Invalid tile'||e.name==='SyntaxError'||e.stderr?.toString().includes('SyntaxError:')){
      publish(dir+'/results/'+name,JSON.stringify({id:name.slice(0,-5),status:'invalid'}));
    }
  }
}
// Only public authoring inputs. Never pack credentials, Git, research or generated caches.
const files=execFileSync('git',['ls-files','-z','--','src','skills','tools','AGENTS.md','CONTRACT.md','package.json','index.html'],{encoding:'utf8'}).split('\0');
for(const name of readdirSync(visits))if(moduleName.test(name))files.push(visits+'/'+name);
const entries=[];
for(const file of [...new Set(files)].sort()){
  if(!/^(?:AGENTS\.md|CONTRACT\.md|package\.json|index\.html|(?:skills|src|tools)\/(?:[A-Za-z0-9][\w.-]*\/)*[A-Za-z0-9][\w.-]*\.(?:js|json|mjs|css|html|md))$/.test(file)||
     /(?:secret|credential|password|private|token|\.env|node_modules)/i.test(file)||!existsSync(file))continue;
  if(!(/^(src\/berkeley\/(?:visits\/[\w.-]+|visitIndex)\.js|skills\/.*\.md|AGENTS\.md|CONTRACT\.md|package\.json|index\.html)$/.test(file)))continue;
  const data=content(file,16*1024*1024);
  if(!Buffer.from(data.toString()).equals(data))continue;
  entries.push([file,data.toString()]);
}
const parts=Array.from({length:64},()=>[]);
for(const row of entries)parts[parseInt(hash(row[0]).slice(0,2),16)%64].push(row);
const chunks=parts.map(part=>{
  const raw=JSON.stringify(part), id=hash(raw);
  if(Buffer.byteLength(raw)>16*1024*1024)throw Error('Oversized authoring chunk');
  const file=dir+'/'+id+'.gz';
  if(!existsSync(file))publish(file,gzipSync(raw,{level:2}));
  return id;
});
const manifest=JSON.stringify({group,chunks});
if(!existsSync(dir+'/revision')||content(dir+'/revision',8192).toString()!==manifest)
  publish(dir+'/revision',manifest);
for(const file of readdirSync(dir)){
  if(/^[0-9a-f]{64}\.gz$/.test(file)&&!chunks.includes(file.slice(0,-3))&&
      Date.now()-lstatSync(dir+'/'+file).mtimeMs>3600000)unlinkSync(dir+'/'+file);
}
console.log('World authoring snapshot',hash(manifest),entries.length);

