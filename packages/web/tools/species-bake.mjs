// Pipe JSON rows in, framed mesh data out. This is an offline authoring tool.
import {createInterface} from 'node:readline';
import {deflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {plantSculpt} from '../src/wildlife/plantSculpt.js';
const u=process.stdout;
const records=createInterface({input:process.stdin,crlfDelay:Infinity});
let sculpt,done=0;
for await(const line of records){
 const [tid,row]=JSON.parse(line);
 if(row[4]!=='plant'&&!sculpt) sculpt=(await import('../src/wildlife/animalSculpt.js')).animalSculpt;
 const vertices=[],faces=[],ids=new Map(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 const vertex=p=>{
  const k=p.map(v=>Math.round(v*1e7)).join(',');
  if(ids.has(k))return ids.get(k);
  for(let i=0;i<3;i++){
    if(!Number.isFinite(p[i]))throw Error(tid+' invalid coordinate');
    min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i]);
  }
  const n=vertices.length;
  vertices.push(p);ids.set(k,n);return n;
 };
 const add=(a,b,c,col)=>{
   const i=vertex(a),j=vertex(b),k=vertex(c);
   if(i!==j&&j!==k&&i!==k)faces.push([i,j,k,col]);
 };
 const shape=(row[4]==='plant'?plantSculpt:sculpt)(row,add);
 if(!shape||!faces.length){console.error('missing',tid,row[1]);continue}
 const extent=max.map((v,i)=>v-min[i]);
 if(extent.some(v=>v<=0||v>160))throw Error(tid+' invalid bounds '+extent);
 const buffer=Buffer.alloc(32+vertices.length*6+faces.length*9);
 buffer.writeUInt32LE(vertices.length);buffer.writeUInt32LE(faces.length,4);
 [...min,...extent].forEach((n,i)=>buffer.writeFloatLE(n,8+i*4));
 let j=32;
 for(const v of vertices)for(let i=0;i<3;i++){
   buffer.writeUInt16LE(Math.round((v[i]-min[i])/extent[i]*65535),j);j+=2;
 }
 for(const [a,b,c,rgb] of faces){
   for(const n of [a,b,c]){buffer.writeUInt16LE(n,j);j+=2}
   buffer[j++]=rgb>>16;buffer[j++]=rgb>>8;buffer[j++]=rgb;
 }
 const zip=deflateSync(buffer,{level:2});
 const meta=Buffer.from(JSON.stringify([tid,shape,...extent,faces.length,createHash('sha256').update(buffer).digest('hex'),zip.length])+'\n');
 if(!u.write(Buffer.concat([meta,zip])))await once(u,'drain');
 if(++done%5000===0)console.error('meshes',done);
}
console.error('exported',done);
