// Private, write-only from the browser. Only explicit @lucas submissions can
// carry a World account ID. Never persist an IP, cookie or original filename.
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { screen } from './talk.mjs';
import { needsCare } from '../src/talk/care.js';

const topics = new Set(['World inaccuracy','Lucas question','Bug','Performance','Suggestion','Other']);
const loopback = ['127.0.0.1','localhost','[::1]'];
const maxBody = 32000;
function validate(input) {
  const { place, topic, landmark, details, images } = input || {};
  if (!topics.has(topic) || typeof landmark !== 'string' || landmark.length>160 ||
      typeof details !== 'string' || !details.trim() || details.length>4000 ||
      !Array.isArray(images) || images.length!==0 || !place) return;
  const { world,lat,lon,x,y,z,body,offset,rotation,site,floor } = place;
  const coords = world==='World' ? [lat,lon] : [x,z];
  if(!coords.every(Number.isFinite))return;
  const space=world==='Space';
  if(space){
    if(!Number.isFinite(y)||Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1e25)return;
    if(offset!==undefined&&(!Array.isArray(offset)||offset.length!==3||!offset.every(Number.isFinite)||body==null))return;
    if(rotation!==undefined&&(!offset||!Array.isArray(rotation)||rotation.length!==4||!rotation.every(Number.isFinite)))return;
  }else{
    if(world==='World' ? Math.abs(lat)>90 || Math.abs(lon)>180 :
      !['Home','Dream Land'].includes(world) || Math.max(Math.abs(x),Math.abs(z))>1e7)return;
    // Allow old geographic-only surveys and two-axis Lucas clients.
    if(input.lucas===true||y!==undefined){
      if(![x,z].every(Number.isFinite)||Math.max(Math.abs(x),Math.abs(z))>5e7)return;
      if(y!==undefined&&!Number.isFinite(y))return;
    }
  }
  const frame=space?{body,offset,rotation}:{site,floor};
  for(const field of space?[body]:[site,floor]){
    if(field!==undefined&&field!==null&&!(typeof field==='string'&&field.length<=256)&&!Number.isFinite(field))return;
  }
  if(needsCare(details))return;
  const description=screen(details.trim()).text;
  if(!description)return;
  return [world,...coords,topic,screen(landmark.trim()).text || '',description,
    Number.isFinite(x)?x:null,y??null,Number.isFinite(z)?z:null,JSON.stringify(frame)];
}

export function surveys({data,origin,hosts=()=>[],accountOf=()=>null,ipOf=req=>req.socket.remoteAddress}){
  let db,opening,active=0;
  const limits=new Map();
  async function open(){
    const { DatabaseSync }=await import('node:sqlite');
    const dir=join(data,'surveys');
    mkdirSync(dir,{recursive:true,mode:0o700});
    const connection=new DatabaseSync(join(dir,'surveys.sqlite'));
    try{
      connection.exec(`
      PRAGMA busy_timeout=500;
      PRAGMA max_page_count=131072;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS reports(
        id INTEGER PRIMARY KEY, received TEXT DEFAULT CURRENT_TIMESTAMP,
        world TEXT, lat_or_x REAL, lon_or_z REAL, topic TEXT, landmark TEXT, details TEXT,
        image1 BLOB, image2 BLOB, image3 BLOB
      )`);
      // Keep prior reports anonymous, including older Lucas questions.
      const columns=new Set(connection.prepare('PRAGMA table_info(reports)').all().map(c=>c.name));
      for(const [name,type] of [['lucas','INTEGER NOT NULL DEFAULT 0'],['player_id','TEXT'],['game_x','REAL'],['game_z','REAL'],['game_y','REAL'],['game_frame','TEXT']]){
        if(!columns.has(name))connection.exec(`ALTER TABLE reports ADD COLUMN ${name} ${type}`);
      }
      connection.exec('CREATE INDEX IF NOT EXISTS reports_by_player ON reports(player_id) WHERE player_id IS NOT NULL; COMMIT');
      db=connection;
    }catch(error){
      connection.close(); // Rolls back an incomplete migration.
      throw error;
    }
  }
  async function ready(){
    if(!db)await (opening??=open().finally(()=>{opening=null;}));
    return db;
  }
  async function receive(req,res){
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
      await ready();
      const lucas=input.lucas===true;
      // Read the verified session only after the last await. The requester
      // cannot submit a player ID on behalf of another user.
      const player=lucas?accountOf(req)??null:null;
      db.prepare(`INSERT INTO reports(world,lat_or_x,lon_or_z,topic,landmark,details,game_x,game_y,game_z,game_frame,lucas,player_id)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(...row,lucas?1:0,player);
      reply(201);
    }catch{reply(503);}
    finally{active--;}
  }
  receive.unlinkPlayer=async player=>{
    if(!data||!player||(!db&&!existsSync(join(data,'surveys','surveys.sqlite'))))return;
    const connection=await ready();
    connection.prepare('UPDATE reports SET player_id=NULL WHERE player_id=?').run(player);
  };
  return receive;
}
