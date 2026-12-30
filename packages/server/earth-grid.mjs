// One sparse grid per numbered Earth channel. Cartesian cube coordinates
// wrap naturally across the date line and don't need wider rows near the poles.
const RAD = Math.PI / 180, R = 6371000, CELL = 250, LIMIT = 24;
const offsets = [];
for (let i=-1;i<=1;i++) for (let j=-1;j<=1;j++) for (let k=-1;k<=1;k++)
  offsets.push(i*2**32 + j*65536 + k);
function cell({lat,lon}) {
  const r = R/CELL, h = r*Math.cos(lat*RAD);
  return Math.floor(h*Math.cos(lon*RAD))*2**32 + Math.floor(h*Math.sin(lon*RAD))*65536 + Math.floor(r*Math.sin(lat*RAD));
}
function metres2(a,b) {
  const y = (a.lat-b.lat)*111320, d = Math.abs(a.lon-b.lon);
  const x = Math.min(d,360-d)*111320*Math.cos((a.lat+b.lat)*RAD/2);
  return x*x+y*y;
}

// Only send rounded game positions. Never include the internal state packet
// (which also has unrelated local coordinates) in a roster or a JSON message.
function publicRow(s) {
  return {...s,lat:Math.round(s.lat*1e5)/1e5,lon:Math.round(s.lon*1e5)/1e5,y:Math.round(s.y*2)/2};
}
export class EarthGrid {
  cells = new Map();
  dirty = new Set();
  changedCells = new Set();
  // Coalesce movement from a crowd before walking adjacent cells.
  flush() {
    for (const key of this.changedCells) this.around(key,q=>this.dirty.add(q));
    this.changedCells.clear();
  }
  constructor(radius) { this.range = radius**2; }
  around(key,visit) {
    for (const d of offsets) {
      const group=this.cells.get(key+d);
      if (group) for (const q of group) visit(q);
    }
  }
  remove(p) {
    if (p.cell !== undefined) {
      const group=this.cells.get(p.cell);
      group.delete(p);
      if (!group.size) this.cells.delete(p.cell);
      this.changedCells.add(p.cell);
      p.cell=undefined;
    }
    this.dirty.delete(p);
    p.publicRow=null;
  }
  // The map permits teleporting. Never reveal a fresh roster immediately
  // after relocation. Walking consumes distance credit even in small steps.
  move(p,s,now) {
    const prior=p.geo;
    const credit=Math.min(60,(p.creditMetres??60)+Math.max(0,now-(p.creditAt??now))*.035);
    const distance=prior?Math.sqrt(metres2(prior,s)):0;
    p.creditAt=now;
    p.creditMetres=Math.max(0,credit-distance);
    if (!prior || distance>credit || p.away || p.wasAway) {
      this.remove(p);
      this.dirty.add(p);
      p.revealAt=now+2000;
    }
    p.wasAway=p.away;
    p.geo=s;
    if (p.cell!==undefined) this.insert(p);
  }
  insert(p) {
    const key=cell(p.geo);
    if (p.cell!==key) {
      this.remove(p);
      p.cell=key;
      let group=this.cells.get(key);
      if (!group) this.cells.set(key,group=new Set());
      group.add(p);
    }
    p.publicRow=publicRow(p.geo);
    this.changedCells.add(key);
  }
  nearby(p) {
    if (p.cell===undefined) return [];
    const result=[];
    this.around(p.cell,q=>{
      if (q===p) return;
      const d=metres2(p.geo,q.geo);
      if (d>this.range) return;
      // Prefer continuity when several people are at almost equal distance.
      // Never extend the actual visibility radius.
      const score=p.visible.get(q.slot)===q ? d*.8 : d;
      result.push({q,d:score});
    });
    if (result.length>LIMIT) result.sort((a,b)=>a.d-b.d || a.q.slot-b.q.slot);
    return result.slice(0,LIMIT).map(o=>o.q);
  }
  // Recheck current membership on side messages between snapshots.
  sees(p,q) {
    return p?.cell!==undefined && q?.cell!==undefined && p.visible?.get(q.slot)===q &&
      metres2(p.geo,q.geo)<=this.range;
  }
  mutual(p,q) { return this.sees(p,q) && q.visible?.get(p.slot)===p; }
}
