// APFS scratch copies are private. Check every byte against the pinned Git
// blob, or the already extracted file, before sharing any storage.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants, copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clientAssets } from '../client-assets.mjs';
const [mode,rev,to,other] = process.argv.slice(2);
const root = fileURLToPath(new URL('../../../../', import.meta.url));
if (!/^[a-f0-9]{40}$/.test(rev)) throw Error('Missing release revision');
if (mode === 'source') {
  const list = execFileSync('git',['-C',root,'ls-tree','-rz',rev,'--','packages/web/assets'], {maxBuffer:32*1024*1024}).toString();
  for (const row of list.split('\0').filter(Boolean)) {
    const match = /^100644 blob ([0-9a-f]{40})\t(packages\/web\/assets\/.+)$/.exec(row);
    if (!match) throw Error('Unexpected asset record');
    const [,id,name] = match, src = join(root,name), dst = join(to,name);
    if (!lstatSync(src).isFile() || !resolve(dst).startsWith(resolve(to)+'/')) throw Error(name);
    mkdirSync(dirname(dst),{recursive:true});
    copyFileSync(src,dst,constants.COPYFILE_FICLONE | constants.COPYFILE_EXCL);
    const body = readFileSync(dst);
    if (createHash('sha1').update('blob '+body.length+'\0').update(body).digest('hex') !== id)
      throw Error('Asset differs from commit: '+name);
  }
} else if (mode === 'share') {
  const base=join(to,'assets');
  for (const name of readdirSync(base,{recursive:true})) {
    const dst=join(base,name),src=join(other,'assets',name),st=lstatSync(dst);
    if (!st.isFile() || st.size<16384 || !lstatSync(src,{throwIfNoEntry:false})?.isFile()) continue;
    const original=readFileSync(dst);
    if (!readFileSync(src).equals(original)) continue;
    const tmp=dst+'.apfs-'+process.pid;
    copyFileSync(src,tmp,constants.COPYFILE_FICLONE_FORCE | constants.COPYFILE_EXCL);
    try {
      if (!readFileSync(tmp).equals(original)) throw Error('Asset changed: '+name);
      renameSync(tmp,dst);
    } finally {rmSync(tmp,{force:true});}
  }
} else if (mode === 'previous') {
  const meta=JSON.parse(readFileSync(join(to,'server/hosted.json'),'utf8'));
  const {prefix}=await clientAssets(to);
  if (meta.version!==rev.slice(0,12) || !meta.public || meta.environment!=='production' || meta.preview ||
      prefix!==meta.clientPrefix || readFileSync(join(other,'cdn'),'utf8').trim()!==rev+' '+prefix ||
      !readFileSync(join(other,'public'),'utf8').startsWith(rev+' '+meta.version+' '))
    throw Error('Installed previous client differs from its public receipt');
} else throw Error('Unknown release storage operation');
