import {cookMessage} from './cookRelay.js';
import {newDuo,advance} from './duoRules.js';
// One contact schedule for the animated students, the local cue and the room.
// Times are seconds in the rally. Negative seats are net rebounds.
export const volleyShots=[
  [0,'pass',1.16],[1,'jump',1.25],[3,'pass',1.08],[2,'jump',1.21],
  [1,'pass',1.14],[0,'jump',1.26],[2,'pass',1.13],[3,'jump',1.22]
];
export const roundShots=[
  [0,'pass',.86],[1,'smash',.25],[-1,'bounce',.68],
  [3,'pass',.82],[2,'smash',.26],[-1,'bounce',.67],
  [1,'pass',.88],[0,'smash',.23],[-1,'bounce',.71],
  [2,'pass',.81],[3,'smash',.25],[-1,'bounce',.69]
];
const sequences=[roundShots,volleyShots,Array.from({length:5},(_,i)=>[i,'catch',2.65])];
export const games=sequences.map((rows,i)=>{
 let cycle=0;
 const turns=rows.map(([seat,kind,flight],j)=>{
   const at=cycle;cycle+=flight;
   return {seat,kind,at,j};
 });
 return {cycle,turns,count:i===2?5:4,lat:[37.87292507,37.8729619,37.87303916][i],lon:[-122.25989177,-122.25968466,-122.25949347][i]};
});
export function turn(game,seat,time){
 const {cycle,turns}=games[game];
 let best;
 for(const hit of turns){
   if(hit.seat!==seat)continue;
   const lap=Math.round((time-hit.at)/cycle);
   const delta=time-hit.at-lap*cycle;
   if(!best||Math.abs(delta)<Math.abs(best.delta))best={delta,beat:lap*turns.length+hit.j,kind:hit.kind};
 }
 return best;
}

// Only seated, nearby players share short-lived scores. No chat, names,
// coordinates, movement commands or reward grants are part of this message.
export function gladeRelay(Bucket,inSight){
 const byRoom=new WeakMap();
 return (link,p,room,m,now)=>{
  if(!room.globe||!Number.isInteger(m.g)||(!games[m.g]&&m.g!==3)||!p.here)return;
  if(!(p.gladeB??=new Bucket(4,8,now)).take(1,now))return;
  if(m.g===3)return cookMessage(link,p,room,m,now,inSight);
  const g=m.g,game=games[g],duo=m.duo===true&&g!==1;
  const time=room.time(now)/1000;
  let lists=byRoom.get(room);
  if(!lists){lists=games.map(x=>Array(x.count).fill(null));lists.push(Array(4).fill(null),Array(4).fill(null));byRoom.set(room,lists)}
  const seats=lists[duo?(g===0?3:4):g];
  const valid=q=>q&&q.here&&room.players[q.slot]===q&&inSight(q.geo,game,g===2?18:12);
  const visible=(a,b)=>a===b||(!a.shush.has(b.slot)&&!b.shush.has(a.slot)&&
    (!room.grid||room.grid.mutual(a,b))&&(a.ip===b.ip||!link.hub.mutes.has(a.ip,b.ip,now)&&!link.hub.mutes.has(b.ip,a.ip,now)));
  for(let i=0;i<seats.length;i++){
    const s=seats[i];
    if(s&&(!valid(s.p)||now-s.at>4500))seats[i]=null;
  }
  const before=seats.match?.seq;
  if(duo&&!seats.some(Boolean))seats.match=null;
  let seat=seats.findIndex(s=>s?.p===p);
  if(m.op==='leave'){
    if(seat<0)return;
    seats[seat]=null;
  }else{
    if(!valid(p))return;
    if(m.op==='join'&&seat<0){
      if(!Number.isInteger(m.i)||m.i<0||m.i>=seats.length)return;
      seat=seats[m.i]?seats.indexOf(null):m.i;
      if(duo&&room.privateParty&&seats.filter(Boolean).length===1){
        seat=seats.findIndex(Boolean)^1;
      }
      if(seat<0||seats.some(s=>s&&!visible(p,s.p))){room.tell(p,{t:'glade',g,full:true});return}
      for(const group of lists)for(let i=0;i<group.length;i++)if(group[i]?.p===p)group[i]=null;
      seats[seat]={p,at:now,score:0,beat:null};
      if(duo&&!seats.match)seats.match=newDuo(g,time,seat);
    }
    if(seat<0)return;
    const s=seats[seat];s.at=now;
    if(duo){
      const state=seats.match;
      const feet=[(p.geo.lon-game.lon)*87880,(game.lat-p.geo.lat)*111320];
      const action=m.op==='play'?{seq:m.beat,i:seat,feet}:null;
      if(advance(state,time,seats,action)){
        s.beat=m.beat;s.score=Math.min(999,s.score+1);
      }
    }else if(m.op==='play'){
      const hit=turn(g,seat,room.time(now)/1000);
      if(hit.beat===s.beat||m.beat!==hit.beat||Math.abs(hit.delta)>.64)return;
      s.score=Math.min(999,s.score+1);s.beat=hit.beat;
    }else if(m.op!=='join'&&m.op!=='stay')return;
  }
  for(const s of seats)if(s&&(m.op!=='stay'||s.p===p||before!==seats.match?.seq)){
    room.tell(s.p,{t:'glade',g,match:seats.match,seats:seats.map(v=>v&&visible(s.p,v.p)?[v.p.slot,v.score,v.beat]:null)});
  }
 };
}
export const pickup={role:null,time:0,holders:[],flash:-1};
