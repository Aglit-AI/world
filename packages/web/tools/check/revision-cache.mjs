// Local Dev only. Cache exact files for game pages people actually opened.
// Files have opaque, content-addressed names and are shared across revisions.
// The game router still checks every requested path against the public list.
import { mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export function revisionCache(folder, hash, log) {
  const maxAge = 6 * 3600e3, maxHistory = 16, maxBytes = 128 * 1024 * 1024;
  const manifest = /^[a-f0-9]{10}\.json$/, content = /^[a-f0-9]{64}$/;
  const file = name => path.join(folder,name);
  const cached = new Map();
  const versionOf = rows => hash(rows.map(([name,digest])=>name+' '+digest).join('\n')).slice(0,10);
  function lookup(id) {
    const prior=cached.get(id);
    if(prior && Date.now()-prior.at<maxAge)return prior;
    const name=id+'.json';
    if(!manifest.test(name))return;
    try {
      const stat=statSync(file(name));
      if(Date.now()-stat.mtimeMs>maxAge || stat.size>2*1024*1024)return;
      const rows=JSON.parse(readFileSync(file(name),'utf8'));
      if(versionOf(rows)!==id||rows.some(([key,digest])=>typeof key!=='string'||!content.test(digest)))return;
      const result={at:stat.mtimeMs,index:new Map(rows)};
      cached.set(id,result);
      return result;
    } catch { return; }
  }
  function read(id,rel,live) {
    const digest=lookup(id)?.index.get(rel);
    if(!digest)return;
    if(live?.hash===digest)return live;
    try {
      const buf=readFileSync(file(digest));
      if(hash(buf)===digest)return {buf,hash:digest};
    } catch { /* Keep the page running with its existing fallback. */ }
  }
  function write(name,body) {
    const tmp=file(name+'.'+process.pid+'.partial');
    writeFileSync(tmp,body,{mode:0o600});
    renameSync(tmp,file(name));
  }
  function remember({id,files}) {
    try {
      mkdirSync(folder,{recursive:true,mode:0o700});
      const prior=readdirSync(folder);
      const existing=new Set(prior);
      const index=[];
      for(const [rel,item] of files){
        index.push([rel,item.hash]);
        if(!existing.has(item.hash)){write(item.hash,item.buf);existing.add(item.hash)}
      }
      write(id+'.json',JSON.stringify(index));
      cached.delete(id);
      const keep=new Set(),list=[id+'.json',...prior.filter(name=>manifest.test(name)&&name!==id+'.json')
        .sort((a,b)=>statSync(file(b)).mtimeMs-statSync(file(a)).mtimeMs)];
      let bytes=0;
      for(const [i,name] of list.entries()){
        const key=name.slice(0,10), record=lookup(key);
        const add=new Set(record?[...record.index.values()].filter(v=>!keep.has(v)):[]);
        const size=[...add].reduce((total,v)=>total+statSync(file(v)).size,0);
        if(!record||i>=maxHistory||i>0&&bytes+size>maxBytes){
          cached.delete(key);unlinkSync(file(name));continue;
        }
        bytes+=size;
        for(const digest of add)keep.add(digest);
      }
      for(const name of prior)if(content.test(name)&&!keep.has(name))unlinkSync(file(name));
    } catch(error) { log('Local Dev history unavailable ('+(error.code||'write failed')+').'); }
  }
  // Only a retained manifest can authorize a path and digest together.
  // remember() maintains cached after the initial scan across a Dev restart.
  let scanned = false;
  function readDigest(rel,digest) {
    if (!scanned) {
      try {
        for (const name of readdirSync(folder)) if (manifest.test(name)) lookup(name.slice(0,10));
        scanned = true;
      } catch { return; }
    }
    for (const [id,record] of cached) {
      if (record.index.get(rel) === digest && Date.now()-record.at < maxAge) return read(id,rel);
    }
  }
  // Recover a complete opened revision after a supervised restart. Reuse
  // matching live buffers and verify every other digest before use.
  function latest(live, allowed) {
    let ids;
    try { ids = readdirSync(folder).filter(name => manifest.test(name)).map(name => name.slice(0,10)); }
    catch { return; }
    const records = ids.map(id => [id,lookup(id)]).filter(([,r]) => r)
      .sort((a,b) => b[1].at - a[1].at);
    for (const [id,record] of records) {
      const files = new Map();
      for (const rel of record.index.keys()) {
        if (!allowed(rel)) break;
        const item = read(id,rel,live.get(rel));
        if (!item) break;
        files.set(rel,item);
      }
      if (files.size === record.index.size && files.has('index.html')) return files;
    }
  }
  return {read,remember,readDigest,latest};
}