import {spaceRules,ports,gate} from './spaceRules.js';
const pick=n=>Math.floor(Math.random()*n);

export function practiceCrew(refresh,trial=false){
  // A repeatable course makes the previous best run directly comparable.
  const {gameMessage,stopGame}=spaceRules(n=>trial&&n===1000?317:pick(n));
  const seats=(trial?[0]:[0,1,2]).map(slot=>({slot}));
  const group=new Set(seats);
  for(const p of seats)p.travelGroup=group;
  let closed=false,pending=false;
  const room={tell(p,{game}){
    p.view=game;
    if(closed||pending)return;
    pending=true;
    queueMicrotask(()=>{
      pending=false;
      if(closed)return;
      for(const bot of seats.slice(1)){
        const g=bot.view;
        if(!g||g.result||g.choice!==undefined)continue;
        const m={op:'move',id:g.id,turn:g.turn,site:g.site};
        const s=g.crew.find(q=>q.slot===bot.slot);
        if(!g.turn)m.value=0;
        else if(g.turn===2)m.value=g.crew.filter(q=>q!==s)[pick(2)].slot;
        else if(g.kind==='surf'){
          const i=Math.min(16,Math.floor(s.d/40)+1);
          m.x=(gate(i,g.seed)-s.x)*.24;
          m.y=bot.slot===1?.48:.15;
        }else{
          const order=bot.slot===1?[0,1,2]:[2,1,0];
          const port=order.find(i=>g.imposter?g.repairs[i]>.01:g.repairs[i]<1)??1;
          m.x=(ports[port][0]-s.x)*.22;m.y=(ports[port][1]-s.y)*.22;
        }
        gameMessage(room,bot,m);
      }
      refresh(seats[0].view);
    });
  }};
  return {get game(){return seats[0].view;},send(op,data){if(!closed)gameMessage(room,seats[0],{...data,op});},
    dispose(){closed=true;stopGame(room,group);}};
}
