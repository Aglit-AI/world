// Private, write-only from the browser. No player ID, IP or original filename
// in storage. Inspect surveys.sqlite in the server data directory locally.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { cleanMessage } from '../src/cleanMessage.js';

const topics = new Set(['World inaccuracy','Bug','Performance','Suggestion','Other']);
const loopback = ['127.0.0.1','localhost','[::1]'];
const maxBody = 3100000;
function validate(input) {
  const { place, topic, landmark, details, images } = input || {};
  if (!topics.has(topic) || typeof landmark !== 'string' || landmark.length>160 ||
      typeof details !== 'string' || !details.trim() || details.length>4000 ||
      !Array.isArray(images) || images.length>3 || !place) return;
  const { world,lat,lon,x,z } = place;
  const coords = world==='World' ? [lat,lon] : [x,z];
  if(!coords.every(Number.isFinite))return;
  if(world==='World' ? Math.abs(lat)>90 || Math.abs(lon)>180 :
    !['Home','Dream Land'].includes(world) || Math.max(Math.abs(x),Math.abs(z))>1e7)return;
  const photos=[];
  for(const src of images){
    if(typeof src!=='string'||src.length>1000000||!src.startsWith('data:image/jpeg;base64,'))return;
    const bytes=Buffer.from(src.slice(23),'base64');
    if(bytes.length<32||bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(bytes.length-2)!==0xffd9)return;
    photos.push(bytes);
  }
  return [world,...coords,topic,cleanMessage(landmark.trim()),cleanMessage(details.trim()),...photos,null,null,null].slice(0,9);
}

export function surveys({data,origin,hosts=()=>[],ipOf=req=>req.socket.remoteAddress}){
  let db,opening,active=0;
  const limits=new Map();
  async function open(){
    const { DatabaseSync }=await import('node:sqlite');
    const dir=join(data,'surveys');
    mkdirSync(dir,{recursive:true,mode:0o700});
    const connection=new DatabaseSync(join(dir,'surveys.sqlite'));
    connection.exec(`
      PRAGMA max_page_count=131072;
      CREATE TABLE IF NOT EXISTS reports(
        id INTEGER PRIMARY KEY, received TEXT DEFAULT CURRENT_TIMESTAMP,
        world TEXT, lat_or_x REAL, lon_or_z REAL, topic TEXT, landmark TEXT, details TEXT,
        image1 BLOB, image2 BLOB, image3 BLOB
      )`);
    db=connection;
  }
  return async function receive(req,res){
    const reply=(code)=>{
      if(res.destroyed)return;
      res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
      res.end(JSON.stringify({saved:code===201}));
    };
    if(req.method!=='POST')return reply(405);
    if(!data)return reply(503);
    const from=req.headers.origin;
    if(origin){if(from!==origin)return reply(403);}
    else{
      let url;
      try{url=new URL(from);}catch{return reply(403);}
      if(url.protocol!=='http:'||url.origin!==from||url.host!==req.headers.host||
         !(loopback.includes(url.hostname)||hosts().includes(url.hostname)))return reply(403);
    }
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reply(415);
    if(Number(req.headers['content-length'])>maxBody)return reply(413);
    const now=Date.now(),ip=ipOf(req)||req.socket.remoteAddress;
    if(limits.size>=4096)for(const [key,entry] of limits)if(entry.until<=now)limits.delete(key);
    if(active>=4||(!limits.has(ip)&&limits.size>=4096))return reply(429);
    let rate=limits.get(ip);
    if(!rate||rate.until<=now){rate={until:now+300000,count:0};limits.set(ip,rate);}
    if(++rate.count>8)return reply(429);
    active++;
    try{
      let size=0;
      const chunks=[];
      for await(const chunk of req.iterator({destroyOnReturn:false})){
        size+=chunk.length;
        if(size>maxBody){req.resume();return reply(413);}
        chunks.push(chunk);
      }
      let input;
      try{input=JSON.parse(Buffer.concat(chunks).toString());}catch{return reply(400);}
      const row=validate(input);
      if(!row)return reply(400);
      if(!db)await (opening??=open().finally(()=>{opening=null;}));
      db.prepare('INSERT INTO reports(world,lat_or_x,lon_or_z,topic,landmark,details,image1,image2,image3) VALUES(?,?,?,?,?,?,?,?,?)').run(...row);
      reply(201);
    }catch{reply(503);}
    finally{active--;}
  };
}
