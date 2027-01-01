import test from 'node:test';
import assert from 'node:assert/strict';
import {partyMessage,leaveParty} from './party.mjs';

function setup(n=3) {
  let now=10000;
  const players=Array.from({length:n},(_,slot)=>({slot,here:true,name:'Pilot '+slot,
    shush:new Set(),partyB:{take:()=>true},inbox:[]}));
  const room={players,seated:()=>players,tell:(p,m)=>p.inbox.push(JSON.parse(JSON.stringify(m)))};
  const act=(i,op,data={})=>partyMessage({},players[i],room,{op,...data},now++);
  const last=i=>players[i].inbox.at(-1);
  const game=i=>last(i).game;
  function join(i){
    act(i,'request',{p:0});
    assert.equal(last(0).request,true);
    act(0,'answer',{id:last(0).id,yes:true});
  }
  function move(i,value){
    const {id,turn}=game(i);
    act(i,'move',{id,turn,value});
  }
  function launch(kind){
    act(0,'launch',{kind});
    players.forEach((_,i)=>move(i,0));
  }
  act(0,'start');
  return {act,room,players,last,game,join,move,launch};
}

test('browse, mute, decline, approve, capacity, succession and cleanup',()=>{
  const {act,room,players,last,join}=setup(7);
  act(1,'browse'); assert.deepEqual(last(1).hosts,[0]);
  players[0].shush.add(1);
  act(1,'request',{p:0}); assert.ok(last(1).note);
  players[0].shush.clear();
  act(1,'request',{p:0});
  act(0,'answer',{id:last(0).id,yes:false});
  assert.ok(!players[1].travelGroup);
  for(let i=1;i<=5;i++) join(i);
  act(6,'request',{p:0}); assert.ok(last(6).note);
  act(1,'launch',{kind:'wreck'}); assert.ok(!players[0].travelGroup.game);
  act(0,'launch',{kind:'wreck'});
  leaveParty(room,players[0]);
  assert.deepEqual(last(1).members,[1,2,3,4,5]);
  assert.ok(!players[1].travelGroup.game);
});

test('star site required, votes and launch requests cannot spoof race scores',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {join,act,game,players}=setup(2);
  join(1);
  act(0,'launch',{kind:'surf'});
  assert.ok(!players[0].travelGroup.game);
  act(0,'launch',{kind:'surf',site:'Sun'});
  const {id}=game(0);
  for(const i of [0,1])act(i,'move',{turn:0,id,site:i?'Vega':'Sun',value:0});
  assert.equal(game(0).turn,0);
  act(1,'move',{turn:0,id,site:'Sun',value:0});
  for(let i=0;i<760&&!game(0).result;i++){
    act(0,'move',{id,turn:1,x:1000,y:1,d:10000});
    t.mock.timers.tick(100);
  }
  assert.ok(['finish','timeout'].includes(game(0).result));
  assert.ok(game(0).crew.every(q=>q.d<644&&Math.abs(q.x)<=11&&q.hits>0));
});
test('private imposter, movement, timed vote and majority',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {join,launch,game,move,act}=setup();
  join(1);join(2);launch('wreck');
  const role=[0,1,2].filter(i=>game(i).imposter);
  assert.equal(role.length,1);
  assert.equal(game(0).odd,undefined);
  for(let k=0;k<431;k++){
    if(k===32)act(1,'move',{id:game(1).id,turn:1,x:1,y:1});
    t.mock.timers.tick(100);
  }
  assert.equal(game(0).turn,2);
  assert.ok(game(0).crew[1].y>0);
  for(let i=0;i<3;i++)move(i,role[0]===i?(i+1)%3:role[0]);
  assert.equal(game(0).result,'caught');
});

test('missing the solar target cannot win and a lateral recovery scores',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {join,act,game,players}=setup(2);
  join(1);
  act(0,'launch',{kind:'surf',site:'Sun'});
  const {id}=game(0);
  for(const i of [0,1])act(i,'move',{id,turn:0,site:'Sun',value:0});
  const g=players[0].travelGroup.game;
  const [a,b]=players.map(p=>g.states.get(p));
  g.ticks=30;
  Object.assign(a,{x:11,d:39});
  Object.assign(b,{x:-11,d:639});
  t.mock.timers.tick(100);
  assert.equal(game(0).result,undefined);
  assert.equal(game(0).crew[0].slowed,true);
  const start=a.d;t.mock.timers.tick(100);
  assert.ok(a.d-start<1);
  a.d=639;a.x=7*Math.sin(16*2.22+g.seed);
  t.mock.timers.tick(100);
  assert.deepEqual(game(1).winners,[0]);
  assert.equal(game(1).result,'finish');
});
