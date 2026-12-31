// Private party cookout, one table per room. Only participants at the fire
// receive its position. All food and actions are bounded catalog indices.
export const tables=[[-3,0],[3,0],[0,0],[0,3]];
export const recipes=[[0,1],[1,0,1],[0,0,1]];
const parties=new WeakMap();
export function cookMessage(link,p,room,m,now,inSight){
 if(!room.privateParty||!p.geo)return;
 const t=room.time(now)/1000;
 let game=parties.get(room);
 if(game){
   for(const [q,c] of game.cooks)if(!q.here||room.players[q.slot]!==q||t-c.at>5||!inSight(q.geo,game,12))game.cooks.delete(q);
   if(!game.cooks.size){parties.delete(room);game=null}
 }
 if(m.op==='join'){
   if(!game){
     if(!Number.isFinite(m.lat)||!Number.isFinite(m.lon)||Math.abs(m.lat)>85||Math.abs(m.lon)>180||!inSight(p.geo,m,3))return;
     game={lat:Math.round(m.lat*1e6)/1e6,lon:Math.round(m.lon*1e6)/1e6,cooks:new Map(),done:0,prep:0,hot:0,plate:false,burns:0,rev:1};
     parties.set(room,game);
   }
   if(!inSight(p.geo,game,10)||game.cooks.size>=6||[...game.cooks.keys()].some(q=>q.shush.has(p.slot)||p.shush.has(q.slot)||
    (p.ip!==q.ip&&(link.hub.mutes.has(q.ip,p.ip,now)||link.hub.mutes.has(p.ip,q.ip,now))))){
     room.tell(p,{t:'glade',g:3,full:true});return;
   }
   if(!game.cooks.has(p))game.cooks.set(p,{at:t,hand:-1,work:0});
 }
 const c=game?.cooks.get(p);if(!c)return;
 c.at=t;
 const old=game.rev;
 if(m.op==='leave')game.cooks.delete(p);
 const recipe=recipes[game.done];
 if(game.hot&&t>game.hot+4.6){game.hot=0;game.prep=0;game.burns++;game.rev++}
 if(recipe&&m.op==='play'&&m.beat===game.rev&&Number.isInteger(m.i)&&tables[m.i]){
   const [x,z]=tables[m.i],point={lat:game.lat-z/111320,lon:game.lon+x/(111320*Math.cos(game.lat*Math.PI/180))};
   if(inSight(p.geo,point,m.i===2?2.45:1.9)){
     if(m.i<2&&c.hand<2&&m.i===recipe[game.prep]){c.hand=m.i;game.rev++}
     else if(m.i===2&&!game.hot&&!game.plate&&c.hand>=0&&c.hand===recipe[game.prep]){
       c.hand=-1;c.work++;game.prep++;game.rev++;
       if(game.prep===recipe.length)game.hot=t;
     }else if(m.i===2&&game.hot&&t>=game.hot+2.25){
       game.plate=true;game.hot=0;c.work++;game.rev++;
     }else if(m.i===3&&game.plate){
       c.work++;game.done++;game.prep=0;game.plate=false;game.rev++;
       for(const item of game.cooks.values())item.hand=-1;
     }
   }
 }
 for(const [q,v] of game.cooks)if(q===p||old!==game.rev||m.op!=='stay'){
   const {lat,lon,prep,hot,done,plate,burns,rev}=game;
   room.tell(q,{t:'glade',g:3,kitchen:{lat,lon,prep,hot,done,plate,burns,rev,hand:v.hand,work:v.work,count:game.cooks.size}});
 }
}
