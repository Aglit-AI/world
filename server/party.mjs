// Room-local travel parties. Only the leader can invite or propose a destination.
// Keep seat objects rather than slot numbers so replacements never inherit invitations.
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
  if (m.op === 'answer') {
    const a = p.offer;
    if (!a || a.id !== m.id) return;
    clear(room, p);
    if (a.until <= now || !a.from.here || a.from.travelGroup !== a.group) return;
    if (m.yes !== true) return tell(a.from, p.name + ' declined.');
    if (a.trip) {
      if (group !== a.group) return;
      return room.tell(p, { t: 'party', go: a.trip, id: a.id });
    }
    if (group?.size > 1 || a.group.size >= CAP) return tell(p, 'That party is no longer available.');
    if (group) leaveParty(room, p);
    p.travelGroup = a.group;
    a.group.add(p);
    return sync(room, a.group);
  }
  if (!p.partyB.take(1, now)) return tell(p, 'Wait a moment before inviting again.');
  if (group && group.values().next().value !== p) return tell(p, 'Only the party leader can invite.');
  const canAsk = q => q?.here && q !== p && !q.shush.has(p.slot) && !p.shush.has(q.slot)
    && (!room.world || q.ip === p.ip || !link.hub.mutes.has(q.ip, p.ip, now));
  function ask(q, trip) {
    const id = room.nextOffer = (room.nextOffer || 0) + 1;
    q.offer = { id, from: p, group: p.travelGroup, trip, until: now + TTL };
    room.tell(q, { t: 'party', id, from: p.slot, trip, ttl: TTL });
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
