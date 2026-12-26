// Optional input to the offline building fitter. Never load a survey or fit
// geometry in the game server. No additional packets or public endpoints.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const count = 1 << 18;
function block({lat, lon}) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat)>85.05112878 || Math.abs(lon)>180) return;
  const x = Math.floor(((lon+180)%360)*count/360);
  const y = Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*count/2);
  return y*count+x;
}

export function buildingDemand(server, hub, directory, local = false) {
  if (!directory || (!local && process.env.WORLD_BUILDING_QUEUE !== '1')) return () => {};
  // A flyover counts on first sight, even if it leaves before the next tick.
  // Aggregate public cells only. Neither IDs nor the order of travel is stored.
  const visited = new Set();
  let db, stopped = false, busy = false;
  const pending = new Map();
  let warned = false;
  async function flush() {
    if (busy || !pending.size || stopped) return;
    busy = true;
    try {
      if (!db) {
        const { DatabaseSync } = await import('node:sqlite');
        if (stopped) return;
        const folder = join(directory,'buildings');
        mkdirSync(folder,{recursive:true,mode:0o700});
        const file = new DatabaseSync(join(folder,'demand.sqlite'));
        try {
          file.exec(`PRAGMA busy_timeout=0;
            CREATE TABLE IF NOT EXISTS demand(
              x INTEGER NOT NULL, y INTEGER NOT NULL, hits INTEGER NOT NULL,
              PRIMARY KEY (x,y)) WITHOUT ROWID;`);
          db=file;
        } catch (error) { file.close(); throw error; }
      }
      const batch = [...pending].slice(0,64);
      db.exec('BEGIN IMMEDIATE');
      try {
        const add = db.prepare('INSERT INTO demand VALUES(?,?,?) ON CONFLICT(x,y) DO UPDATE SET hits=min(65535,hits+excluded.hits)');
        for (const [k,n] of batch) add.run(k%count,Math.floor(k/count),n);
        db.exec(`DELETE FROM demand WHERE (x,y) IN
          (SELECT x,y FROM demand ORDER BY hits,x,y LIMIT max(0,(SELECT count(*) FROM demand)-4096));
          COMMIT`);
        for (const [k] of batch) pending.delete(k);
      } catch (error) { db.exec('ROLLBACK'); throw error; }
    } catch {
      if (!warned) console.warn('Area generation queue unavailable. Continuing with existing buildings.');
      warned = true;
    } finally { busy = false; }
  }
  let ticks=0;
  const clock=setInterval(()=>{
    for (const room of hub.rooms.values()) {
      if (!room.globe || !room.world || typeof room.channel !== 'number') continue;
      for (const p of room.players) {
        if (!p?.here || p.away || !p.link || !p.geo) continue;
        const k=block(p.geo);
        if (k===undefined) continue;
        if (visited.has(k) || pending.size>=1024 || visited.size>=8192) continue;
        visited.add(k);
        pending.set(k,(pending.get(k)||0)+1);
      }
    }
    if (++ticks%4===0 || pending.size>=32) void flush();
    if (ticks%600===0) visited.clear();
  },1000);
  clock.unref();
  function stop() {
    if (stopped) return;
    if (db && pending.size) void flush();
    stopped=true;
    clearInterval(clock);
    server.off('close',stop);
    db?.close();
  }
  server.once('close',stop);
  return stop;
}
