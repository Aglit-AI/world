// The standard interaction prompt starts and joins activities. No modal owns flight input.
import {practiceCrew} from './practiceCrew.js';
import {G,emit} from '../core.js';
import {t} from '../i18n.js';

export function activities(net,roster,name){
  const bests=new Map();
  let trial,session,game,practice,lastInput=0,lastStart=-Infinity;
  const solo=()=>!net.live||roster().length<2;
  const mine=()=>practice?0:net.you;
  const label=i=>i===-1?t('crew.ghost','Personal best'):practice?[t('crew.you','You'),'Nova','Pip'][i]:i===255?'Nova':name(i);
  const send=(op,data)=>(practice?practice.send:net.party)(op,data);
  const title=k=>k==='surf'?t('crew.surf','Solar Surfing'):t('crew.wreck','Imposter');
  function eligible(g){
    const s=G.sys.space;
    return !!s?.canPlay&&(g.kind==='surf'?!!g.site&&g.site===s.starSite:s.atWreck);
  }
  function release(){
    if(session){
      if(session.space.challenge===session)session.space.challenge=null;
      session.view?.dispose();session=null;
    }
    game=null;trial=null;
    practice?.dispose();practice=null;
  }
  function leave(){
    if(game)send('stop',{id:game.id});
    release();
  }
  function receive(g){
    if(!g){release();return;}
    const fresh=game?.id!==g.id;
    game=g;
    if(trial&&g.turn===1){
      const q=g.crew[0];
      trial.frames[g.ticks]={slot:-1,ghost:true,x:q.x,d:q.d,y:0};
      const best=bests.get(g.site);
      const ghost=best?.frames[Math.min(g.ticks,best.ticks)];
      if(ghost)g.crew.push(ghost);
    }
    if(g.result){
      let text;
      if(g.kind==='surf'){
        if(g.result==='timeout')text=t('crew.timeout','Time up · Nobody hit the target');
        else if(trial){
          trial.ticks=g.ticks;
          if(g.ticks<(bests.get(g.site)?.ticks??Infinity))bests.set(g.site,trial);
          const seconds=n=>((n-30)/10).toFixed(1);
          text=t('crew.time','{time} s · Best {best} s',{time:seconds(g.ticks),best:seconds(bests.get(g.site).ticks)});
        }else text=t('crew.win','First place · {names}',{names:(g.winners||[]).map(label).join(', ')});
      }else{
        const result=g.result==='saved'?t('crew.saved','Crew wins · Rocket restored'):
          g.result==='caught'?t('crew.caught','Crew wins · Imposter identified'):t('crew.lost','Imposter wins · Rescue failed');
        text=result+' · '+t('crew.reveal','Imposter · {name}',{name:label(g.odd)});
      }
      emit('toast',{text,kind:'info'});
      if(practice||net.you===roster()[0])send('stop',{id:g.id});
      release();return;
    }
    if(!g.turn){
      if(fresh){
        if(practice||net.you===roster()[0])ready();
        else if((!eligible(g)&&!(g.kind==='surf'&&G.sys.space))||net.muted(roster()[0])||net.hidden(roster()[0]))
          send('move',{id:g.id,turn:0,value:-1});
        else if(!eligible(g))emit('toast',{text:t('crew.arrive','Party surfing at {site}. Join on arrival.',{site:g.site})});
        else emit('toast',{text:t('crew.invite','Your party is playing {title}. Join?',{title:title(g.kind)})});
      }
      return;
    }
    if(session){session.g=g;return;}
    if(!eligible(g)){leave();return;}
    const space=G.sys.space;
    const run=session={space,g,leave,draw(renderer){
      run.view.render(renderer,run.g,mine(),label);
    }};
    import('../worlds/space/flight/challenge.js').then(({challengeScene})=>{
      if(session!==run)return;
      run.view=challengeScene();
      space.challenge=run;
      G.focus=null;G.focusChoices.length=0;G.numberedChoices.length=0;
    }).catch(error=>{console.warn('[activity]',error);if(session===run)leave();});
  }
  function ready(){
    if(!game||game.turn||!eligible(game))return;
    send('move',{id:game.id,turn:0,value:0,site:game.site});
  }
  function actions(space){
    if(game){
      if(game.turn===2){
        if(game.choice!==undefined)return [];
        const id=game.id;
        return game.crew.filter(q=>q.slot!==mine()).map(q=>({
          prompt:t('crew.vote','Vote'),label:label(q.slot),
          use:()=>send('move',{id,turn:2,value:q.slot})
        }));
      }
      if(game.turn===1)return [{prompt:t('crew.leave','Leave'),label:title(game.kind),use:leave}];
      if(!eligible(game))return [];
      if(game.choice===undefined)return [{prompt:t('crew.join','Join game'),label:title(game.kind),use:ready}];
      return [{prompt:t('crew.cancel','Cancel'),label:t('crew.wait','Waiting for crew'),use:leave}];
    }
    if(!space.canPlay||(!solo()&&net.you!==roster()[0]))return [];
    const site=space.starSite,kind=site?'surf':space.atWreck?'wreck':null;
    if(!kind)return [];
    function launch(timed){
      if(game||performance.now()-lastStart<800||!eligible({site,kind}))return;
      lastStart=performance.now();
      if(timed&&!solo())return;
      trial=timed?{frames:[]}:null;
      if(solo())practice=practiceCrew(receive,timed);
      send('launch',{kind,site});
    }
    const options=[{prompt:t('crew.play','Play'),label:title(kind),use:()=>launch(false)}];
    if(site&&solo())options.push({prompt:t('crew.trial','Time trial'),label:title(kind),use:()=>launch(true)});
    return options;
  }
  function update(){
    if(!game)return;
    if(!G.sys.space||session&&session.space!==G.sys.space){leave();return;}
    if(!session||game.turn!==1)return;
    const now=performance.now();
    if(now-lastInput<85)return;
    lastInput=now;
    const it=G.intent,enabled=G.mode==='play'&&!G.uiHold;
    send('move',{id:game.id,turn:1,x:enabled?it.moveX:0,y:enabled?it.moveZ:0});
  }
  return {actions,update,receive,release,reset(){if(!practice)release();},get active(){return !!game;}};
}
