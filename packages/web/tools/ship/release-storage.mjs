// APFS scratch copies are private. Check every byte against the pinned Git
// blob, or the already extracted file, before sharing any storage.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clientAssets } from '../client-assets.mjs';
const [mode,rev,to,other] = process.argv.slice(2);
const root = fileURLToPath(new URL('../../../../', import.meta.url));
if (!/^[a-f0-9]{40}$/.test(rev)) throw Error('Missing release revision');
if (mode === 'digest') {
  // Stable across independent clones. Include empty directories and reject links.
  const hash = createHash('sha256');
  function visit(rel) {
    const file = join(to, rel), stat = lstatSync(file);
    if (!stat.isDirectory() && !stat.isFile()) throw Error('Invalid package entry: ' + rel);
    hash.update(JSON.stringify([rel, stat.mode, stat.isFile() ? stat.size : null]) + '\n');
    if (stat.isFile()) hash.update(readFileSync(file));
    else for (const name of readdirSync(file).sort()) visit(join(rel, name));
  }
  visit('');
  console.log(hash.digest('hex'));
} else if (mode === 'source') {
  const list = execFileSync('git',['-C',root,'ls-tree','-rz',rev,'--','packages/web/assets'], {maxBuffer:32*1024*1024}).toString();
  const base = join(to,'packages/web/assets');
  execFileSync('/bin/cp',['-cR',join(root,'packages/web/assets'),base]);
  const seen = new Set();
  for (const row of list.split('\0').filter(Boolean)) {
    const match = /^100644 blob ([0-9a-f]{40})\t(packages\/web\/assets\/.+)$/.exec(row);
    if (!match) throw Error('Unexpected asset record');
    const [,id,name] = match, src = join(root,name), dst = join(to,name);
    if (!lstatSync(src).isFile() || !resolve(dst).startsWith(resolve(to)+'/')) throw Error(name);
    if (!lstatSync(dst).isFile()) throw Error(name);
    seen.add(dst.normalize('NFC'));
    const body = readFileSync(dst);
    if (createHash('sha1').update('blob '+body.length+'\0').update(body).digest('hex') !== id)
      throw Error('Asset differs from commit: '+name);
  }
  for (const file of readdirSync(base,{recursive:true})) {
    const path = join(base,file);
    if (!lstatSync(path).isDirectory() && !seen.has(path.normalize('NFC'))) throw Error('Untracked asset: '+file);
  }
} else if (mode === 'share') {
  const base=join(to,'assets');
  const copies = join(to,'clone-'+process.pid);
  execFileSync('/bin/cp',['-cR',join(other,'assets'),copies]);
  try {
    for (const name of readdirSync(base,{recursive:true})) {
      const dst=join(base,name),src=join(copies,name),st=lstatSync(dst);
      if (!st.isFile() || st.size<16384 || !lstatSync(src,{throwIfNoEntry:false})?.isFile()) continue;
      if (readFileSync(src).equals(readFileSync(dst))) renameSync(src,dst);
    }
  } finally {rmSync(copies,{recursive:true,force:true});}
} else if (mode === 'previous') {
  const meta=JSON.parse(readFileSync(join(to,'server/hosted.json'),'utf8'));
  const {prefix}=await clientAssets(to);
  if (meta.version!==rev.slice(0,12) || !meta.public || meta.environment!=='production' || meta.preview ||
      prefix!==meta.clientPrefix || readFileSync(join(other,'cdn'),'utf8').trim()!==rev+' '+prefix ||
      !readFileSync(join(other,'public'),'utf8').startsWith(rev+' '+meta.version+' '))
    throw Error('Installed previous client differs from its public receipt');
} else throw Error('Unknown release storage operation');
