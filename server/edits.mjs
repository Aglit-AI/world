// Secret channels keep permissions with the channel, never with a display name
// or seat number. A seat grant expires on leave and survives a reconnect.
import { channelIdentity, retireEditor } from './village-store.mjs';
import { buildOpen } from './build.mjs';

const privateWorld = room => room.world && typeof room.channel === 'string';
const rules = new WeakMap();
function identity(room, p) {
  const link = p.link;
  const key = link?.account ? 'account:' + link.account : link?.device ? 'browser:' + link.device : null;
  return key && channelIdentity(room.scope, key);
}
const controls = (room,p,r) => r.owner ? identity(room,p) === r.owner : p === r.opener;
const approved = (room,p,r) => r.editors.has(p) || controls(room,p,r);
export function canBuild(room,p) {
  if (!privateWorld(room)) return true;
  const r = rules.get(room);
  return !!r && (r.build || approved(room,p,r));
}
export function canDestroy(room,p) {
  if (!privateWorld(room)) return true;
  const r = rules.get(room);
  return !!r && ((r.destroy && r.build) || approved(room,p,r));
}

function publish(room,r) {
  const editors = [...room.seated()].filter(p => r.editors.has(p)).map(p => p.slot);
  for (const q of room.present()) {
    const lead = controls(room,q,r);
    room.tell(q, { t:'edits', lead, editors, build:r.build, destroy:r.destroy, saved:r.saved,
      mayBuild:lead || r.editors.has(q) || r.build,
      mayDestroy:lead || r.editors.has(q) || (r.build && r.destroy) });
  }
}
export function editsWelcome(room,p) {
  if (!privateWorld(room) || !p.link) return;
  let r = rules.get(room);
  if (!r) {
    const db = p.link.hub.opts.channelStore, key = 'edits:' + room.scope;
    const raw = db?.land(key), saved = raw && JSON.parse(raw);
    r = { owner:saved?.owner || identity(room,p), opener:p, editors:new WeakSet(), db, key,
      build:saved ? saved.build === true : true, destroy:saved ? saved.destroy === true : true, saved:!!saved };
    rules.set(room,r);
  }
  publish(room,r);
}

/** Keep the active room in sync with its stored permissions after deletion. */
export function retireChannelOwner(room, player) {
  const r = rules.get(room);
  if (r && retireEditor(room.scope, r, player)) r.opener = null;
}

function change(link,p,room,m,now) {
  const r = rules.get(room);
  if (!r || !controls(room,p,r) || !p.helpB.take(0.25, now)) return;
  if (m.a === 'editor' && Number.isInteger(m.p) && typeof m.on === 'boolean') {
    const q = room.players[m.p];
    if (!q?.here || q === p || q.name !== m.name) return;
    if (m.on) r.editors.add(q); else r.editors.delete(q);
  } else if ((m.a === 'build' || m.a === 'destroy') && typeof m.on === 'boolean') {
    r[m.a] = m.on;
    if (r.db && r.owner) {
      const {owner, build, destroy} = r;
      try { r.saved = r.db.saveLand(r.key, JSON.stringify({owner,build,destroy})); }
      catch { r.saved = false; }
      if (!r.saved) link.send({ t:'no', code:'call', m:'Channel settings could not be saved. This change lasts for this session only.' });
    }
  } else return;
  publish(room,r);
}

// Restrict the actual mutations, including destructive side effects like
// digging ground out from under walls. Read/sync paths still work for guests.
export function installEdits(SAY) {
  SAY.edits = change;
  const build = SAY.bld;
  const allowed = {
    bld(room,p,m) {
      if (m.want === 1 || m.open === 0 || m.s === 0) return true;
      if (!canBuild(room,p)) return false;
      return m.open === 1 || m.s === 1 || (m.pen === undefined && m.op?.t === 'item' && m.op.a !== 'del') || canDestroy(room,p);
    },
    bldundo:canDestroy,
    rs:(room,p,m) => m.a === 'put' || m.a === 'mend' ? canBuild(room,p) : canDestroy(room,p),
    vil:(room,p,m) => m.a === 'take' || (m.a === 'drop' || m.a === 'leave' ? canDestroy(room,p) : canBuild(room,p)),
    wd:(room,p,m) => m.a === 'take' || (m.a === 'plant' ? canBuild(room,p) : canDestroy(room,p)),
  };
  for (const [t, check] of Object.entries(allowed)) {
    const previous = SAY[t];
    SAY[t] = (link,p,room,m,now) => {
      if (!privateWorld(room) || check(room,p,m)) return previous(link,p,room,m,now);
      const reason = 'Only channel editors may ' + (canBuild(room,p) ? 'remove things or reshape the ground.' : 'change this world.');
      if (t === 'rs') return link.send({ t:'rs', a:'no', why:'village', n:Number.isInteger(m.n) ? m.n : 0 });
      if (t === 'vil') return link.send({ t:'vil', a:'no', of:m.a, m:reason });
      if (now < (p.nextEditDenial || 0)) return;
      p.nextEditDenial = now + 500;
      if (t === 'wd') return link.send({t:'no',code:'call',m:reason});
      link.send({t:'bldno',code:'restricted',m:reason});
      // The terrain editor predicts locally. Restore the real map through
      // its ordinary rate-limited snapshot path after an access change.
      if (buildOpen(room,link.hub)) build(link,p,room,{want:1},now);
    };
  }
}
