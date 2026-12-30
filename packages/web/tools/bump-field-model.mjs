// Run after installing the local runner. A new --label requests a client
// recheck without changing the server's runner/shape cache keys.
import {createHash,randomUUID} from 'node:crypto';
import {constants} from 'node:fs';
import {open,readFile,realpath,rename,stat,unlink,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const args=process.argv.slice(2);
if(args.length&&!(args.length===2&&args[0]==='--label'&&/^[a-zA-Z0-9._-]{1,64}$/.test(args[1]))){
  console.error('Usage: node tools/bump-field-model.mjs [--label revision]');
  process.exit(2);
}
const runner=fileURLToPath(new URL('./_local/fieldInfer.mjs',import.meta.url));
const output=new URL('../src/worlds/earth/districts/fieldModelVersion.json',import.meta.url);
async function fingerprint(){
  if(await realpath(runner)!==runner)throw Error('Expected the fixed local runner');
  const file=await open(runner,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try{
    const before=await file.stat();
    if(!before.isFile()||!before.size)throw Error('Expected a nonempty runner file');
    const hash=createHash('sha256');
    for await(const chunk of file.createReadStream({autoClose:false}))hash.update(chunk);
    const after=await stat(runner);
    if(['dev','ino','size','mtimeMs','ctimeMs'].some(k=>before[k]!==after[k]))
      throw Error('Runner changed during hashing. Retry after the update finishes.');
    return hash.update('\0'+(args[1]||'')).digest('hex').slice(0,24);
  }finally{await file.close()}
}
const version=await fingerprint();
const text=JSON.stringify({version})+'\n';
const current=await readFile(output,'utf8').catch(error=>{
  if(error.code!=='ENOENT')throw error;
});
if(text===current)console.log('Field model unchanged',version);
else{
  // A hidden sibling keeps incomplete writes out of the Dev snapshot.
  const temp=new URL('.field-model-'+randomUUID()+'.tmp',output);
  await writeFile(temp,text,{flag:'wx'});
  try{await rename(temp,output)}
  catch(error){await unlink(temp);throw error}
  console.log('Field model version updated',version);
}
