import test from 'node:test';
import assert from 'node:assert/strict';
import {partyMessage,leaveParty} from './party.mjs';

function lobby(kind,n=4){
  const players=Array.from({length:n},(_,slot)=>({slot,here:true,partyB:{take:()=>true},messages:[]}));
  const party=new Set(players);
  for(const p of players) p.travelGroup=party;
  const room={players,seated:()=>players,tell(p,m){p.messages.push(m)}};
  const act=(i,m)=>partyMessage({},players[i],room,m,100);
  act(0,{op:'launch',kind,site:'Sun'});
  const id=party.game.id;
  const reply=(i,value=0)=>act(i,{op:'move',turn:0,id,value,site:"Sun"});
  const view=i=>players[i].messages.at(-1).game;
  return {players,party,room,view,reply,act,id};
}

test('everyone invited, pass preserves travel party and excludes seats from turns',()=>{
  const {players,party,room,view,reply,act,id}=lobby('surf');
  players.forEach((_,i)=>assert.equal(view(i).id,id));
  reply(0);reply(1);reply(2,-1);reply(3,-1);
  assert.equal(view(2),null);
  assert.equal(party.size,4);
  assert.equal(view(0).turn,1);
  assert.deepEqual(view(0).crew.map(q=>q.slot),[0,1]);
  leaveParty(room,players[3]);
  assert.equal(party.game.site,'Sun');
  assert.equal(party.game.players.size,2);
  act(0,{op:'stop',id});
});

test('insufficient votes cancel the lobby without removing anyone',()=>{
  const {party,reply,players}=lobby('wreck',3);
  reply(1,-1);
  assert.equal(party.game,undefined);
  assert.ok(players[0].messages.some(m=>m.shortCrew));
  assert.equal(party.size,3);
});

test('timeouts exclude silent seats and stale replies cannot enter play',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const {party,view,reply,act,id}=lobby('wreck');
  reply(0);reply(1);reply(2);
  t.mock.timers.tick(30000);
  reply(3);
  assert.equal(view(3),null);
  assert.equal(view(1).crew.length,3);
  assert.equal(view(0).turn,1);
  assert.ok(party.game.odd.slot<3);
  act(0,{op:'stop',id});
});

test('two friends get an NPC aboard the wreck without changing the party',()=>{
  const {party,reply,view,act,id}=lobby('wreck',2);
  reply(0);reply(1);
  assert.deepEqual(view(0).crew.map(p=>p.slot),[0,1,255]);
  assert.equal(party.size,2);
  act(0,{op:'stop',id});
});
