import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceCrew} from '../src/net/practiceCrew.js';
test('solo crew uses live axes, random votes and the same race',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const crew=practiceCrew(()=>{});
  const flush=()=>new Promise(resolve=>queueMicrotask(resolve));
  try{
    for(const kind of ['surf','wreck']){
      crew.send('launch',{kind,site:'Sun'});await flush();
      assert.deepEqual(crew.game.crew.map(q=>q.ready),[false,true,true]);
      const id=crew.game.id;
      crew.send('move',{id,turn:0,value:0,site:'Sun'});await flush();
      for(let i=0;i<660&&!crew.game.result;i++){
        if(crew.game.turn===2)crew.send('move',{id,turn:2,value:1});
        t.mock.timers.tick(100);await flush();
      }
      assert.ok(crew.game.result);
      if(kind==='surf')assert.ok(crew.game.crew.slice(1).some(q=>crew.game.winners.includes(q.slot)));
      crew.send('stop',{id});await flush();
    }
  }finally{crew.dispose();}
});

test('time trial runs the same course without NPCs',()=>{
  const seeds=[];
  for(let i=0;i<2;i++){
    const trial=practiceCrew(()=>{},true);
    trial.send('launch',{kind:'surf',site:'Sun'});
    assert.equal(trial.game.crew.length,1);
    seeds.push(trial.game.seed);
    trial.dispose();
  }
  assert.equal(seeds[0],seeds[1]);
});
