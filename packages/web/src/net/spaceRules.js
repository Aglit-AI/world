// Shared 10 Hz flight simulation. Inputs are axes, never client positions or scores.
export const ports=[[-10,4],[0,-5],[10,4]];
export const finishLine=640,targetRadius=3.4;
export const gate=(i,seed)=>7*Math.sin(i*2.22+seed);
const clamp=(x,r)=>Math.max(-r,Math.min(r,x));
const round=n=>Math.round(n*100)/100;
export function spaceRules(randomInt){
  function stopGame(room,group){
    if(!group?.game)return;
    clearTimeout(group.game.timer);
    delete group.game;
    for(const p of group)room.tell(p,{t:'party',game:null});
  }
  function send(room,group){
    const g=group.game;
    const crew=[...g.players].map(q=>{
      const {x,y,d,hits}=g.states.get(q);
      return {slot:q.slot,ready:g.moves.has(q),x:round(x),y:round(y),d:round(d),hits,slowed:g.states.get(q).slow>0};
    });
    for(const p of g.players){
      if(p===g.bot)continue;
      const game={id:g.id,kind:g.kind,site:g.site,turn:g.turn,crew,seed:g.seed,
        ticks:g.ticks,left:Math.max(0,g.end-Date.now()),choice:g.moves.get(p),
        repairs:g.repairs.map(round),result:g.result,winners:g.winners};
      if(g.turn && g.kind==='wreck'){
        game.imposter=g.odd===p;
        if(g.result)game.odd=g.odd.slot;
      }
      room.tell(p,{t:'party',game});
    }
  }
  function finish(room,group,result){
    const g=group.game;
    clearTimeout(g.timer);
    g.result=result;
    send(room,group);
  }
  function count(room,group){
    const g=group.game;
    const count=[...g.moves.values()].filter(v=>v===g.odd.slot).length;
    finish(room,group,count>g.players.size/2?'caught':'lost');
  }
  function step(room,group){
    const g=group.game,surf=g.kind==='surf';
    g.ticks++;
    const running=g.ticks>30;
    for(const p of g.players){
      const s=g.states.get(p);
      if(!running)continue;
      if(p===g.bot){
        const i=g.repairs.findIndex(v=>p===g.odd?v>.01:v<1);
        const [x,y]=ports[i<0?1:i];
        s.ax=clamp((x-s.x)*.22,1);s.ay=clamp((y-s.y)*.22,1);s.at=g.ticks;
      }
      if(g.ticks-s.at>5)s.ax=s.ay=0;
      s.vx+=.34*(s.ax*1.25-s.vx);
      s.x=clamp(s.x+s.vx,surf?11:13);
      if(surf){
        const old=s.d;
        s.d=Math.min(finishLine,old+(s.slow>0?.65:1.7+.54*s.ay));
        if(s.slow>0)s.slow--;
        const i=Math.floor(old/40)+1;
        if(40*i<finishLine && s.d>=40*i && Math.abs(s.x-gate(i,g.seed))>3.4){s.slow=16;s.hits++;}
      }else{
        s.vy+=.34*(s.ay*1.15-s.vy);
        s.y=clamp(s.y+s.vy,8);
      }
    }
    if(surf){
      // Stop at the target's latitude on a miss. Only touching the painted
      // disk scores, including a lateral recovery. Same-tick hits tie.
      const x=gate(finishLine/40,g.seed);
      const hits=[];
      for(const [p,s] of g.states){
        if(Math.hypot(s.x-x,finishLine-s.d)<=targetRadius)hits.push(p.slot);
      }
      if(hits.length){g.winners=hits;return finish(room,group,'finish');}
      if(g.ticks>=750)return finish(room,group,'timeout');
    }else if(running){
      for(const [i,[x,y]] of ports.entries()){
        let rate=0;
        for(const p of g.players){
          const s=g.states.get(p);
          if(Math.hypot(s.x-x,s.y-y)<2.1)rate+=p===g.odd?-.038:.025;
        }
        g.repairs[i]=Math.max(0,Math.min(1,g.repairs[i]+rate));
      }
      if(g.repairs.every(v=>v===1))return finish(room,group,'saved');
      if(g.ticks>=430){
        if(g.bot)g.moves.set(g.bot,[...g.players][randomInt(2)].slot);
        g.turn=2;g.end=Date.now()+25000;
        g.timer=setTimeout(()=>count(room,group),25000);
        g.timer.unref?.();
        return send(room,group);
      }
    }
    g.timer=setTimeout(()=>step(room,group),100);
    g.timer.unref?.();
    send(room,group);
  }
  function settle(room,group,expired=false){
    const g=group.game;
    if(!g||g.turn)return;
    if(expired)for(const p of g.players)if(!g.moves.has(p)){
      g.players.delete(p);room.tell(p,{t:'party',game:null});
    }
    const pair=g.kind==='wreck'&&group.size===2;
    if(g.players.size<(pair?2:g.kind==='wreck'?3:1)||!g.players.has(group.values().next().value)){
      for(const p of g.players)room.tell(p,{t:'party',shortCrew:true});
      return stopGame(room,group);
    }
    if(g.moves.size===g.players.size){
      clearTimeout(g.timer);
      g.moves.clear();g.turn=1;
      if(pair){g.bot={slot:255};g.players.add(g.bot);}
      const roster=[...g.players];
      g.odd=roster[randomInt(roster.length)];
      g.states.clear();
      roster.forEach((p,i)=>g.states.set(p,{x:(i-(roster.length-1)/2)*2.8,y:0,vx:0,vy:0,d:0,hits:0,slow:0,at:0,ax:0,ay:0}));
      g.timer=setTimeout(()=>step(room,group),100);
      g.timer.unref?.();
    }
    send(room,group);
  }
  function gameMessage(room,p,m){
    const group=p.travelGroup;
    if(!group)return;
    const host=group.values().next().value===p,g=group.game;
    if(m.op==='launch'){
      if(!host||g||!['surf','wreck'].includes(m.kind))return;
      if(m.kind==='surf' && (typeof m.site!=='string'||!m.site.trim()||m.site.length>100))return;
      if(m.kind==='wreck'&&group.size<2)return;
      const players=new Set(group);
      group.game={players,kind:m.kind,site:m.kind==='surf'?m.site:null,seed:randomInt(1000),
        id:room.nextOffer=(room.nextOffer||0)+1,turn:0,ticks:0,end:0,repairs:[0,0,0],
        moves:new Map(),states:new Map([...group].map(q=>[q,{x:0,y:0,d:0,hits:0}]))};
      if(room.seated&&group.size>1){
        group.game.end=Date.now()+30000;
        group.game.timer=setTimeout(()=>settle(room,group,true),30000);
        group.game.timer.unref?.();
      }
      return send(room,group);
    }
    if(!g||m.id!==g.id||!g.players.has(p))return;
    if(m.op==='stop'&&(host||g.turn===1||(!g.turn&&g.moves.has(p))))return stopGame(room,group);
    if(m.op!=='move'||m.turn!==g.turn||g.result)return;
    if(g.turn===1){
      if(!Number.isFinite(m.x)||!Number.isFinite(m.y))return;
      const s=g.states.get(p);
      s.ax=clamp(m.x,1);s.ay=clamp(m.y,1);s.at=g.ticks;
      return;
    }
    if(g.moves.has(p))return;
    if(!g.turn){
      if(m.value===-1&&!host){
        g.players.delete(p);room.tell(p,{t:'party',game:null});
      }else if(m.value===0&&(g.kind!=='surf'||m.site===g.site))g.moves.set(p,0);
      else return;
      return settle(room,group);
    }
    if(![...g.players].some(q=>q!==p&&q.slot===m.value))return;
    g.moves.set(p,m.value);
    if(g.moves.size===g.players.size)return count(room,group);
    send(room,group);
  }
  return {gameMessage,stopGame};
}
