// Room-local travel parties. Only the leader can invite or propose a destination.
// Keep seat objects rather than slot numbers so replacements never inherit invitations.
import {gameMessage,stopGame} from './spaceGames.mjs';
const TTL = 20000, CAP = 6;
function sync(room, group) {
  const members = [...group].map(p => p.slot);
  for (const p of group) room.tell(p, { t: 'party', members });
}
function clear(room, p) {
  p.offer = null;
  room.tell(p, { t: 'party', cancel: true });
}
export function leaveParty(room, p) {
  p.offer = null;
  for (const q of room.seated()) if (q.offer?.from === p) clear(room, q);
  const group = p.travelGroup;
  if (group) {
    if (group.game?.players.has(p)) stopGame(room,group);
    group.delete(p);
    p.travelGroup = null;
    sync(room, group);
  }
  room.tell(p, { t: 'party', members: [] });
}
export function partyMessage(link, p, room, m, now) {
  const tell = (q, note) => room.tell(q, { t: 'party', note });
  const group = p.travelGroup;
  if (m.op === 'leave') return leaveParty(room, p);
  if (m.op==='browse' && !group) {
    if (now<p.nextPartyBrowse) return;
    p.nextPartyBrowse=now+1000;
    const hosts=[];
    for (const q of room.seated()) {
      const team=q.travelGroup;
      if (team && q.here && !team.game && team.size<CAP && team.values().next().value===q &&
          !q.shush.has(p.slot) && !p.shush.has(q.slot) && (!room.grid || room.grid.mutual(p,q)) &&
          (!room.world || q.ip===p.ip || !link.hub.mutes.has(q.ip,p.ip,now))) hosts.push(q.slot);
    }
    return room.tell(p,{t:'party',hosts});
  }
  if (m.op==='move' || m.op==='stop') return gameMessage(room,p,m);
  if (m.op === 'answer') {
    const a = p.offer;
    if (!a || a.id !== m.id) return;
    clear(room, p);
    if (a.until <= now || !a.from.here || a.from.travelGroup !== a.group) return;
    if (m.yes !== true) return tell(a.from, p.name + ' declined.');
    if (a.request) {
      if (!group || group!==a.target || group.game || group.size>=CAP || group.values().next().value!==p ||
          a.from.travelGroup || p.shush.has(a.from.slot) || a.from.shush.has(p.slot) ||
          (room.grid && !room.grid.mutual(p,a.from)) ||
          (room.world && p.ip!==a.from.ip && link.hub.mutes.has(p.ip,a.from.ip,now))) return;
      clear(room,a.from);
      a.from.travelGroup=group;
      group.add(a.from);
      return sync(room,group);
    }
    if (a.trip) {
      if (group !== a.group) return;
      return room.tell(p, { t: 'party', go: a.trip, id: a.id });
    }
    if (a.group.game || group?.game || group?.size > 1 || a.group.size >= CAP) return tell(p, 'That party is no longer available.');
    if (group) leaveParty(room, p);
    p.travelGroup = a.group;
    a.group.add(p);
    return sync(room, a.group);
  }
  if (!p.partyB.take(1, now)) return tell(p, 'Wait a moment before inviting again.');
  if (group && group.values().next().value !== p) return tell(p, 'Only the party leader can invite.');
  const canAsk = q => q?.here && q !== p && !q.shush.has(p.slot) && !p.shush.has(q.slot)
    && (!room.world || q.ip === p.ip || !link.hub.mutes.has(q.ip, p.ip, now));
  if (m.op==='launch') return gameMessage(room,p,m);
  if (m.op==='start' && !group) {
    clear(room,p);
    p.travelGroup=new Set([p]);
    return sync(room,p.travelGroup);
  }
  if (m.op==='request' && !group) {
    const q=Number.isInteger(m.p) && room.players[m.p];
    if (!canAsk(q) || (room.grid && !room.grid.mutual(p,q)) ||
        q.travelGroup?.values().next().value!==q || q.travelGroup.game ||
        q.travelGroup.size>=CAP || q.offer?.until>now)
      return tell(p,'That player is unavailable.');
    ask(q,null,true);
    return room.tell(p,{t:'party',requested:true});
  }
  if (group?.game && m.op==='invite') return tell(p,'That party is no longer available.');
  function ask(q, trip, request=false) {
    const id = room.nextOffer = (room.nextOffer || 0) + 1;
    q.offer = { id, from: p, group: p.travelGroup, request, target:q.travelGroup, trip, until: now + TTL };
    room.tell(q, { t: 'party', id, from: p.slot, request, trip, ttl: TTL });
  }
  if (m.op === 'invite') {
    const q = Number.isInteger(m.p) && room.players[m.p];
    if ((room.grid && !room.grid.mutual(p,q)) || !canAsk(q) || q.travelGroup?.size > 1 || (q.offer && q.offer.until > now)) return tell(p, 'That player is unavailable.');
    if (group?.size >= CAP) return tell(p, 'Your party is full.');
    if (!group) { clear(room, p); p.travelGroup = new Set([p]); sync(room, p.travelGroup); }
    ask(q, null);
    return tell(p, 'Invited ' + q.name + '.');
  }
  if (m.op === 'rally' && group?.size > 1) {
    if (now < p.nextRally) return tell(p, 'Give your party a moment to respond.');
    p.nextRally = now + TTL;
    const position = room.grid ? p.publicRow : p.geo;
    if (room.globe && !position) return tell(p,'Waiting for your location.');
    const trip = room.globe ? { lat:position.lat, lon:position.lon } : { x:p.x, z:p.z };
    for (const q of group) if (canAsk(q)) ask(q, trip);
    tell(p, 'Asked your party to teleport here.');
  }
}
